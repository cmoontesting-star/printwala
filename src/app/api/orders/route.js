import { NextResponse } from "next/server";
import { dbConnect, isUsingFallback, LocalModels } from "@/lib/db";
import { Order as MongoOrder, Session as MongoSession, User as MongoUser } from "@/lib/models";
import { cookies } from "next/headers";

function getOrderModel() {
  return isUsingFallback() ? LocalModels.Order : MongoOrder;
}

function getSessionModel() {
  return isUsingFallback() ? LocalModels.Session : MongoSession;
}

function getUserModel() {
  return isUsingFallback() ? LocalModels.User : MongoUser;
}

async function findOrders(Order, query = {}) {
  const result = Order.find(query);

  if (result && typeof result.sort === "function") {
    return result.sort({ createdAt: -1 });
  }

  const orders = await result;
  return [...orders].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}

async function getCurrentUser() {
  const cookieStore = await cookies();
  const token = cookieStore.get("session-token")?.value;

  if (!token) return null;

  const Session = getSessionModel();
  const activeSession = await Session.findOne({ token });

  if (!activeSession) return null;

  if (activeSession.expiresAt && new Date(activeSession.expiresAt) < new Date()) {
    return null;
  }

  if (isUsingFallback()) {
    return LocalModels.User.findById(activeSession.userId);
  }

  const User = getUserModel();
  return User.findById(activeSession.userId);
}

function filterOrdersByEmail(orders, email) {
  const normalizedEmail = email?.trim().toLowerCase();
  if (!normalizedEmail) return [];

  return orders.filter(
    (order) => order.customerEmail?.trim().toLowerCase() === normalizedEmail
  );
}

function filterOrdersForUser(orders, user) {
  const userId = String(user?._id || user?.id || "");
  const userEmail = user?.email?.trim().toLowerCase();

  if (!userId && !userEmail) return [];

  return orders.filter((order) => {
    const orderUserId = String(order.userId || "");
    const orderUserEmail = order.userEmail?.trim().toLowerCase();
    const customerEmail = order.customerEmail?.trim().toLowerCase();

    return (
      (userId && orderUserId === userId) ||
      (userEmail && orderUserEmail === userEmail) ||
      (!orderUserId && !orderUserEmail && userEmail && customerEmail === userEmail)
    );
  });
}

export async function POST(req) {
  try {
    await dbConnect();
    const Order = getOrderModel();
    const currentUser = await getCurrentUser();
    const body = await req.json();

    const {
      customerName,
      customerEmail,
      customerAddress,
      items,
      subtotal,
      tax,
      shipping,
      totalAmount
    } = body;

    if (!currentUser?._id || !currentUser?.email) {
      return NextResponse.json(
        { error: "Please log in before placing an order" },
        { status: 401 }
      );
    }

    if (!customerName || !customerEmail || !customerAddress || !items || !items.length) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    const newOrder = await Order.create({
      userId: String(currentUser._id),
      userEmail: currentUser.email,
      customerName,
      customerEmail,
      customerAddress,
      items,
      subtotal,
      tax,
      shipping,
      totalAmount,
      status: "Pending"
    });

    return NextResponse.json({ success: true, order: newOrder }, { status: 201 });
  } catch (error) {
    console.error("Order Creation Error:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}

export async function GET(req) {
  try {
    await dbConnect();
    const Order = getOrderModel();

    const { searchParams } = new URL(req.url);

    const id = searchParams.get("id");
    const email = searchParams.get("email");
    const mine = searchParams.get("mine");

    if (id) {
      const order = await Order.findById(id);

      if (!order) {
        return NextResponse.json(
          { error: "Order not found" },
          { status: 404 }
        );
      }

      return NextResponse.json({
        success: true,
        order,
      });
    }

    if (mine) {
      const currentUser = await getCurrentUser();

      if (!currentUser?.email) {
        return NextResponse.json({ success: true, orders: [] });
      }

      const allOrders = await findOrders(Order);
      const orders = filterOrdersForUser(allOrders, currentUser);

      return NextResponse.json({
        success: true,
        orders,
      });
    }

    if (email) {
      const normalizedEmail = email.trim().toLowerCase();
      const currentUser = await getCurrentUser();

      if (!currentUser?.email) {
        return NextResponse.json({ success: true, orders: [] });
      }

      const currentUserEmail = currentUser.email.trim().toLowerCase();

      if (currentUser.role !== "admin" && normalizedEmail !== currentUserEmail) {
        return NextResponse.json({ success: true, orders: [] });
      }

      const allOrders = await findOrders(Order);
      const orders = filterOrdersByEmail(allOrders, normalizedEmail);

      return NextResponse.json({
        success: true,
        orders,
      });
    }

    const orders = await findOrders(Order);

    return NextResponse.json({
      success: true,
      orders,
    });
  } catch (error) {
    console.error("Order Fetch Error:", error);

    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}

export async function PUT(req) {
  try {
    await dbConnect();
    const Order = getOrderModel();
    const body = await req.json();
    const { id, status } = body;

    if (!id || !status) {
      return NextResponse.json(
        { error: "Order ID and status are required" },
        { status: 400 }
      );
    }

    const validStatuses = ['Pending', 'Processing', 'Shipped', 'Delivered'];
    if (!validStatuses.includes(status)) {
      return NextResponse.json(
        { error: "Invalid status value" },
        { status: 400 }
      );
    }

    const updatedOrder = await Order.findByIdAndUpdate(
      id,
      { status },
      { new: true }
    );

    if (!updatedOrder) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    return NextResponse.json({ success: true, order: updatedOrder });
  } catch (error) {
    console.error("Order Update Error:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}

export async function DELETE(req) {
  try {
    await dbConnect();
    const Order = getOrderModel();
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json(
        { error: "Order ID is required" },
        { status: 400 }
      );
    }

    const deletedOrder = await Order.findByIdAndDelete(id);
    if (!deletedOrder) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    return NextResponse.json({ success: true, message: "Order deleted successfully" });
  } catch (error) {
    console.error("Order Delete Error:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}
