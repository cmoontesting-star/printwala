"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Navbar from "../components/navbar";
import Footer from "../components/footer";
import Script from "next/script";
import { Trash2, ShoppingBag, Plus, Minus, ArrowRight, Check } from "lucide-react";

export default function CartPage() {
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [orderSuccess, setOrderSuccess] = useState(false);
  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [customerAddress, setCustomerAddress] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [accountUser, setAccountUser] = useState(null);

  useEffect(() => {
    const loadCart = () => {
      try {
        const items = JSON.parse(localStorage.getItem("cart") || "[]");
        setCartItems(items);
      } catch (e) {
        console.error("Failed to parse cart items:", e);
      } finally {
        setLoading(false);
      }
    };

    loadCart();

    // Listen for local storage updates
    const handleCartUpdate = () => {
      const items = JSON.parse(localStorage.getItem("cart") || "[]");
      setCartItems(items);
    };

    const fetchUser = async () => {
      try {
        const res = await fetch("/api/auth/me", { cache: "no-store" });
        const data = await res.json();
        if (data.user) {
          setAccountUser(data.user);
          setCustomerName(data.user.name || "");
          setCustomerEmail(data.user.email || "");
        }
      } catch (err) {
        console.error("Failed to fetch user:", err);
      }
    };

    fetchUser();
    window.addEventListener("cartUpdated", handleCartUpdate);
    return () => window.removeEventListener("cartUpdated", handleCartUpdate);
  }, []);

  const updateQuantity = (cartId, delta) => {
    const updated = cartItems.map(item => {
      if (item.cartId === cartId) {
        const nextQty = Math.max(1, item.quantity + delta);
        return { ...item, quantity: nextQty };
      }
      return item;
    });
    setCartItems(updated);
    localStorage.setItem("cart", JSON.stringify(updated));
    window.dispatchEvent(new Event("cartUpdated"));
  };

  const removeItem = (cartId) => {
    const filtered = cartItems.filter(item => item.cartId !== cartId);
    setCartItems(filtered);
    localStorage.setItem("cart", JSON.stringify(filtered));
    window.dispatchEvent(new Event("cartUpdated"));
  };

  const subtotal = cartItems.reduce((acc, item) => acc + (item.price * item.quantity), 0);
  const tax = Math.round(subtotal * 0.18); // 18% GST
  const shipping = subtotal > 1500 ? 0 : subtotal === 0 ? 0 : 99;
  const totalAmount = subtotal + tax + shipping;

  const handleCheckout = async (e) => {
    e.preventDefault();
    if (!accountUser) {
      alert("Please log in before placing an order.");
      return;
    }

    if (!customerName || !customerEmail || !customerAddress) {
      alert("Please fill in all checkout details.");
      return;
    }

    if (!window.Razorpay) {
      alert("Razorpay SDK failed to load. Are you online?");
      return;
    }

    setIsSubmitting(true);
    try {
      const resRazorpay = await fetch("/api/razorpay", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount: totalAmount })
      });

      const dataRazorpay = await resRazorpay.json();
      if (!resRazorpay.ok || !dataRazorpay.success) {
        alert("Failed to initialize payment.");
        setIsSubmitting(false);
        return;
      }

      const options = {
        key: dataRazorpay.keyId,
        amount: dataRazorpay.order.amount,
        currency: dataRazorpay.order.currency,
        name: "Printwala",
        description: "Custom Apparel Order",
        order_id: dataRazorpay.order.id,
        handler: async function (response) {
          try {
            const res = await fetch("/api/orders", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                customerName,
                customerEmail,
                customerAddress,
                accountUserId: accountUser.id,
                accountEmail: accountUser.email,
                items: cartItems,
                subtotal,
                tax,
                shipping,
                totalAmount,
                paymentId: response.razorpay_payment_id,
                razorpayOrderId: response.razorpay_order_id,
              })
            });

            const data = await res.json();
            if (res.ok && data.success) {
              setOrderSuccess(true);
              localStorage.removeItem("cart");
              setCartItems([]);
              window.dispatchEvent(new Event("cartUpdated"));
            } else {
              alert(data.error || "Failed to place order after payment.");
            }
          } catch (err) {
            console.error("Order save error:", err);
            alert("Payment successful but order saving failed.");
          } finally {
            setIsSubmitting(false);
          }
        },
        prefill: {
          name: customerName,
          email: customerEmail,
        },
        theme: {
          color: "#4f46e5"
        }
      };

      const paymentObject = new window.Razorpay(options);
      paymentObject.on('payment.failed', function (response) {
        alert("Payment failed: " + response.error.description);
        setIsSubmitting(false);
      });
      paymentObject.open();
    } catch (err) {
      console.error("Checkout error:", err);
      alert("An error occurred during checkout.");
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="bg-slate-950 min-h-screen flex flex-col font-sans text-slate-100">
        <Navbar />
        <div className="flex-grow flex items-center justify-center">
          <div className="w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="bg-slate-955 min-h-screen flex flex-col font-sans text-slate-100 bg-slate-950">
      <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="lazyOnload" />
      <Navbar />

      <main className="flex-grow max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {orderSuccess ? (
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-12 text-center shadow-2xl max-w-md mx-auto my-8 animate-in fade-in zoom-in-95 duration-300">
            <div className="w-16 h-16 bg-emerald-950 text-emerald-450 rounded-full flex items-center justify-center mx-auto mb-6 border border-emerald-900">
              <Check className="w-8 h-8 stroke-[3]" />
            </div>
            <h1 className="text-2xl font-black text-white">Order Placed Successfully!</h1>
            <p className="text-xs text-slate-400 mt-2 mb-8 leading-relaxed">
              Thank you for your purchase. We are preparing your custom prints and will notify you when they ship.
            </p>
            <Link
              href="/products"
              onClick={() => setOrderSuccess(false)}
              className="inline-block w-full py-3.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl font-black text-xs tracking-wider uppercase transition shadow-md shadow-indigo-600/10"
            >
              Continue Shopping
            </Link>
          </div>
        ) : cartItems.length === 0 ? (
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-16 text-center shadow-2xl max-w-lg mx-auto">
            <div className="w-16 h-16 bg-slate-950 text-slate-400 rounded-full flex items-center justify-center mx-auto mb-6 border border-slate-800">
              <ShoppingBag className="w-7 h-7" />
            </div>
            <h1 className="text-xl font-black text-white">Your Cart is Empty</h1>
            <p className="text-xs text-slate-400 mt-2 mb-8 leading-relaxed">
              Looks like you haven't added any customized apparel or blanks to your cart yet.
            </p>
            <Link
              href="/products"
              className="inline-block px-8 py-3.5 bg-indigo-650 hover:bg-indigo-700 text-white rounded-2xl font-black text-xs tracking-wider uppercase transition shadow-md shadow-indigo-600/10"
            >
              Explore Products
            </Link>
          </div>
        ) : (
          <div className="grid lg:grid-cols-12 gap-8 items-start">
            {/* Cart Items List */}
            <div className="lg:col-span-8 space-y-4">
              <h1 className="text-2xl font-black text-white mb-6 flex items-center gap-2">
                <ShoppingBag className="w-6 h-6 text-indigo-500" />
                Your Shopping Cart
              </h1>

              {cartItems.map((item) => (
                <div
                  key={item.cartId}
                  className="bg-slate-900/40 border border-slate-800 rounded-3xl p-6 shadow-xl hover:border-indigo-950/80 hover:shadow-[0_0_30px_rgba(79,70,229,0.05)] transition duration-300 space-y-5 relative overflow-hidden backdrop-blur-sm"
                >
                  {/* Top Bar: Title & Base Price */}
                  <div className="flex justify-between items-start gap-4 border-b border-slate-850 pb-3.5">
                    <div>
                      <span className="bg-indigo-950/65 text-indigo-400 border border-indigo-900 px-2 py-0.5 rounded-md text-[8px] font-black uppercase tracking-wider block w-fit mb-1">
                        {item.category || "Apparel"}
                      </span>
                      <h3 className="text-sm sm:text-base font-black text-white">{item.productName}</h3>
                    </div>
                    <div className="text-right shrink-0">
                      <span className="text-[9px] text-slate-500 block font-bold uppercase tracking-wider mb-0.5">Unit Price</span>
                      <span className="text-sm sm:text-base font-black text-indigo-400">₹{item.price}</span>
                    </div>
                  </div>

                  {/* Middle Content Section: Mockups & Custom Spec List */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 py-2">
                    
                    {/* Left: Mockup Previews */}
                    <div className="flex items-center gap-4">
                    {/* Front Preview */}
                    <div className="relative w-24 h-24 sm:w-28 sm:h-28 bg-slate-950 border border-slate-855 rounded-2xl overflow-hidden flex items-center justify-center cq-container shadow-inner">
                      <img
                        src={item.productImage}
                        alt={`${item.productName} Front`}
                        className="w-full h-full object-cover pointer-events-none"
                      />
                      <div className="absolute top-1 left-1 bg-slate-900/95 text-[8px] font-bold px-1.5 py-0.5 rounded text-slate-300 z-10 shadow border border-slate-800">FRONT</div>
                      
                      {/* Placed Designs (Graphics and Texts) */}
                      {item.placedDesigns && item.placedDesigns.map((placed, idx) => {
                        if (placed.side !== "front" && placed.side) return null;
                        const isText = placed.type === "text";
                        return (
                          <div
                            key={idx}
                            className="absolute pointer-events-none select-none"
                            style={{
                              left: `${placed.posX !== undefined ? placed.posX : 50}%`,
                              top: `${placed.posY !== undefined ? placed.posY : 38}%`,
                              width: isText ? "auto" : `${placed.printSize !== undefined ? placed.printSize : 24}%`,
                              maxWidth: isText ? "85%" : "none",
                              transform: `translate(-50%, -50%) rotate(${placed.rotation !== undefined ? placed.rotation : 0}deg)`,
                              aspectRatio: isText ? "auto" : "1/1"
                            }}
                          >
                            {isText ? (
                              <div
                                className="w-full text-center font-black break-words leading-tight"
                                style={{
                                  color: placed.color || "#ffffff",
                                  fontFamily: placed.font || "sans-serif",
                                  fontSize: `calc(100cqw * ${(placed.printSize || 28) / 512})`,
                                  textShadow: "0px 1px 2px rgba(0,0,0,0.5)"
                                }}
                              >
                                {placed.text}
                              </div>
                            ) : (
                              <img
                                src={placed.image}
                                alt={placed.name}
                                className="w-full h-full object-contain"
                              />
                            )}
                          </div>
                        );
                      })}

                      {/* Legacy Graphics fallback */}
                      {!item.placedDesigns && item.designImage && (
                        <div
                          className="absolute aspect-square pointer-events-none"
                          style={{
                            left: `${item.positionX !== undefined ? item.positionX : 50}%`,
                            top: `${item.positionY !== undefined ? item.positionY : 38}%`,
                            width: `${item.printWidth !== undefined ? item.printWidth : 24}%`,
                            transform: `translate(-50%, -50%) rotate(${item.rotation !== undefined ? item.rotation : 0}deg)`
                          }}
                        >
                          <img src={item.designImage} alt="Overlay" className="w-full h-full object-contain" />
                        </div>
                      )}

                      {/* Legacy Text fallback */}
                      {item.customText && (!item.textSide || item.textSide === "front") && (!item.placedDesigns || !item.placedDesigns.some(d => d.type === "text")) && (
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
                              textShadow: "0px 1px 2px rgba(0,0,0,0.5)"
                            }}
                          >
                            {item.customText}
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Back Preview */}
                    <div className="relative w-24 h-24 sm:w-28 sm:h-28 bg-slate-950 border border-slate-855 rounded-2xl overflow-hidden flex items-center justify-center cq-container shadow-inner">
                      <img
                        src={item.productBackImage || item.productImage}
                        alt={`${item.productName} Back`}
                        className="w-full h-full object-cover pointer-events-none"
                        style={{ transform: !item.productBackImage ? "scaleX(-1)" : "none" }}
                      />
                      <div className="absolute top-1 left-1 bg-slate-900/90 text-[8px] font-bold px-1.5 py-0.5 rounded text-slate-300 z-10 shadow border border-slate-800">BACK</div>
                      
                      {/* Placed Designs (Graphics and Texts) */}
                      {item.placedDesigns && item.placedDesigns.map((placed, idx) => {
                        if (placed.side !== "back") return null;
                        const isText = placed.type === "text";
                        return (
                          <div
                            key={idx}
                            className="absolute pointer-events-none select-none"
                            style={{
                              left: `${placed.posX !== undefined ? placed.posX : 50}%`,
                              top: `${placed.posY !== undefined ? placed.posY : 38}%`,
                              width: isText ? "auto" : `${placed.printSize !== undefined ? placed.printSize : 24}%`,
                              maxWidth: isText ? "85%" : "none",
                              transform: `translate(-50%, -50%) rotate(${placed.rotation !== undefined ? placed.rotation : 0}deg)`,
                              aspectRatio: isText ? "auto" : "1/1"
                            }}
                          >
                            {isText ? (
                              <div
                                className="w-full text-center font-black break-words leading-tight"
                                style={{
                                  color: placed.color || "#ffffff",
                                  fontFamily: placed.font || "sans-serif",
                                  fontSize: `calc(100cqw * ${(placed.printSize || 28) / 512})`,
                                  textShadow: "0px 1px 2px rgba(0,0,0,0.5)"
                                }}
                              >
                                {placed.text}
                              </div>
                            ) : (
                              <img
                                src={placed.image}
                                alt={placed.name}
                                className="w-full h-full object-contain"
                              />
                            )}
                          </div>
                        );
                      })}

                      {/* Legacy Text fallback */}
                      {item.customText && item.textSide === "back" && (!item.placedDesigns || !item.placedDesigns.some(d => d.type === "text")) && (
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
                              textShadow: "0px 1px 2px rgba(0,0,0,0.5)"
                            }}
                          >
                            {item.customText}
                          </div>
                        </div>
                      )}
                    </div>
                    </div>

                    {/* Right: Custom Spec Details List */}
                    <div className="flex flex-col justify-center space-y-2">
                      <div className="flex items-center gap-2 text-xs font-bold text-slate-400">
                        <span>Garment Size:</span>
                        <span className="text-white bg-slate-950 border border-slate-800 px-2 py-0.5 rounded text-[10px] font-black uppercase">
                          {item.size || "M"}
                        </span>
                      </div>

                      {item.placedDesigns && item.placedDesigns.length > 0 ? (
                        <div className="space-y-1 bg-slate-950/70 border border-slate-850 rounded-2xl p-3 text-[10px] font-bold text-slate-400">
                          <div className="text-[9px] uppercase tracking-wider text-indigo-400 border-b border-slate-850 pb-1 mb-1.5 flex items-center justify-between">
                            <span>Placement Specifications</span>
                            <span>{item.placedDesigns.length} Layer(s)</span>
                          </div>
                          <div className="max-h-[85px] overflow-y-auto space-y-1.5 pr-1">
                            {item.placedDesigns.map((layer, lIdx) => (
                              <div key={lIdx} className="flex justify-between items-center gap-4">
                                <span className="uppercase text-slate-500 shrink-0">{layer.side} {layer.type === "text" ? "Text" : "Graphic"}:</span>
                                <span className="text-slate-200 truncate font-extrabold text-right">
                                  {layer.type === "text" ? `"${layer.text}"` : layer.name}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                      ) : (
                        /* Render legacy list description */
                        <div className="space-y-1.5 bg-slate-950/70 border border-slate-850 rounded-2xl p-3 text-[10px] font-bold text-slate-400">
                          <div className="text-[9px] uppercase tracking-wider text-indigo-400 border-b border-slate-850 pb-1 mb-1.5">Placement Specifications</div>
                          <div className="flex justify-between items-center gap-4">
                            <span className="uppercase text-slate-500">Design Image:</span>
                            <span className="text-slate-200 truncate font-extrabold">{item.designName}</span>
                          </div>
                          {item.customText && (
                            <div className="flex justify-between items-center gap-4">
                              <span className="uppercase text-slate-500">Text overlay:</span>
                              <span className="text-slate-200 truncate font-extrabold">"{item.customText}"</span>
                            </div>
                          )}
                        </div>
                      )}
                    </div>

                  </div>

                  {/* Bottom Bar: Quantity, Subtotal, Delete Actions */}
                  <div className="flex items-center justify-between border-t border-slate-850 pt-4 mt-2">
                    {/* Left: Quantity Picker */}
                    <div className="flex items-center gap-3 bg-slate-950 border border-slate-800 rounded-xl px-2.5 py-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.cartId, -1)}
                        className="p-1 hover:bg-slate-850 rounded-lg text-slate-400 transition cursor-pointer"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="text-xs font-black text-white w-6 text-center">{item.quantity}</span>
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.cartId, 1)}
                        className="p-1 hover:bg-slate-850 rounded-lg text-slate-400 transition cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    {/* Center: Subtotal */}
                    <div className="text-center">
                      <span className="text-[9px] text-slate-500 block font-bold uppercase tracking-wider">Subtotal</span>
                      <span className="text-sm sm:text-base font-black text-white">₹{item.price * item.quantity}</span>
                    </div>

                    {/* Right: Delete Button */}
                    <button
                      onClick={() => removeItem(item.cartId)}
                      className="inline-flex items-center gap-1 px-3 py-2 bg-rose-950/20 hover:bg-rose-900 border border-rose-900/60 hover:border-transparent text-rose-350 hover:text-white text-[10px] font-black uppercase tracking-wider rounded-xl transition cursor-pointer"
                      title="Remove Item"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">Delete</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Summary Panel */}
            <div className="lg:col-span-4 bg-slate-900 border border-slate-800 shadow-2xl rounded-3xl p-6 space-y-6">
              <h2 className="text-lg font-black text-white">Order Summary</h2>

              <div className="space-y-3.5 border-b border-slate-800 pb-4 text-xs font-bold text-slate-400">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span className="text-slate-200 font-extrabold">₹{subtotal}</span>
                </div>
                <div className="flex justify-between">
                  <span>Estimated GST (18%)</span>
                  <span className="text-slate-200 font-extrabold">₹{tax}</span>
                </div>
                <div className="flex justify-between">
                  <span>Shipping Fee</span>
                  <span className="text-slate-200 font-extrabold">
                    {shipping === 0 ? <span className="text-emerald-400 uppercase text-[10px] tracking-wider">Free</span> : `₹${shipping}`}
                  </span>
                </div>
                {shipping > 0 && (
                  <p className="text-[9px] text-slate-500 mt-1 font-semibold">
                    Add ₹{1500 - subtotal} more to unlock FREE shipping!
                  </p>
                )}
              </div>

              <div className="flex justify-between items-baseline pt-2">
                <span className="text-sm font-black text-white">Total Price</span>
                <span className="text-2xl font-black text-indigo-400">₹{totalAmount}</span>
              </div>

              <form onSubmit={handleCheckout} className="pt-4 space-y-3.5 border-t border-slate-800">
                <h3 className="text-xs font-black text-white uppercase tracking-wider mb-2">Checkout Details</h3>
                <input
                  type="text"
                  placeholder="Full Name"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs font-semibold text-slate-100 placeholder-slate-600 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/10 transition"
                />
                <input
                  type="email"
                  placeholder="Email Address"
                  required
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs font-semibold text-slate-100 placeholder-slate-600 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/10 transition"
                />
                <textarea
                  placeholder="Shipping Address"
                  required
                  rows="3"
                  value={customerAddress}
                  onChange={(e) => setCustomerAddress(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs font-semibold text-slate-100 placeholder-slate-600 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/10 transition resize-none"
                />
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-4 bg-indigo-600 hover:bg-indigo-750 text-white rounded-2xl font-black text-xs tracking-wider uppercase transition shadow-lg shadow-indigo-600/10 flex items-center justify-center gap-1.5 cursor-pointer mt-4 disabled:opacity-50"
                >
                  {isSubmitting ? "Processing..." : "Place Custom Order"}
                  {!isSubmitting && <ArrowRight className="w-4 h-4" />}
                </button>
              </form>
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
