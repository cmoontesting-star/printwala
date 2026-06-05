"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Sidebar from "@/app/components/sidebar";
import { Trash2, Package, Search, Filter, ChevronDown, ChevronUp, Download, Printer, FileText } from "lucide-react";

export default function OrdersAdmin() {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [authorized, setAuthorized] = useState(false);

  // Data states
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  // UI states
  const [searchQuery, setSearchQuery] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [expandedOrderId, setExpandedOrderId] = useState(null);
  const [updatingId, setUpdatingId] = useState(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted) return;

    const isAdmin = localStorage.getItem("admin") === "true";
    if (!isAdmin) {
      router.push("/admin");
    } else {
      setAuthorized(true);
      fetchOrders();
    }
  }, [mounted, router]);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/orders");
      const data = await res.json();
      if (res.ok && data.success) {
        setOrders(data.orders);
      }
    } catch (error) {
      console.error("Error loading orders:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (id, newStatus) => {
    try {
      setUpdatingId(id);
      const res = await fetch("/api/orders", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status: newStatus }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setOrders((prev) =>
          prev.map((o) => (o._id === id ? { ...o, status: newStatus } : o))
        );
      } else {
        alert(data.error || "Failed to update status");
      }
    } catch (error) {
      console.error("Status update error:", error);
      alert("Error updating status");
    } finally {
      setUpdatingId(null);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm("Are you sure you want to delete this order?")) return;

    try {
      const res = await fetch(`/api/orders?id=${id}`, {
        method: "DELETE",
      });

      if (res.ok) {
        setOrders((prev) => prev.filter((o) => o._id !== id));
      } else {
        const data = await res.json();
        alert(data.error || "Failed to delete order");
      }
    } catch (error) {
      console.error("Delete error:", error);
      alert("Error deleting order");
    }
  };

  if (!mounted || !authorized) return null;

  const filteredOrders = orders.filter((o) => {
    const matchesSearch =
      o._id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      o.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      o.customerEmail.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = filterStatus ? o.status === filterStatus : true;
    return matchesSearch && matchesStatus;
  });

  const getStatusColor = (status) => {
    switch (status) {
      case "Pending":
        return "bg-amber-100 text-amber-700 border-amber-200";
      case "Processing":
        return "bg-blue-100 text-blue-700 border-blue-200";
      case "Shipped":
        return "bg-indigo-100 text-indigo-700 border-indigo-200";
      case "Delivered":
        return "bg-emerald-100 text-emerald-700 border-emerald-200";
      default:
        return "bg-slate-100 text-slate-700 border-slate-200";
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-50 font-sans">
      <Sidebar />

      <main className="flex-1 overflow-x-hidden">
        <div className="max-w-6xl mx-auto p-8">
          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <Package className="w-6 h-6 text-indigo-600" />
                <h1 className="text-2xl font-black text-slate-800">Orders Management</h1>
              </div>
              <p className="text-xs text-slate-400 font-bold tracking-wide">
                Track, update, and manage customer orders
              </p>
            </div>
          </div>

          {/* Search & Filter */}
          <div className="bg-white border border-slate-150 rounded-3xl p-4 shadow-sm mb-6 flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                placeholder="Search orders by ID, Name, or Email..."
                className="w-full pl-11 pr-4 py-3 bg-slate-50 border-none rounded-2xl text-xs font-semibold text-slate-700 focus:ring-2 focus:ring-indigo-500/20"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <div className="w-full md:w-48 relative">
              <Filter className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <select
                className="w-full pl-11 pr-4 py-3 bg-slate-50 border-none rounded-2xl text-xs font-semibold text-slate-700 focus:ring-2 focus:ring-indigo-500/20 appearance-none cursor-pointer"
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
              >
                <option value="">All Statuses</option>
                <option value="Pending">Pending</option>
                <option value="Processing">Processing</option>
                <option value="Shipped">Shipped</option>
                <option value="Delivered">Delivered</option>
              </select>
            </div>
          </div>

          {/* Orders List */}
          {loading ? (
            <div className="bg-white border border-slate-150 rounded-3xl p-16 flex flex-col items-center justify-center shadow-xl">
              <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mb-4"></div>
              <span className="text-xs font-bold text-slate-400 tracking-widest uppercase">Loading orders...</span>
            </div>
          ) : filteredOrders.length === 0 ? (
            <div className="bg-white border border-slate-150 rounded-3xl p-16 flex flex-col items-center justify-center text-center shadow-xl">
              <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mb-4">
                <Package className="w-8 h-8 text-slate-300" />
              </div>
              <h3 className="text-lg font-black text-slate-700">No Orders Found</h3>
              <p className="text-xs text-slate-400 font-bold mt-1">
                {searchQuery || filterStatus ? "Try adjusting your search or filters." : "Wait for your first customer order!"}
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredOrders.map((order) => {
                const isExpanded = expandedOrderId === order._id;
                const isUpdating = updatingId === order._id;

                return (
                  <div key={order._id} className="bg-white border border-slate-150 rounded-3xl shadow-sm overflow-hidden transition-all hover:shadow-md">
                    {/* Order Summary Row */}
                    <div className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 cursor-pointer" onClick={() => setExpandedOrderId(isExpanded ? null : order._id)}>
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center shrink-0">
                          <Package className="w-6 h-6" />
                        </div>
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <h3 className="text-sm font-black text-slate-800">Order #{order._id.substring(order._id.length - 6)}</h3>
                            <span className={`px-2 py-0.5 text-[9px] font-black uppercase tracking-wider rounded-md border ${getStatusColor(order.status)}`}>
                              {order.status}
                            </span>
                          </div>
                          <p className="text-xs font-bold text-slate-400">
                            {order.customerName} • {new Date(order.createdAt).toLocaleDateString()}
                          </p>
                          <div className="text-[10px] font-bold text-slate-450 mt-1 flex flex-wrap gap-1 items-center">
                            <span className="text-slate-400 font-semibold uppercase tracking-wider text-[9px]">Items:</span>
                            {order.items && order.items.length > 0 ? (
                              order.items.map((item, itemIdx) => (
                                <span key={itemIdx} className="bg-slate-100 px-1.5 py-0.5 rounded text-slate-700">
                                  {item.productName || item.name} (x{item.quantity})
                                </span>
                              ))
                            ) : (
                              <span className="text-slate-400 font-medium">None</span>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-6">
                        <div className="text-right">
                          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-0.5">Total</p>
                          <p className="text-sm font-black text-slate-900">₹{order.totalAmount}</p>
                        </div>
                        
                        <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
                          <select
                            disabled={isUpdating}
                            className={`text-xs font-bold px-3 py-1.5 rounded-lg border-2 bg-slate-50 cursor-pointer ${isUpdating ? "opacity-50" : "hover:border-indigo-500"} focus:outline-none`}
                            value={order.status}
                            onChange={(e) => handleStatusChange(order._id, e.target.value)}
                          >
                            <option value="Pending">Pending</option>
                            <option value="Processing">Processing</option>
                            <option value="Shipped">Shipped</option>
                            <option value="Delivered">Delivered</option>
                          </select>
                          
                          <button
                            onClick={() => handleDelete(order._id)}
                            className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition"
                            title="Delete Order"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                          
                          <button className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition">
                            {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Order Details Expansion */}
                    {isExpanded && (
                      <div className="border-t border-slate-100 bg-slate-50/50 p-6 animate-in slide-in-from-top-2 duration-200">
                        <div className="grid md:grid-cols-2 gap-8">
                          {/* Customer Details */}
                          <div className="space-y-4">
                            <h4 className="text-xs font-black text-slate-800 uppercase tracking-wider">Customer Details</h4>
                            <div className="bg-white p-4 rounded-2xl border border-slate-150 space-y-3">
                              <div>
                                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-0.5">Name</p>
                                <p className="text-sm font-bold text-slate-700">{order.customerName}</p>
                              </div>
                              <div>
                                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-0.5">Email</p>
                                <p className="text-sm font-bold text-slate-700">{order.customerEmail}</p>
                              </div>
                              <div>
                                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-0.5">Shipping Address</p>
                                <p className="text-sm font-bold text-slate-700 break-words">{order.customerAddress}</p>
                              </div>
                            </div>
                          </div>

                          {/* Order Summary */}
                          <div className="space-y-4">
                            <h4 className="text-xs font-black text-slate-800 uppercase tracking-wider">Financial Summary</h4>
                            <div className="bg-white p-4 rounded-2xl border border-slate-150 space-y-2 text-xs font-bold text-slate-500">
                              <div className="flex justify-between">
                                <span>Subtotal</span>
                                <span className="text-slate-800">₹{order.subtotal}</span>
                              </div>
                              <div className="flex justify-between">
                                <span>GST (18%)</span>
                                <span className="text-slate-800">₹{order.tax}</span>
                              </div>
                              <div className="flex justify-between">
                                <span>Shipping</span>
                                <span className="text-slate-800">₹{order.shipping}</span>
                              </div>
                              <div className="pt-2 mt-2 border-t border-slate-100 flex justify-between items-center text-sm font-black text-slate-900">
                                <span>Total Paid</span>
                                <span>₹{order.totalAmount}</span>
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Order Items */}
                        <div className="mt-8 space-y-4">
                          <h4 className="text-xs font-black text-slate-800 uppercase tracking-wider">Order Items ({order.items.length})</h4>
                          <div className="space-y-6">
                            {order.items.map((item, idx) => (
                              <div key={idx} className="bg-white p-6 rounded-3xl border border-slate-150 flex flex-col gap-6 shadow-sm">
                                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                                  <div className="flex items-center gap-4">
                                    {/* Thumbnails */}
                                    <div className="flex items-center gap-2 shrink-0">
                                      {/* Front Thumbnail */}
                                      <div className="relative w-32 h-32 bg-slate-50 rounded-xl overflow-hidden border border-slate-100 flex items-center justify-center shadow-sm cq-container">
                                        <img src={item.productImage || item.image || ""} alt={`${item.productName || item.name || "Product"} Front`} className="w-full h-full object-cover pointer-events-none" />
                                        <div className="absolute top-1 left-1 bg-white/90 shadow-sm text-[8px] font-black px-1.5 py-0.5 rounded text-slate-700 z-10">FRONT</div>
                                        
                                        {/* Placed Designs (Graphics and Texts) */}
                                        {item.placedDesigns && item.placedDesigns.map((placed, dIdx) => {
                                          if (placed.side !== "front" && placed.side) return null;
                                          const isText = placed.type === "text";
                                          return (
                                            <div
                                              key={dIdx}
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
                                                    textShadow: "0px 0.5px 1px rgba(0,0,0,0.5)"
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
                                                textShadow: "0px 0.5px 1px rgba(0,0,0,0.4)"
                                              }}
                                            >
                                              {item.customText}
                                            </div>
                                          </div>
                                        )}
                                      </div>

                                      {/* Back Thumbnail (always shown) */}
                                      <div className="relative w-32 h-32 bg-slate-50 rounded-xl overflow-hidden border border-slate-100 flex items-center justify-center shadow-sm cq-container">
                                        <img src={item.productBackImage || item.backImage || item.productImage || item.image || ""} alt={`${item.productName || item.name || "Product"} Back`} className="w-full h-full object-cover pointer-events-none" style={{ transform: (!(item.productBackImage || item.backImage)) ? "scaleX(-1)" : "none" }} />
                                        <div className="absolute top-1 left-1 bg-white/90 shadow-sm text-[8px] font-black px-1.5 py-0.5 rounded text-slate-700 z-10">BACK</div>
                                        
                                        {/* Placed Designs (Graphics and Texts) */}
                                        {item.placedDesigns && item.placedDesigns.map((placed, dIdx) => {
                                          if (placed.side !== "back") return null;
                                          const isText = placed.type === "text";
                                          return (
                                            <div
                                              key={dIdx}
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
                                                    textShadow: "0px 0.5px 1px rgba(0,0,0,0.5)"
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
                                                textShadow: "0px 0.5px 1px rgba(0,0,0,0.4)"
                                              }}
                                            >
                                              {item.customText}
                                            </div>
                                          </div>
                                        )}
                                      </div>
                                    </div>
                                    <div>
                                      <h5 className="text-sm font-black text-slate-800">{item.productName || item.name}</h5>
                                      <p className="text-[10px] font-bold text-slate-400 mt-1">
                                        {item.size && <span>Size: <strong className="text-slate-600">{item.size}</strong></span>}
                                      </p>
                                      {item.placedDesigns && item.placedDesigns.length > 0 ? (
                                        <div className="mt-1.5 space-y-0.5">
                                          {item.placedDesigns.map((layer, lIdx) => (
                                            <div key={lIdx} className="text-[10px] font-semibold text-slate-500 flex items-center gap-1">
                                              <span className="capitalize bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded text-[9px] font-black">{layer.side}</span>
                                              {layer.type === "text" ? (
                                                <span className="text-indigo-600 font-bold truncate max-w-[140px]">"{layer.text}"</span>
                                              ) : (
                                                <span className="text-slate-500 truncate max-w-[140px]">{layer.name}</span>
                                              )}
                                            </div>
                                          ))}
                                        </div>
                                      ) : item.customText ? (
                                        <p className="text-[10px] font-bold text-indigo-600 mt-1">Text: "{item.customText}"</p>
                                      ) : item.designName && item.designName !== "Plain/Blank" ? (
                                        <p className="text-[10px] font-bold text-slate-500 mt-1">Design: {item.designName}</p>
                                      ) : null}
                                    </div>
                                  </div>
                                  <div className="text-right">
                                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-0.5">Qty {item.quantity}</p>
                                    <p className="text-sm font-black text-slate-900">₹{item.price * item.quantity}</p>
                                  </div>
                                </div>

                                {/* Manual Printing Specs Panel */}
                                <div className="border-t border-slate-150 pt-5 space-y-4">
                                  <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-1.5 text-xs font-black text-indigo-700 uppercase tracking-wider">
                                      <FileText className="w-4 h-4" />
                                      Manual Printing Work Ticket
                                    </div>
                                    <button 
                                      onClick={() => {
                                        const printWindow = window.open('', '_blank');
                                        const graphicDetailsHTML = item.placedDesigns ? item.placedDesigns.map((layer, lIdx) => `
                                          <tr>
                                            <td style="padding: 10px; border-bottom: 1px solid #ddd; font-weight: bold; text-transform: uppercase;">${layer.side || 'front'}</td>
                                            <td style="padding: 10px; border-bottom: 1px solid #ddd;">${layer.type === 'text' ? 'TEXT' : 'GRAPHIC'}</td>
                                            <td style="padding: 10px; border-bottom: 1px solid #ddd;">
                                              ${layer.type === 'text' ? `<span style="font-family: ${layer.font}; color: ${layer.color}; font-weight: bold;">"${layer.text}"</span>` : `<a href="${layer.image}" target="_blank">${layer.name || 'Custom Image'}</a>`}
                                            </td>
                                            <td style="padding: 10px; border-bottom: 1px solid #ddd;">X: ${layer.posX}%, Y: ${layer.posY}%</td>
                                            <td style="padding: 10px; border-bottom: 1px solid #ddd;">Width: ${layer.printSize}%</td>
                                            <td style="padding: 10px; border-bottom: 1px solid #ddd;">${layer.rotation || 0}&deg;</td>
                                            <td style="padding: 10px; border-bottom: 1px solid #ddd;">
                                              ${layer.type === 'text' ? `Font: ${layer.font}<br/>Color: ${layer.color}` : `Image Source: ${layer.image}`}
                                            </td>
                                          </tr>
                                        `).join('') : `
                                          <tr>
                                            <td style="padding: 10px; border-bottom: 1px solid #ddd; font-weight: bold; text-transform: uppercase;">front</td>
                                            <td style="padding: 10px; border-bottom: 1px solid #ddd;">GRAPHIC</td>
                                            <td style="padding: 10px; border-bottom: 1px solid #ddd;"><a href="${item.designImage || '#'}" target="_blank">${item.designName}</a></td>
                                            <td style="padding: 10px; border-bottom: 1px solid #ddd;">X: ${item.positionX}%, Y: ${item.positionY}%</td>
                                            <td style="padding: 10px; border-bottom: 1px solid #ddd;">Width: ${item.printWidth}%</td>
                                            <td style="padding: 10px; border-bottom: 1px solid #ddd;">${item.rotation || 0}&deg;</td>
                                            <td style="padding: 10px; border-bottom: 1px solid #ddd;">Image Source: ${item.designImage}</td>
                                          </tr>
                                        `;

                                        printWindow.document.write(`
                                          <html>
                                            <head>
                                              <title>Print Job Ticket - Order #${order._id.substring(order._id.length - 6)}</title>
                                              <style>
                                                body { font-family: 'Helvetica Neue', Arial, sans-serif; color: #333; margin: 40px; line-height: 1.5; }
                                                h2 { font-weight: 900; margin-bottom: 5px; text-transform: uppercase; letter-spacing: 1px; }
                                                .meta-info { margin-bottom: 30px; font-size: 14px; color: #666; border-bottom: 2px solid #333; padding-bottom: 15px; }
                                                table { width: 100%; border-collapse: collapse; margin-top: 20px; font-size: 13px; }
                                                th { text-align: left; background: #f4f4f4; padding: 12px 10px; font-weight: 800; text-transform: uppercase; border-bottom: 2px solid #ccc; }
                                                .product-title { font-size: 18px; font-weight: bold; margin-top: 30px; padding: 10px; background: #eef2ff; border-left: 4px solid #4f46e5; }
                                                .footer-note { margin-top: 50px; font-size: 11px; color: #999; text-align: center; border-top: 1px solid #eee; padding-top: 15px; }
                                              </style>
                                            </head>
                                            <body onload="window.print()">
                                              <h2>Manual Print Specification Ticket</h2>
                                              <div class="meta-info">
                                                Order ID: #${order._id}<br/>
                                                Customer Name: ${order.customerName} (${order.customerEmail})<br/>
                                                Order Date: ${new Date(order.createdAt).toLocaleString()}<br/>
                                                Garment: <strong>${item.productName || item.name}</strong><br/>
                                                Size: <strong>${item.size || 'M'}</strong> • Qty: <strong>${item.quantity}</strong>
                                              </div>
                                              
                                              <div class="product-title">Placement Specifications</div>
                                              <table>
                                                <thead>
                                                  <tr>
                                                    <th>Side</th>
                                                    <th>Element Type</th>
                                                    <th>Value / Preview</th>
                                                    <th>Position Coordinates</th>
                                                    <th>Print Scale</th>
                                                    <th>Rotation Angle</th>
                                                    <th>Manual Specs Details</th>
                                                  </tr>
                                                </thead>
                                                <tbody>
                                                  ${graphicDetailsHTML}
                                                </tbody>
                                              </table>

                                              <div class="footer-note">
                                                Printwala Manual Printing Studio • Please verify coordinates on test layout before final heat press.
                                              </div>
                                            </body>
                                          </html>
                                        `);
                                        printWindow.document.close();
                                      }}
                                      className="inline-flex items-center gap-1.5 text-[10px] font-black text-indigo-650 hover:text-indigo-800 bg-indigo-50 hover:bg-indigo-100 px-3 py-1.5 rounded-xl transition cursor-pointer"
                                    >
                                      <Printer className="w-3.5 h-3.5" />
                                      Print Spec Ticket
                                    </button>
                                  </div>

                                  {/* Specifications Table */}
                                  <div className="overflow-x-auto border border-slate-150 rounded-2xl">
                                    <table className="w-full text-left border-collapse text-xs font-bold text-slate-500">
                                      <thead>
                                        <tr className="bg-slate-50 text-slate-450 text-[10px] uppercase tracking-wider border-b border-slate-150">
                                          <th className="py-2.5 px-4">Side</th>
                                          <th className="py-2.5 px-4">Layer Type</th>
                                          <th className="py-2.5 px-4">Print Specification / Graphic Link</th>
                                          <th className="py-2.5 px-4">Coordinates (X, Y)</th>
                                          <th className="py-2.5 px-4">Print Scale</th>
                                          <th className="py-2.5 px-4">Rotation</th>
                                          <th className="py-2.5 px-4 text-right">Actions</th>
                                        </tr>
                                      </thead>
                                      <tbody className="divide-y divide-slate-100">
                                        {item.placedDesigns && item.placedDesigns.length > 0 ? (
                                          item.placedDesigns.map((layer, lIdx) => (
                                            <tr key={lIdx} className="hover:bg-slate-50/50">
                                              <td className="py-3 px-4 font-black uppercase text-slate-700">{layer.side || 'front'}</td>
                                              <td className="py-3 px-4">
                                                <span className={`px-2 py-0.5 rounded text-[9px] font-black uppercase ${
                                                  layer.type === 'text' ? 'bg-amber-50 text-amber-600 border border-amber-200' : 'bg-blue-50 text-blue-600 border border-blue-200'
                                                }`}>
                                                  {layer.type === 'text' ? 'Text' : 'Graphic'}
                                                </span>
                                              </td>
                                              <td className="py-3 px-4 text-slate-700">
                                                {layer.type === 'text' ? (
                                                  <div className="flex flex-col gap-0.5">
                                                    <span className="font-extrabold text-sm" style={{ fontFamily: layer.font, color: layer.color }}>"{layer.text}"</span>
                                                    <span className="text-[10px] text-slate-400">Font: {layer.font} | Color: {layer.color}</span>
                                                  </div>
                                                ) : (
                                                  <div className="flex items-center gap-2">
                                                    <img src={layer.image} alt={layer.name} className="w-8 h-8 rounded border border-slate-100 object-contain bg-slate-50" />
                                                    <span className="truncate max-w-[150px] font-bold">{layer.name || 'Clipart design'}</span>
                                                  </div>
                                                )}
                                              </td>
                                              <td className="py-3 px-4 text-slate-700 font-mono text-[11px]">X: {layer.posX}% | Y: {layer.posY}%</td>
                                              <td className="py-3 px-4 text-slate-700">{layer.printSize}%</td>
                                              <td className="py-3 px-4 text-slate-700">{layer.rotation || 0}°</td>
                                              <td className="py-3 px-4 text-right">
                                                {layer.type !== 'text' && (
                                                  <a
                                                    href={layer.image}
                                                    target="_blank"
                                                    download={layer.name || `graphic_${lIdx}`}
                                                    className="inline-flex items-center gap-1 text-[10px] font-black text-indigo-600 hover:text-indigo-800 hover:underline cursor-pointer"
                                                  >
                                                    <Download className="w-3 h-3" />
                                                    Download Graphic
                                                  </a>
                                                )}
                                              </td>
                                            </tr>
                                          ))
                                        ) : (
                                          /* Render legacy specs if no placedDesigns is present */
                                          <tr className="hover:bg-slate-50/50">
                                            <td className="py-3 px-4 font-black uppercase text-slate-700">front</td>
                                            <td className="py-3 px-4">
                                              <span className="px-2 py-0.5 rounded text-[9px] font-black uppercase bg-blue-50 text-blue-600 border border-blue-200">
                                                Graphic
                                              </span>
                                            </td>
                                            <td className="py-3 px-4 text-slate-700">
                                              {item.designImage ? (
                                                <div className="flex items-center gap-2">
                                                  <img src={item.designImage} alt={item.designName} className="w-8 h-8 rounded border border-slate-100 object-contain bg-slate-50" />
                                                  <span className="font-bold">{item.designName}</span>
                                                </div>
                                              ) : (
                                                <span className="text-slate-400 font-normal">Blank / Plain</span>
                                              )}
                                            </td>
                                            <td className="py-3 px-4 text-slate-700 font-mono text-[11px]">X: {item.positionX || 50}% | Y: {item.positionY || 38}%</td>
                                            <td className="py-3 px-4 text-slate-700">{item.printWidth || 24}%</td>
                                            <td className="py-3 px-4 text-slate-700">{item.rotation || 0}°</td>
                                            <td className="py-3 px-4 text-right">
                                              {item.designImage && (
                                                <a
                                                  href={item.designImage}
                                                  target="_blank"
                                                  download={item.designName}
                                                  className="inline-flex items-center gap-1 text-[10px] font-black text-indigo-600 hover:text-indigo-800 hover:underline cursor-pointer"
                                                >
                                                  <Download className="w-3 h-3" />
                                                  Download Graphic
                                                </a>
                                              )}
                                            </td>
                                          </tr>
                                        )}

                                        {/* Render legacy custom text as separate row if we have customText but no placed text layers (to prevent duplicates) */}
                                        {item.customText && (!item.placedDesigns || !item.placedDesigns.some(d => d.type === "text")) && (
                                          <tr className="hover:bg-slate-50/50">
                                            <td className="py-3 px-4 font-black uppercase text-slate-700">{item.textSide || 'front'}</td>
                                            <td className="py-3 px-4">
                                              <span className="px-2 py-0.5 rounded text-[9px] font-black uppercase bg-amber-50 text-amber-600 border border-amber-200">
                                                Text
                                              </span>
                                            </td>
                                            <td className="py-3 px-4 text-slate-700">
                                              <div className="flex flex-col gap-0.5">
                                                <span className="font-extrabold text-sm" style={{ fontFamily: item.textFont, color: item.textColor }}>"{item.customText}"</span>
                                                <span className="text-[10px] text-slate-400">Font: {item.textFont} | Color: {item.textColor}</span>
                                              </div>
                                            </td>
                                            <td className="py-3 px-4 text-slate-700 font-mono text-[11px]">X: {item.textPosX || 50}% | Y: {item.textPosY || 48}%</td>
                                            <td className="py-3 px-4 text-slate-700">{item.textSize || 24}px</td>
                                            <td className="py-3 px-4 text-slate-700">0°</td>
                                            <td className="py-3 px-4 text-right"></td>
                                          </tr>
                                        )}
                                      </tbody>
                                    </table>
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
