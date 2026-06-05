"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowRight, CheckCircle, Clock, Package, Truck, XCircle } from "lucide-react";

export default function OrdersPage() {
  const router = useRouter();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const getStatusBadge = (status) => {
    const statusMap = {
      Pending: "bg-orange-50 border-orange-200 text-orange-600",
      Processing: "bg-blue-50 border-blue-200 text-blue-600",
      Shipped: "bg-purple-50 border-purple-200 text-purple-600",
      Delivered: "bg-emerald-50 border-emerald-200 text-emerald-600",
      Canceled: "bg-slate-100 border-slate-300 text-slate-600",
    };

    const colorClass = statusMap[status] || "bg-slate-100 border-slate-300 text-slate-600";
    const IconComponent =
      status === "Pending" ? Clock : status === "Processing" ? Truck : status === "Delivered" ? CheckCircle : XCircle;

    return (
      <div className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border ${colorClass} text-[10px] font-extrabold uppercase tracking-wide`}>
        <IconComponent className="w-3 h-3" />
        {status}
      </div>
    );
  };

  const getOrderItems = (order) => {
    if (Array.isArray(order.items)) return order.items;
    if (Array.isArray(order.products)) return order.products;
    return [];
  };

  const getItemName = (item) => item.productName || item.name || item.product?.name || "Custom Product";
  const getItemImage = (item) => item.productImage || item.image || item.product?.image || "";
  const getItemBackImage = (item) => item.productBackImage || item.backImage || item.product?.backImage || getItemImage(item);
  const getItemQuantity = (item) => Number(item.quantity || 1);
  const getItemPrice = (item) => Number(item.price || item.product?.price || 0);
  const formatMoney = (amount) => `Rs. ${Number(amount || 0).toLocaleString("en-IN")}`;

  useEffect(() => {
    const fetchUserAndOrders = async () => {
      try {
        setLoading(true);

        const authRes = await fetch("/api/auth/me");
        const authData = await authRes.json();

        if (!authData.user) {
          router.push("/login");
          return;
        }

        const ordersRes = await fetch("/api/orders?mine=1", {
          cache: "no-store",
        });
        const ordersData = await ordersRes.json();

        if (ordersData.success && ordersData.orders) {
          setOrders(ordersData.orders);
        }
      } catch (error) {
        console.error("Orders Fetch Error:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchUserAndOrders();
  }, [router]);

  const renderPlacedLayers = (item, side) => {
    if (!Array.isArray(item.placedDesigns)) return null;

    return item.placedDesigns.map((placed, dIdx) => {
      if (side === "front" && placed.side !== "front" && placed.side) return null;
      if (side === "back" && placed.side !== "back") return null;

      const isText = placed.type === "text";

      return (
        <div
          key={placed.id || dIdx}
          className="absolute pointer-events-none select-none"
          style={{
            left: `${placed.posX !== undefined ? placed.posX : 50}%`,
            top: `${placed.posY !== undefined ? placed.posY : 38}%`,
            width: isText ? "auto" : `${placed.printSize !== undefined ? placed.printSize : 24}%`,
            maxWidth: isText ? "85%" : "none",
            transform: `translate(-50%, -50%) rotate(${placed.rotation !== undefined ? placed.rotation : 0}deg)`,
            aspectRatio: isText ? "auto" : "1/1",
          }}
        >
          {isText ? (
            <div
              className="w-full text-center font-black break-words leading-tight"
              style={{
                color: placed.color || "#ffffff",
                fontFamily: placed.font || "sans-serif",
                fontSize: `calc(100cqw * ${(placed.printSize || 28) / 512})`,
                textShadow: "0px 0.5px 1px rgba(0,0,0,0.5)",
              }}
            >
              {placed.text}
            </div>
          ) : (
            <img src={placed.image} alt={placed.name || "Design"} className="w-full h-full object-contain" />
          )}
        </div>
      );
    });
  };

  const renderLegacyLayers = (item, side) => {
    const hasPlacedText = item.placedDesigns?.some((design) => design.type === "text");

    return (
      <>
        {side === "front" && !item.placedDesigns && item.designImage && (
          <div
            className="absolute aspect-square pointer-events-none"
            style={{
              left: `${item.positionX !== undefined ? item.positionX : 50}%`,
              top: `${item.positionY !== undefined ? item.positionY : 38}%`,
              width: `${item.printWidth !== undefined ? item.printWidth : 24}%`,
              transform: `translate(-50%, -50%) rotate(${item.rotation !== undefined ? item.rotation : 0}deg)`,
            }}
          >
            <img src={item.designImage} alt="Overlay" className="w-full h-full object-contain" />
          </div>
        )}

        {item.customText && !hasPlacedText && (!item.textSide || item.textSide === side) && (
          <div
            className="absolute pointer-events-none select-none"
            style={{
              left: `${item.textPosX !== undefined ? item.textPosX : 50}%`,
              top: `${item.textPosY !== undefined ? item.textPosY : 48}%`,
              width: "auto",
              maxWidth: "85%",
              transform: "translate(-50%, -50%)",
            }}
          >
            <div
              className="w-full text-center font-black break-words leading-tight"
              style={{
                color: item.textColor || "#ffffff",
                fontFamily: item.textFont || "sans-serif",
                fontSize: `calc(100cqw * ${(item.textSize || 24) / 512})`,
                textShadow: "0px 0.5px 1px rgba(0,0,0,0.4)",
              }}
            >
              {item.customText}
            </div>
          </div>
        )}
      </>
    );
  };

  const renderPreview = (item, side) => {
    const itemName = getItemName(item);
    const frontImage = getItemImage(item);
    const backImage = getItemBackImage(item);
    const hasRealBackImage = Boolean(item.productBackImage || item.backImage || item.product?.backImage);
    const image = side === "front" ? frontImage : backImage;

    return (
      <div className="relative w-24 h-24 sm:w-32 sm:h-32 bg-slate-50 rounded-xl overflow-hidden border border-slate-100 flex items-center justify-center shadow-sm cq-container">
        {image ? (
          <img
            src={image}
            alt={`${itemName} ${side}`}
            className="w-full h-full object-cover pointer-events-none"
            style={{ transform: side === "back" && !hasRealBackImage ? "scaleX(-1)" : "none" }}
          />
        ) : (
          <Package className="w-8 h-8 text-slate-300" />
        )}
        <div className="absolute top-1 left-1 bg-white/90 shadow-sm text-[8px] font-black px-1.5 py-0.5 rounded text-slate-700 z-10">
          {side.toUpperCase()}
        </div>
        {renderPlacedLayers(item, side)}
        {renderLegacyLayers(item, side)}
      </div>
    );
  };

  if (loading) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center bg-slate-50 font-sans">
        <div className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mb-4"></div>
        <p className="text-sm font-bold text-slate-500">Loading your orders...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 font-sans py-12">
      <div className="max-w-5xl mx-auto px-4 lg:px-8">
        <div className="mb-10">
          <h1 className="text-3xl font-black text-slate-900 tracking-tight flex items-center gap-3">
            <Package className="w-8 h-8 text-indigo-600" />
            My Orders
          </h1>
          <p className="text-sm text-slate-500 mt-2 font-medium">View and track your recent purchases.</p>
        </div>

        {orders.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center shadow-xl border border-slate-100 flex flex-col items-center">
            <div className="w-24 h-24 bg-slate-50 rounded-full flex items-center justify-center mb-6">
              <Package className="w-10 h-10 text-slate-300" />
            </div>
            <h2 className="text-xl font-extrabold text-slate-800 mb-2">No orders found</h2>
            <p className="text-slate-500 mb-8 max-w-sm mx-auto">You have not placed any orders yet.</p>
            <Link
              href="/"
              className="bg-indigo-600 hover:bg-indigo-700 text-white px-8 py-3.5 rounded-xl font-bold text-sm transition-all shadow-md shadow-indigo-500/20 flex items-center gap-2"
            >
              Back to Home <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        ) : (
          <div className="space-y-6">
            {orders.map((order) => {
              const orderItems = getOrderItems(order);

              return (
                <div key={order._id} className="bg-white rounded-3xl p-6 md:p-8 shadow-xl border border-slate-100 transition-all hover:shadow-2xl">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-6 mb-6">
                    <div>
                      <div className="flex items-center gap-3 mb-1">
                        <span className="text-sm font-bold text-slate-400">Order ID:</span>
                        <span className="text-sm font-black text-slate-800 bg-slate-100 px-2 py-0.5 rounded-md">
                          #{order._id.slice(-8).toUpperCase()}
                        </span>
                      </div>
                      <div className="text-xs font-semibold text-slate-500">
                        Placed on{" "}
                        {new Date(order.createdAt).toLocaleDateString("en-US", {
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </div>
                      <div className="text-[10px] font-black text-indigo-600 uppercase tracking-widest mt-2">
                        {orderItems.length} product{orderItems.length === 1 ? "" : "s"} in this order
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Status</div>
                      {getStatusBadge(order.status)}
                    </div>
                  </div>

                  <div className="space-y-4 mb-6">
                    {orderItems.length === 0 ? (
                      <div className="bg-slate-50 p-6 rounded-2xl border border-slate-150 text-sm font-bold text-slate-500 text-center">
                        No products were saved for this order.
                      </div>
                    ) : (
                      orderItems.map((item, idx) => {
                        const itemName = getItemName(item);
                        const itemQuantity = getItemQuantity(item);
                        const itemPrice = getItemPrice(item);

                        return (
                          <div
                            key={item.cartId || item.productId || idx}
                            className="bg-white p-4 rounded-2xl border border-slate-150 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                          >
                            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                              <div className="flex items-center gap-2 shrink-0">
                                {renderPreview(item, "front")}
                                {renderPreview(item, "back")}
                              </div>

                              <div>
                                <h5 className="text-sm font-black text-slate-800">
                                  {idx + 1}. {itemName}
                                </h5>
                                <p className="text-[10px] font-bold text-slate-400 mt-1">
                                  {item.size && (
                                    <span>
                                      Size: <strong className="text-slate-600">{item.size}</strong>
                                    </span>
                                  )}
                                </p>

                                {item.placedDesigns?.length > 0 ? (
                                  <div className="mt-1.5 space-y-0.5">
                                    {item.placedDesigns.map((layer, lIdx) => (
                                      <div key={layer.id || lIdx} className="text-[10px] font-semibold text-slate-500 flex items-center gap-1">
                                        <span className="capitalize bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded text-[9px] font-black">
                                          {layer.side || "front"}
                                        </span>
                                        {layer.type === "text" ? (
                                          <span className="text-indigo-600 font-bold truncate max-w-[140px]">{layer.text}</span>
                                        ) : (
                                          <span className="text-slate-500 truncate max-w-[140px]">{layer.name}</span>
                                        )}
                                      </div>
                                    ))}
                                  </div>
                                ) : item.customText ? (
                                  <p className="text-[10px] font-bold text-indigo-600 mt-1">Text: {item.customText}</p>
                                ) : item.designName && item.designName !== "Plain/Blank" ? (
                                  <p className="text-[10px] font-bold text-slate-500 mt-1">Design: {item.designName}</p>
                                ) : null}

                                <div className="text-xs font-semibold text-slate-500 mt-2">
                                  Qty: {itemQuantity} x {formatMoney(itemPrice)}
                                </div>
                              </div>
                            </div>

                            <div className="text-left sm:text-right">
                              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-0.5">Total</p>
                              <p className="text-sm font-black text-slate-900">{formatMoney(itemPrice * itemQuantity)}</p>
                            </div>
                          </div>
                        );
                      })
                    )}

                    <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 bg-indigo-50/50 p-6 rounded-2xl border border-indigo-100/50">
                      <div className="space-y-1 flex-grow">
                        <div className="text-[10px] font-black text-indigo-400 uppercase tracking-widest">Shipping Address</div>
                        <div className="text-sm font-semibold text-slate-700 max-w-sm">
                          <span className="block font-bold text-slate-900">{order.customerName}</span>
                          {order.customerAddress}
                        </div>
                      </div>

                      <div className="w-full md:w-auto space-y-2 min-w-[200px]">
                        <div className="flex justify-between md:justify-end gap-8 text-sm font-semibold text-slate-500">
                          <span>Subtotal</span>
                          <span className="text-slate-800">{formatMoney(order.subtotal)}</span>
                        </div>
                        <div className="flex justify-between md:justify-end gap-8 text-sm font-semibold text-slate-500">
                          <span>Shipping</span>
                          <span className="text-slate-800">{formatMoney(order.shipping)}</span>
                        </div>
                        <div className="flex justify-between md:justify-end gap-8 text-sm font-semibold text-slate-500">
                          <span>Tax</span>
                          <span className="text-slate-800">{formatMoney(order.tax)}</span>
                        </div>
                        <div className="flex justify-between md:justify-end gap-8 text-lg font-black text-indigo-700 border-t border-indigo-100 pt-2 mt-2">
                          <span>Total</span>
                          <span>{formatMoney(order.totalAmount)}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
