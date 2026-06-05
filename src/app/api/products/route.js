import { NextResponse } from "next/server";
import { dbConnect, isUsingFallback, LocalModels } from "../../../lib/db";
import { Product as MongoProduct } from "../../../lib/models";

function getProduct() {
  return isUsingFallback() ? LocalModels.Product : MongoProduct;
}

export async function GET() {
  try {
    await dbConnect();
    const Product = getProduct();
    const products = await Product.find({});
    return NextResponse.json(products);
  } catch (error) {
    console.error("Products GET error:", error);
    return NextResponse.json({ error: "Database query error" }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    await dbConnect();
    const Product = getProduct();
    const body = await req.json();
    const { name, price, category, image, backImage, description } = body;

    if (!name || !price || !category) {
      return NextResponse.json(
        { error: "Missing required fields (name, price, category)" },
        { status: 400 }
      );
    }

    const newProduct = await Product.create({
      name,
      price: Number(price),
      image: image || "/assets/tshirt1.png",
      backImage: backImage || "",
      category,
      description: description || ""
    });

    return NextResponse.json(newProduct, { status: 201 });
  } catch (error) {
    console.error("Products POST error:", error);
    return NextResponse.json({ error: "Database insert error" }, { status: 500 });
  }
}

export async function DELETE(req) {
  try {
    await dbConnect();
    const Product = getProduct();
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ error: "Missing product id parameter" }, { status: 400 });
    }

    const deleted = await Product.findByIdAndDelete(id);
    if (!deleted) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    return NextResponse.json({ message: "Product deleted", deleted });
  } catch (error) {
    console.error("Products DELETE error:", error);
    return NextResponse.json({ error: "Database delete error" }, { status: 500 });
  }
}

export async function PUT(req) {
  try {
    await dbConnect();
    const Product = getProduct();
    const body = await req.json();
    const { id, name, price, category, image, backImage, description } = body;

    if (!id) {
      return NextResponse.json({ error: "Missing product id parameter" }, { status: 400 });
    }

    const updated = await Product.findByIdAndUpdate(
      id,
      {
        name,
        price: Number(price),
        category,
        image: image || "/assets/tshirt1.png",
        backImage: backImage || "",
        description: description || ""
      },
      { new: true }
    );

    if (!updated) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    return NextResponse.json(updated);
  } catch (error) {
    console.error("Products PUT error:", error);
    return NextResponse.json({ error: "Database update error" }, { status: 500 });
  }
}
