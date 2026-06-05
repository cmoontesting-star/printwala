"use client";

import React, { useState, useEffect, useRef, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import Navbar from "../components/navbar";
import Footer from "../components/footer";
import Image from "next/image";
import { 
  ChevronLeft, 
  ShoppingBag, 
  Plus, 
  Minus, 
  Check, 
  RotateCw, 
  Trash2, 
  Type, 
  Upload, 
  Layers, 
  Sliders, 
  Sparkles, 
  Image as ImageIcon,
  Move,
  ArrowRight,
  Eye,
  Maximize2,
  MousePointerClick
} from "lucide-react";

// Sizing presets
const SIZES = ["S", "M", "L", "XL", "XXL"];

// Placement presets
const APPAREL_PRESETS = [
  { name: "Center Chest", posX: 50, posY: 38, printSize: 24 },
  { name: "Left Pocket", posX: 38, posY: 35, printSize: 15 },
  { name: "Right Chest", posX: 62, posY: 35, printSize: 15 },
  { name: "Lower Center", posX: 50, posY: 56, printSize: 28 }
];

const MUG_PRESETS = [
  { name: "Center Face", posX: 45, posY: 48, printSize: 20 },
  { name: "Left Side", posX: 28, posY: 48, printSize: 18 },
  { name: "Right Side", posX: 62, posY: 48, printSize: 18 }
];

const FONTS = [
  { name: "Modern Sans", value: "sans-serif" },
  { name: "Classic Serif", value: "Georgia, serif" },
  { name: "Tech Monospace", value: "monospace" },
  { name: "Cursive Vibe", value: "cursive" },
  { name: "Outfit Bold", value: "'Outfit', sans-serif" },
  { name: "Impact Impact", value: "Impact, Charcoal, sans-serif" }
];

const COLORS = [
  { name: "White", value: "#ffffff", border: "border-slate-350" },
  { name: "Black", value: "#000000", border: "border-slate-800" },
  { name: "Red", value: "#ef4444", border: "border-transparent" },
  { name: "Gold", value: "#f59e0b", border: "border-transparent" },
  { name: "Blue", value: "#3b82f6", border: "border-transparent" },
  { name: "Green", value: "#10b981", border: "border-transparent" },
  { name: "Purple", value: "#8b5cf6", border: "border-transparent" },
  { name: "Pink", value: "#ec4899", border: "border-transparent" }
];

function CustomizerContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const productId = searchParams.get("product") || "";

  const [products, setProducts] = useState([]);
  const [presetDesigns, setPresetDesigns] = useState([]);
  const [loading, setLoading] = useState(true);

  // Customization selection states
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [selectedSize, setSelectedSize] = useState("M");
  const [activeSide, setActiveSide] = useState("front");
  const [quantity, setQuantity] = useState(1);
  const [cartMessage, setCartMessage] = useState("");
  const [placedDesigns, setPlacedDesigns] = useState([]);
  const [selectedDesignIndex, setSelectedDesignIndex] = useState(null);

  const [isUploading, setIsUploading] = useState(false);
  const [activeTab, setActiveTab] = useState("garment"); // garment, add-graphic, add-text, layers

  const fileInputRef = useRef(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const resProd = await fetch("/api/products");
        const dataProd = await resProd.json();
        const prods = Array.isArray(dataProd) ? dataProd : [];
        setProducts(prods);

        // Resolve active product
        if (prods.length > 0) {
          const active = prods.find(p => (p._id || p.id) === productId) || prods[0];
          setSelectedProduct(active);
        }

        // Fetch design presets
        const resDes = await fetch("/api/designs");
        const dataDes = await resDes.json();
        if (Array.isArray(dataDes)) {
          setPresetDesigns(dataDes);
        }
      } catch (err) {
        console.error("Error loading customizer resources:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [productId]);

  if (loading) {
    return (
      <div className="flex-grow flex items-center justify-center bg-slate-950 min-h-[70vh]">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
          <span className="text-sm font-bold text-slate-400">Loading Custom Studio...</span>
        </div>
      </div>
    );
  }

  if (!selectedProduct) {
    return (
      <div className="flex-grow flex items-center justify-center p-6 bg-slate-950 min-h-[70vh]">
        <div className="max-w-md w-full bg-slate-900 border border-slate-800 p-8 rounded-3xl shadow-2xl text-center">
          <h1 className="text-xl font-black text-white">No Products Available</h1>
          <p className="text-sm text-slate-400 mt-2 mb-6">
            Please add some garments in the Admin panel before using the customization studio.
          </p>
          <Link href="/" className="inline-block px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl transition">
            Return Home
          </Link>
        </div>
      </div>
    );
  }

  const isMug = selectedProduct.category?.toLowerCase().includes("mug") ||
    selectedProduct.category?.toLowerCase().includes("cup");

  // Element actions
  const handleAddPresetDesign = (design) => {
    const isMugCategory = selectedProduct?.category?.toLowerCase().includes("mug") ||
      selectedProduct?.category?.toLowerCase().includes("cup");

    const newElement = {
      id: `placed_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      type: "image",
      _id: design._id || design.id,
      name: design.name,
      image: design.image,
      posX: isMugCategory ? 45 : 50,
      posY: isMugCategory ? 48 : 38,
      printSize: isMugCategory ? 20 : 24,
      rotation: 0,
      side: activeSide
    };

    setPlacedDesigns(prev => [...prev, newElement]);
    setSelectedDesignIndex(placedDesigns.length);
    setActiveTab("layers");
    setCartMessage(`Added graphic: ${design.name}`);
    setTimeout(() => setCartMessage(""), 2000);
  };

  const handleAddText = () => {
    const isMugCategory = selectedProduct?.category?.toLowerCase().includes("mug") ||
      selectedProduct?.category?.toLowerCase().includes("cup");

    const newElement = {
      id: `text_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      type: "text",
      name: "Custom Text Box",
      text: "CUSTOM TEXT",
      color: "#ffffff",
      font: "sans-serif",
      printSize: 28, // Font size in px
      posX: isMugCategory ? 45 : 50,
      posY: isMugCategory ? 48 : 45,
      rotation: 0,
      side: activeSide
    };

    setPlacedDesigns(prev => [...prev, newElement]);
    setSelectedDesignIndex(placedDesigns.length);
    setActiveTab("layers");
    setCartMessage("Added text layer!");
    setTimeout(() => setCartMessage(""), 2000);
  };

  const handleDeleteElement = (indexToDelete) => {
    setPlacedDesigns(prev => prev.filter((_, i) => i !== indexToDelete));
    if (selectedDesignIndex === indexToDelete) {
      setSelectedDesignIndex(null);
    } else if (selectedDesignIndex > indexToDelete) {
      setSelectedDesignIndex(selectedDesignIndex - 1);
    }
    setCartMessage("Layer deleted.");
    setTimeout(() => setCartMessage(""), 2000);
  };

  const updateSelectedElement = (key, value) => {
    if (selectedDesignIndex === null || !placedDesigns[selectedDesignIndex]) return;
    setPlacedDesigns(prev => {
      const updated = [...prev];
      updated[selectedDesignIndex] = {
        ...updated[selectedDesignIndex],
        [key]: value
      };
      return updated;
    });
  };

  const handleAddToCart = (buyNow = false) => {
    try {
      // Find the first text element for legacy compatibility
      const firstTextElement = placedDesigns.find(d => d.type === "text");

      const cartItem = {
        cartId: `custom_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
        productId: selectedProduct._id || selectedProduct.id,
        productName: selectedProduct.name,
        productImage: selectedProduct.image || "/assets/tshirt1.png",
        productBackImage: selectedProduct.backImage || "",
        category: selectedProduct.category,
        price: selectedProduct.price,
        numDesigns: placedDesigns.length > 0 ? placedDesigns.length : 1,
        size: selectedSize,
        quantity: Number(quantity),
        placedDesigns,
        
        // Legacy fields for database and page backwards compatibility
        designId: placedDesigns.length > 0 ? (placedDesigns[0]._id || "none") : "none",
        designName: placedDesigns.length > 0 ? placedDesigns.map(d => d.name).join(', ') : "Plain/Blank",
        designImage: placedDesigns.length > 0 ? (placedDesigns[0].image || "") : "",
        positionX: placedDesigns.length > 0 ? placedDesigns[0].posX : 50,
        positionY: placedDesigns.length > 0 ? placedDesigns[0].posY : 38,
        printWidth: placedDesigns.length > 0 ? placedDesigns[0].printSize : 24,
        rotation: placedDesigns.length > 0 ? placedDesigns[0].rotation : 0,

        customText: firstTextElement ? firstTextElement.text : "",
        textColor: firstTextElement ? firstTextElement.color : "#ffffff",
        textFont: firstTextElement ? firstTextElement.font : "sans-serif",
        textSize: firstTextElement ? firstTextElement.printSize : 24,
        textPosX: firstTextElement ? firstTextElement.posX : 50,
        textPosY: firstTextElement ? firstTextElement.posY : 48,
        textSide: firstTextElement ? firstTextElement.side : "front",
      };

      const existingCart = JSON.parse(localStorage.getItem("cart") || "[]");
      existingCart.push(cartItem);
      localStorage.setItem("cart", JSON.stringify(existingCart));

      window.dispatchEvent(new Event("cartUpdated"));

      if (buyNow) {
        router.push("/cart");
      } else {
        setCartMessage("Garment customized & added to cart!");
        setTimeout(() => setCartMessage(""), 3500);
      }
    } catch (err) {
      console.error("Cart save error:", err);
    }
  };

  const selectedElement = selectedDesignIndex !== null ? placedDesigns[selectedDesignIndex] : null;

  return (
    <main className="flex-grow w-full bg-slate-950 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Back Button */}
        <Link href="/products" className="inline-flex items-center gap-2 text-xs font-bold text-slate-400 hover:text-indigo-400 mb-8 transition">
          <ChevronLeft className="w-4 h-4" />
          Back to Catalog
        </Link>

        {/* Studio Layout */}
        <div className="grid lg:grid-cols-12 gap-8 items-start">
          
          {/* Left Column: Two Interactive Canvas Previews (Front & Back) */}
          <div className="lg:col-span-7 space-y-6">
            
            <div className="flex items-center justify-between">
              <div>
                <span className="text-[10px] font-black text-indigo-400 uppercase tracking-widest block mb-1">Interactive Studio</span>
                <h2 className="text-xl font-black text-white">Dual-Side Print Canvas</h2>
              </div>
              <span className="text-[10px] font-bold text-slate-400 bg-slate-900 border border-slate-800 px-3 py-1.5 rounded-full flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse"></span>
                Realtime Scaling Mode
              </span>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              
              {/* Front Preview Container */}
              <div 
                onClick={() => setActiveSide("front")}
                className={`relative bg-slate-900/50 backdrop-blur-sm border rounded-3xl p-6 transition-all duration-300 cursor-pointer ${
                  activeSide === "front" 
                    ? "border-indigo-500 shadow-[0_0_25px_rgba(79,70,229,0.15)] ring-1 ring-indigo-500" 
                    : "border-slate-800 hover:border-slate-700 opacity-80"
                }`}
              >
                <div className="flex items-center justify-between mb-4">
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider bg-slate-950 px-2.5 py-1 rounded-md">
                    FRONT VIEW
                  </span>
                  {activeSide === "front" && (
                    <span className="text-[9px] font-black text-indigo-400 uppercase tracking-wider flex items-center gap-1">
                      <span className="w-1.5 h-1.5 bg-indigo-500 rounded-full"></span> Active side
                    </span>
                  )}
                </div>

                {/* Front Canvas */}
                <div className="relative w-full aspect-square bg-slate-950 rounded-2xl overflow-hidden border border-slate-800/80 flex items-center justify-center cq-container">
                  <img
                    src={selectedProduct.image || "/assets/tshirt1.png"}
                    alt={`${selectedProduct.name} Front`}
                    className="w-full h-full object-cover pointer-events-none"
                  />

                      {placedDesigns.map((placed, index) => {
                        if (placed.side !== "front") return null;
                        const isSelected = index === selectedDesignIndex;
                        const isText = placed.type === "text";
                        return (
                          <div
                            key={placed.id}
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedDesignIndex(index);
                              setActiveSide("front");
                            }}
                            className={`absolute transition-all duration-75 cursor-move ${
                              isSelected ? "ring-2 ring-indigo-400 ring-dashed ring-offset-2 ring-offset-slate-950 scale-105" : "hover:scale-102"
                            }`}
                            style={{
                              left: `${placed.posX}%`,
                              top: `${placed.posY}%`,
                              width: isText ? "auto" : `${placed.printSize}%`,
                              maxWidth: isText ? "85%" : "none",
                              transform: `translate(-50%, -50%) rotate(${placed.rotation || 0}deg)`,
                              pointerEvents: "auto",
                              aspectRatio: isText ? "auto" : "1/1"
                            }}
                          >
                            {isText ? (
                              <div 
                                className="w-full text-center font-black break-words leading-tight select-none"
                                style={{
                                  color: placed.color,
                                  fontFamily: placed.font,
                                  fontSize: `calc(var(--container-width, 320px) * ${(placed.printSize || 28) / 512})`,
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
                            {isSelected && (
                              <div className="absolute -top-6 left-1/2 -translate-x-1/2 bg-indigo-500 text-white text-[8px] font-black uppercase px-1.5 py-0.5 rounded shadow whitespace-nowrap">
                                Selected
                              </div>
                            )}
                          </div>
                        );
                      })}
                </div>
              </div>

              {/* Back Preview Container */}
              <div 
                onClick={() => setActiveSide("back")}
                className={`relative bg-slate-900/50 backdrop-blur-sm border rounded-3xl p-6 transition-all duration-300 cursor-pointer ${
                  activeSide === "back" 
                    ? "border-indigo-500 shadow-[0_0_25px_rgba(79,70,229,0.15)] ring-1 ring-indigo-500" 
                    : "border-slate-800 hover:border-slate-700 opacity-80"
                }`}
              >
                <div className="flex items-center justify-between mb-4">
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider bg-slate-950 px-2.5 py-1 rounded-md">
                    BACK VIEW
                  </span>
                  {activeSide === "back" && (
                    <span className="text-[9px] font-black text-indigo-400 uppercase tracking-wider flex items-center gap-1">
                      <span className="w-1.5 h-1.5 bg-indigo-500 rounded-full"></span> Active side
                    </span>
                  )}
                </div>

                {/* Back Canvas */}
                <div className="relative w-full aspect-square bg-slate-950 rounded-2xl overflow-hidden border border-slate-800/80 flex items-center justify-center cq-container">
                  <img
                    src={selectedProduct.backImage || selectedProduct.image || "/assets/tshirt1.png"}
                    alt={`${selectedProduct.name} Back`}
                    className="w-full h-full object-cover pointer-events-none"
                    style={{ transform: !selectedProduct.backImage ? "scaleX(-1)" : "none" }}
                  />

                      {placedDesigns.map((placed, index) => {
                        if (placed.side !== "back") return null;
                        const isSelected = index === selectedDesignIndex;
                        const isText = placed.type === "text";
                        return (
                          <div
                            key={placed.id}
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedDesignIndex(index);
                              setActiveSide("back");
                            }}
                            className={`absolute transition-all duration-75 cursor-move ${
                              isSelected ? "ring-2 ring-indigo-400 ring-dashed ring-offset-2 ring-offset-slate-950 scale-105" : "hover:scale-102"
                            }`}
                            style={{
                              left: `${placed.posX}%`,
                              top: `${placed.posY}%`,
                              width: isText ? "auto" : `${placed.printSize}%`,
                              maxWidth: isText ? "85%" : "none",
                              transform: `translate(-50%, -50%) rotate(${placed.rotation || 0}deg)`,
                              pointerEvents: "auto",
                              aspectRatio: isText ? "auto" : "1/1"
                            }}
                          >
                            {isText ? (
                              <div 
                                className="w-full text-center font-black break-words leading-tight select-none"
                                style={{
                                  color: placed.color,
                                  fontFamily: placed.font,
                                  fontSize: `calc(var(--container-width, 320px) * ${(placed.printSize || 28) / 512})`,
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
                            {isSelected && (
                              <div className="absolute -top-6 left-1/2 -translate-x-1/2 bg-indigo-500 text-white text-[8px] font-black uppercase px-1.5 py-0.5 rounded shadow whitespace-nowrap">
                                Selected
                              </div>
                            )}
                          </div>
                        );
                      })}
                </div>
              </div>
            </div>

            {/* Quick Tips */}
            <div className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-4 flex gap-3 text-xs text-slate-400">
              <MousePointerClick className="w-5 h-5 text-indigo-400 shrink-0 mt-0.5" />
              <div>
                <strong className="text-slate-200">How to design:</strong> Click on either canvas side to select it. Click direct elements on the t-shirt to edit their options, slide them to exact positions, or delete them. Add new text layer or upload pictures using the sidebar panel.
              </div>
            </div>

          </div>

          {/* Right Column: Customization Sidebar Panel */}
          <div className="lg:col-span-5 space-y-6">
            
            {/* Product Summary */}
            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl">
              <div className="flex items-center justify-between mb-2">
                <span className="px-2.5 py-1 text-[9px] font-black bg-indigo-950 text-indigo-400 border border-indigo-900 rounded-full uppercase tracking-wider">
                  {selectedProduct.category}
                </span>
                <span className="text-xl font-black text-white">₹{selectedProduct.price}</span>
              </div>
              <h1 className="text-lg font-black text-white">{selectedProduct.name}</h1>
              <p className="text-xs text-slate-400 mt-1">{selectedProduct.description || "Premium garment optimized for full-spectrum customizable printing."}</p>
            </div>

            {/* Sidebar Tabs */}
            <div className="bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-xl">
              
              {/* Tab Navigation */}
              <div className="grid grid-cols-4 border-b border-slate-800 bg-slate-950">
                {[
                  { id: "garment", label: "Garment", icon: Sliders },
                  { id: "add-graphic", label: "Graphics", icon: ImageIcon },
                  { id: "add-text", label: "Add Text", icon: Type },
                  { id: "layers", label: "Layers", icon: Layers }
                ].map(t => {
                  const Icon = t.icon;
                  const isActive = activeTab === t.id;
                  return (
                    <button
                      key={t.id}
                      onClick={() => setActiveTab(t.id)}
                      className={`flex flex-col items-center justify-center py-4 border-b-2 transition text-center cursor-pointer ${
                        isActive 
                          ? "border-indigo-500 text-white bg-slate-900/55 font-bold" 
                          : "border-transparent text-slate-400 hover:text-slate-200"
                      }`}
                    >
                      <Icon className="w-4 h-4 mb-1" />
                      <span className="text-[9px] uppercase tracking-wider">{t.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Tab Content Panel */}
              <div className="p-6 min-h-[350px]">
                
                {/* 1. Garment Tab */}
                {activeTab === "garment" && (
                  <div className="space-y-6">
                    
                    {/* Size Selector */}
                    {!isMug && (
                      <div>
                        <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">
                          1. SELECT GARMENT SIZE
                        </label>
                        <div className="flex gap-2">
                          {SIZES.map((size) => (
                            <button
                              key={size}
                              type="button"
                              onClick={() => setSelectedSize(size)}
                              className={`w-11 h-11 rounded-xl text-xs font-black transition-all cursor-pointer ${
                                selectedSize === size
                                  ? "bg-indigo-650 text-white shadow-md shadow-indigo-600/10 border border-indigo-500"
                                  : "bg-slate-950 text-slate-400 hover:bg-slate-800 border border-slate-800"
                              }`}
                            >
                              {size}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Quantity Picker */}
                    <div className="border-t border-slate-850 pt-5 flex items-center justify-between">
                      <div>
                        <span className="block text-[10px] font-black text-slate-400 uppercase tracking-widest">
                          2. CHOOSE QUANTITY
                        </span>
                        <span className="text-[10px] text-slate-500 font-bold mt-1 block">Manual layout prep starts instantly</span>
                      </div>
                      <div className="flex items-center gap-3 bg-slate-950 border border-slate-800 rounded-xl px-2.5 py-1.5">
                        <button
                          type="button"
                          onClick={() => setQuantity(Math.max(1, quantity - 1))}
                          className="p-1 hover:bg-slate-850 rounded-lg text-slate-400 transition cursor-pointer"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="text-xs font-black text-white w-6 text-center">{quantity}</span>
                        <button
                          type="button"
                          onClick={() => setQuantity(quantity + 1)}
                          className="p-1 hover:bg-slate-850 rounded-lg text-slate-400 transition cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    {/* Category Products Quick switcher */}
                    <div className="border-t border-slate-850 pt-5">
                      <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">
                        Alternative Garments
                      </label>
                      <div className="grid grid-cols-3 gap-2">
                        {products.filter(p => p._id !== selectedProduct._id).slice(0, 3).map(p => (
                          <button
                            key={p._id}
                            onClick={() => {
                              setSelectedProduct(p);
                              router.push(`/custom?product=${p._id}`);
                            }}
                            className="bg-slate-950 hover:bg-slate-800 border border-slate-850 p-2 rounded-xl text-left transition"
                          >
                            <div className="aspect-square relative rounded-lg overflow-hidden bg-slate-900 mb-1.5">
                              <img src={p.image} alt={p.name} className="w-full h-full object-cover" />
                            </div>
                            <span className="text-[9px] font-extrabold text-slate-200 block truncate">{p.name}</span>
                            <span className="text-[8px] font-semibold text-slate-400">₹{p.price}</span>
                          </button>
                        ))}
                      </div>
                    </div>

                  </div>
                )}

                {/* 2. Add Graphics Tab */}
                {activeTab === "add-graphic" && (
                  <div className="space-y-6">
                    
                    {/* Custom Upload Button */}
                    <div className="relative">
                      <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">
                        UPLOAD CUSTOM DESIGNS
                      </label>
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="w-full border-2 border-dashed border-slate-800 hover:border-indigo-500 bg-slate-950 p-6 rounded-2xl flex flex-col items-center justify-center gap-2 cursor-pointer transition"
                      >
                        {isUploading ? (
                          <div className="w-6 h-6 border-[2.5px] border-slate-500 border-t-indigo-500 rounded-full animate-spin" />
                        ) : (
                          <Upload className="w-6 h-6 text-slate-400" />
                        )}
                        <span className="text-xs font-black text-slate-200 uppercase tracking-wide">
                          {isUploading ? "Uploading Design..." : "Choose Image Files"}
                        </span>
                        <span className="text-[9px] text-slate-500 font-semibold">Supports high-res PNG, JPG (Transparent preferred)</span>
                      </button>
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        multiple
                        className="hidden"
                        onChange={async (e) => {
                          const files = Array.from(e.target.files || []);
                          if (!files.length) return;

                          try {
                            setIsUploading(true);
                            setCartMessage("Uploading custom design...");
                            const uploaded = [];

                            for (const file of files) {
                              const formData = new FormData();
                              formData.append("file", file);

                              const res = await fetch("/api/upload", {
                                method: "POST",
                                body: formData,
                              });

                              const data = await res.json();
                              if (res.ok && data.url) {
                                uploaded.push({
                                  _id: `user_${Date.now()}_${Math.random()}`,
                                  name: file.name.substring(0, 15),
                                  image: data.url,
                                });
                              }
                            }

                            setPlacedDesigns(prev => {
                              const updated = [...prev];
                              const isMugCategory = selectedProduct?.category?.toLowerCase().includes("mug") ||
                                selectedProduct?.category?.toLowerCase().includes("cup");

                              uploaded.forEach((img, i) => {
                                const offset = i * 4;
                                updated.push({
                                  id: `placed_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
                                  type: "image",
                                  _id: img._id || img.id,
                                  name: img.name,
                                  image: img.image,
                                  posX: (isMugCategory ? 45 : 50) + offset,
                                  posY: (isMugCategory ? 48 : 38) + offset,
                                  printSize: isMugCategory ? 20 : 24,
                                  rotation: 0,
                                  side: activeSide
                                });
                              });

                              setSelectedDesignIndex(updated.length - 1);
                              return updated;
                            });

                            setActiveTab("layers");
                            setCartMessage("Design uploaded successfully!");
                            setTimeout(() => setCartMessage(""), 3000);
                          } catch (err) {
                            console.error(err);
                          } finally {
                            setIsUploading(false);
                            if (fileInputRef.current) fileInputRef.current.value = "";
                          }
                        }}
                      />
                    </div>

                    {/* Seeded Preset Graphics Picker */}
                    <div className="border-t border-slate-850 pt-5">
                      <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">
                        CHOOSE PRE-LOADED CLIPART
                      </label>
                      <div className="grid grid-cols-4 gap-2">
                        {presetDesigns.map(preset => (
                          <button
                            key={preset._id}
                            onClick={() => handleAddPresetDesign(preset)}
                            className="bg-slate-950 hover:bg-slate-850 border border-slate-850 hover:border-indigo-500 rounded-xl p-2.5 transition flex items-center justify-center aspect-square"
                          >
                            <img src={preset.image} alt={preset.name} className="max-h-full max-w-full object-contain" />
                          </button>
                        ))}
                      </div>
                    </div>

                  </div>
                )}

                {/* 3. Add Custom Text Tab */}
                {activeTab === "add-text" && (
                  <div className="space-y-4">
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">
                      CREATE TEXT LAYER
                    </label>
                    <p className="text-[11px] text-slate-500 font-semibold mb-4 leading-relaxed">
                      You can add multiple text lines on both the front and back of the garment. You will be able to customize individual colors, sizes, fonts, and positions.
                    </p>

                    <button
                      type="button"
                      onClick={handleAddText}
                      className="w-full py-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl font-black text-xs tracking-wider uppercase transition shadow-md flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <Plus className="w-4 h-4" /> Add Text Layer
                    </button>
                  </div>
                )}

                {/* 4. Placed Layers Manager & Active Element Editor */}
                {activeTab === "layers" && (
                  <div className="space-y-6">
                    
                    {/* Layer Selector */}
                    <div>
                      <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">
                        DESIGN LAYERS ({placedDesigns.length})
                      </label>
                      
                      {placedDesigns.length === 0 ? (
                        <div className="bg-slate-950 border border-slate-850 p-6 rounded-2xl text-center text-xs text-slate-500">
                          No design layers added yet. Add text or graphics to start.
                        </div>
                      ) : (
                        <div className="flex flex-wrap gap-2.5">
                          {placedDesigns.map((layer, index) => {
                            const isSelected = index === selectedDesignIndex;
                            return (
                              <div
                                key={layer.id}
                                onClick={() => {
                                  setSelectedDesignIndex(index);
                                  setActiveSide(layer.side);
                                }}
                                className={`relative flex items-center justify-between p-2.5 rounded-xl border transition-all cursor-pointer ${
                                  isSelected 
                                    ? "bg-indigo-950/40 border-indigo-500 text-white shadow shadow-indigo-600/10" 
                                    : "bg-slate-950 border-slate-850 text-slate-450 hover:bg-slate-900"
                                }`}
                              >
                                <div className="flex items-center gap-2 max-w-[130px]">
                                  {layer.type === "text" ? (
                                    <Type className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                                  ) : (
                                    <img src={layer.image} alt={layer.name} className="w-5 h-5 object-contain shrink-0 rounded bg-slate-900 p-0.5" />
                                  )}
                                  <span className="text-[10px] font-black truncate uppercase block">{layer.name}</span>
                                </div>

                                <div className="flex items-center gap-1.5 ml-2">
                                  <span className="text-[8px] font-black px-1.5 py-0.5 bg-slate-900 border border-slate-800 text-slate-400 rounded">
                                    {layer.side}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleDeleteElement(index);
                                    }}
                                    className="p-1 hover:bg-rose-950/40 text-slate-500 hover:text-rose-450 rounded transition"
                                  >
                                    <Trash2 className="w-3 h-3" />
                                  </button>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>

                    {/* Active Layer Editor */}
                    {selectedElement && (
                      <div className="border-t border-slate-850 pt-5 space-y-4 animate-in fade-in slide-in-from-top-1">
                        
                        <div className="flex items-center justify-between mb-2">
                          <label className="block text-[10px] font-black text-indigo-400 uppercase tracking-widest">
                            EDITING SELECTED LAYER
                          </label>
                          <span className="text-[9px] font-black text-slate-500 uppercase tracking-wider">
                            Type: {selectedElement.type}
                          </span>
                        </div>

                        {/* Side Switcher */}
                        <div>
                          <span className="block text-[9px] font-black text-slate-500 uppercase mb-2">Garment Side Placement</span>
                          <div className="flex bg-slate-950 rounded-xl p-1 border border-slate-850 max-w-[180px]">
                            <button
                              type="button"
                              onClick={() => {
                                updateSelectedElement("side", "front");
                                setActiveSide("front");
                              }}
                              className={`flex-1 py-1.5 rounded-lg text-[9px] font-black uppercase transition-all ${
                                selectedElement.side === "front" 
                                  ? "bg-indigo-600 text-white shadow-sm" 
                                  : "text-slate-450 hover:text-white"
                              }`}
                            >
                              Front
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                updateSelectedElement("side", "back");
                                setActiveSide("back");
                              }}
                              className={`flex-1 py-1.5 rounded-lg text-[9px] font-black uppercase transition-all ${
                                selectedElement.side === "back" 
                                  ? "bg-indigo-600 text-white shadow-sm" 
                                  : "text-slate-450 hover:text-white"
                              }`}
                            >
                              Back
                            </button>
                          </div>
                        </div>

                        {/* Text Controls */}
                        {selectedElement.type === "text" && (
                          <div className="space-y-4 bg-slate-950 border border-slate-850 rounded-2xl p-4">
                            
                            {/* Text Input */}
                            <div>
                              <span className="block text-[9px] font-black text-slate-400 uppercase tracking-wider mb-2">
                                Text to Print
                              </span>
                              <input
                                type="text"
                                className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-xl text-xs font-semibold text-slate-200 focus:outline-none focus:border-indigo-500 placeholder-slate-650"
                                value={selectedElement.text}
                                onChange={(e) => {
                                  updateSelectedElement("text", e.target.value);
                                  updateSelectedElement("name", e.target.value.substring(0, 15) || "Text Layer");
                                }}
                              />
                            </div>

                            {/* Font Select */}
                            <div>
                              <span className="block text-[9px] font-black text-slate-400 uppercase tracking-wider mb-2">
                                Font style
                              </span>
                              <select
                                className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-xl text-xs font-semibold text-slate-200 focus:outline-none focus:border-indigo-500 cursor-pointer"
                                value={selectedElement.font}
                                onChange={(e) => updateSelectedElement("font", e.target.value)}
                              >
                                {FONTS.map(f => (
                                  <option key={f.value} value={f.value}>{f.name}</option>
                                ))}
                              </select>
                            </div>

                            {/* Color Selector */}
                            <div>
                              <span className="block text-[9px] font-black text-slate-400 uppercase tracking-wider mb-2">
                                Text Color
                              </span>
                              <div className="flex flex-wrap gap-2.5">
                                {COLORS.map((c) => (
                                  <button
                                    key={c.value}
                                    type="button"
                                    onClick={() => updateSelectedElement("color", c.value)}
                                    className={`w-6 h-6 rounded-full border transition-all cursor-pointer ${c.border} ${
                                      selectedElement.color === c.value 
                                        ? "ring-2 ring-indigo-500 scale-110 shadow-md" 
                                        : "hover:scale-105"
                                    }`}
                                    style={{ backgroundColor: c.value }}
                                    title={c.name}
                                  />
                                ))}
                                {/* Custom hex input */}
                                <input
                                  type="color"
                                  className="w-6 h-6 rounded-full cursor-pointer bg-transparent border-0"
                                  value={selectedElement.color}
                                  onChange={(e) => updateSelectedElement("color", e.target.value)}
                                />
                              </div>
                            </div>

                          </div>
                        )}

                        {/* Positioning Sliders */}
                        <div className="space-y-4 bg-slate-950 border border-slate-850 rounded-2xl p-4">
                          
                          {/* Size / Scale Slider */}
                          <div>
                            <div className="flex justify-between items-center text-[9px] font-bold text-slate-400 mb-1">
                              <span className="uppercase">
                                {selectedElement.type === "text" ? "FONT SIZE" : "GRAPHIC SIZE"}
                              </span>
                              <span className="text-white font-extrabold">{selectedElement.printSize}%</span>
                            </div>
                            <input
                              type="range"
                              min="8"
                              max="48"
                              className="w-full h-1 bg-slate-850 rounded-lg appearance-none cursor-pointer accent-indigo-500"
                              value={selectedElement.printSize}
                              onChange={(e) => updateSelectedElement("printSize", Number(e.target.value))}
                            />
                          </div>

                          {/* Position X Slider */}
                          <div>
                            <div className="flex justify-between items-center text-[9px] font-bold text-slate-400 mb-1">
                              <span>HORIZONTAL POSITION (X)</span>
                              <span className="text-white font-extrabold">{selectedElement.posX}%</span>
                            </div>
                            <input
                              type="range"
                              min="15"
                              max="85"
                              className="w-full h-1 bg-slate-850 rounded-lg appearance-none cursor-pointer accent-indigo-500"
                              value={selectedElement.posX}
                              onChange={(e) => updateSelectedElement("posX", Number(e.target.value))}
                            />
                          </div>

                          {/* Position Y Slider */}
                          <div>
                            <div className="flex justify-between items-center text-[9px] font-bold text-slate-400 mb-1">
                              <span>VERTICAL POSITION (Y)</span>
                              <span className="text-white font-extrabold">{selectedElement.posY}%</span>
                            </div>
                            <input
                              type="range"
                              min="15"
                              max="85"
                              className="w-full h-1 bg-slate-850 rounded-lg appearance-none cursor-pointer accent-indigo-500"
                              value={selectedElement.posY}
                              onChange={(e) => updateSelectedElement("posY", Number(e.target.value))}
                            />
                          </div>

                          {/* Rotation Slider */}
                          <div>
                            <div className="flex justify-between items-center text-[9px] font-bold text-slate-400 mb-1">
                              <span>ANGLE ROTATION</span>
                              <span className="text-white font-extrabold">{selectedElement.rotation}°</span>
                            </div>
                            <input
                              type="range"
                              min="0"
                              max="360"
                              className="w-full h-1 bg-slate-850 rounded-lg appearance-none cursor-pointer accent-indigo-500"
                              value={selectedElement.rotation}
                              onChange={(e) => updateSelectedElement("rotation", Number(e.target.value))}
                            />
                          </div>

                        </div>

                        {/* Presets for Clothes Placement (If Image) */}
                        {selectedElement.type === "image" && !isMug && (
                          <div>
                            <span className="block text-[9px] font-black text-slate-500 uppercase mb-2">Apparel Presets</span>
                            <div className="flex flex-wrap gap-1.5">
                              {APPAREL_PRESETS.map((preset) => (
                                <button
                                  key={preset.name}
                                  type="button"
                                  onClick={() => {
                                    updateSelectedElement("posX", preset.posX);
                                    updateSelectedElement("posY", preset.posY);
                                    updateSelectedElement("printSize", preset.printSize);
                                  }}
                                  className="px-2.5 py-1.5 bg-slate-950 hover:bg-slate-850 border border-slate-800 text-slate-350 rounded-lg text-[9px] font-extrabold uppercase transition cursor-pointer"
                                >
                                  {preset.name}
                                </button>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Delete Layer button */}
                        <button
                          type="button"
                          onClick={() => handleDeleteElement(selectedDesignIndex)}
                          className="w-full py-2.5 bg-rose-950/40 border border-rose-900/60 hover:bg-rose-900 text-rose-200 rounded-xl text-xs font-black uppercase tracking-wider transition flex items-center justify-center gap-1.5 cursor-pointer mt-4"
                        >
                          <Trash2 className="w-3.5 h-3.5" /> Remove Selected Layer
                        </button>

                      </div>
                    )}

                  </div>
                )}

              </div>
            </div>

            {/* Cart Toast Feedback */}
            {cartMessage && (
              <div className="bg-emerald-950/80 text-emerald-250 text-xs font-bold px-4 py-3 rounded-2xl border border-emerald-900/60 animate-fade-in flex items-center gap-2">
                <Check className="w-4 h-4 text-emerald-400 stroke-[3]" />
                {cartMessage}
              </div>
            )}

            {/* Form actions */}
            <div className="grid grid-cols-2 gap-4">
              <button
                type="button"
                onClick={() => handleAddToCart(false)}
                className="py-4 bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-800 rounded-2xl font-black text-xs tracking-wider uppercase transition shadow-sm flex items-center justify-center gap-2 cursor-pointer"
              >
                <ShoppingBag className="w-4 h-4 text-slate-400" />
                Add to Cart
              </button>
              <button
                type="button"
                onClick={() => handleAddToCart(true)}
                className="py-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl font-black text-xs tracking-wider uppercase transition shadow-lg shadow-indigo-600/10 flex items-center justify-center gap-2 cursor-pointer"
              >
                Buy Now
                <ArrowRight className="w-4 h-4 text-white" />
              </button>
            </div>

          </div>

        </div>
      </div>
    </main>
  );
}

export default function CustomPage() {
  return (
    <div className="bg-slate-950 min-h-screen flex flex-col font-sans text-slate-100">
      <Navbar />
      <Suspense fallback={
        <div className="flex-grow flex items-center justify-center bg-slate-950 min-h-[70vh]">
          <div className="flex flex-col items-center gap-2">
            <div className="w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
            <span className="text-xs font-semibold text-slate-400">Loading Custom Studio...</span>
          </div>
        </div>
      }>
        <CustomizerContent />
      </Suspense>
      <Footer />
    </div>
  );
}
