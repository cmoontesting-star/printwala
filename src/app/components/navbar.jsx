"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ShoppingCart, LogOut, Shield, ChevronDown } from "lucide-react";

export default function Navbar() {
    const router = useRouter();
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [showDropdown, setShowDropdown] = useState(false);
    const dropdownRef = useRef(null);
    const [cartCount, setCartCount] = useState(0);

    const updateCartCount = () => {
        try {
            const items = JSON.parse(localStorage.getItem("cart") || "[]");
            const count = items.reduce((acc, item) => acc + (item.quantity || 0), 0);
            setCartCount(count);
        } catch (e) {
            console.error("Cart count read error:", e);
        }
    };

    useEffect(() => {
        updateCartCount();
        window.addEventListener("cartUpdated", updateCartCount);
        return () => window.removeEventListener("cartUpdated", updateCartCount);
    }, []);

    // Fetch auth status on mount
    useEffect(() => {
        const fetchAuth = async () => {
            try {
                const res = await fetch("/api/auth/me");
                const data = await res.json();
                if (data.user) {
                    setUser(data.user);
                }
            } catch (err) {
                console.error("Navbar auth check error:", err);
            } finally {
                setLoading(false);
            }
        };
        fetchAuth();
    }, []);

    // Close dropdown on click outside
    useEffect(() => {
        const handleClickOutside = (e) => {
            if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
                setShowDropdown(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const handleLogout = async () => {
        try {
            const res = await fetch("/api/auth/logout", { method: "POST" });
            if (res.ok) {
                setUser(null);
                setShowDropdown(false);
                router.push("/");
                router.refresh();
            }
        } catch (err) {
            console.error("Logout error:", err);
        }
    };


    return (
        <nav className="bg-white shadow-md sticky top-0 z-50">
            <div className="max-w-7xl mx-auto px-4 lg:px-8">
                <div className="flex justify-between items-center h-16">

                    {/* Logo */}
                    <Link href="/" className="text-2xl font-bold text-black">
                        PrintWala
                    </Link>

                    {/* Desktop Menu */}
                    <div className="hidden md:flex items-center gap-8">
                        <Link
                            href="/"
                            className="hover:text-blue-600 transition"
                        >
                            Home
                        </Link>

                        <Link
                            href="/products"
                            className="hover:text-blue-600 transition"
                        >
                            Products
                        </Link>

                        {/* <Link
                            href="/orders"
                            className="hover:text-blue-600 transition"
                        >
                            Orders
                        </Link> */}

                        <Link
                            href="/about"
                            className="hover:text-blue-600 transition"
                        >
                            About
                        </Link>

                        <Link
                            href="/contact"
                            className="hover:text-blue-600 transition"
                        >
                            Contact
                        </Link>

                        <Link
                            href="/cart"
                            className="hover:text-indigo-650 text-slate-700 transition relative p-1.5 hover:bg-slate-50 rounded-xl flex items-center justify-center shrink-0"
                            title="Shopping Cart"
                        >
                            <ShoppingCart className="w-5 h-5" />
                            {cartCount > 0 && (
                                <span className="absolute -top-1.5 -right-1.5 bg-indigo-600 text-white text-[9px] font-black rounded-full w-4.5 h-4.5 flex items-center justify-center border border-white animate-in scale-in duration-200">
                                    {cartCount}
                                </span>
                            )}
                        </Link>

                        {loading ? (
                            <div className="w-8 h-8 rounded-full bg-slate-100 animate-pulse" />
                        ) : user ? (
                            <div className="relative" ref={dropdownRef}>
                                <button
                                    onClick={() => setShowDropdown(!showDropdown)}
                                    className="flex items-center gap-1.5 hover:bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-100 transition duration-200 cursor-pointer"
                                >
                                    <div className="w-7 h-7 rounded-full bg-indigo-600 text-white flex items-center justify-center font-extrabold text-xs shadow-inner">
                                        {user.name.charAt(0).toUpperCase()}
                                    </div>
                                    <span className="text-xs font-bold text-slate-700 max-w-[80px] truncate hidden lg:inline">
                                        {user.name.split(" ")[0]}
                                    </span>
                                    <ChevronDown className={`w-3.5 h-3.5 text-slate-400 transition-transform duration-200 ${showDropdown ? "rotate-185" : ""}`} />
                                </button>

                                {showDropdown && (
                                    <div className="absolute right-0 mt-2.5 w-52 bg-white border border-slate-100 shadow-2xl rounded-2xl p-2 z-50 animate-in fade-in slide-in-from-top-2 duration-200">
                                        <div className="px-3 py-2 border-b border-slate-50 mb-1">
                                            <p className="text-xs font-bold text-slate-800 truncate">{user.name}</p>
                                            <p className="text-[10px] text-slate-400 font-semibold truncate mt-0.5">{user.email}</p>
                                        </div>



                                        <button
                                            onClick={handleLogout}
                                            className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-bold text-rose-600 hover:bg-rose-50 transition duration-155 text-left cursor-pointer"
                                        >
                                            <LogOut className="w-3.5 h-3.5" />
                                            Sign Out
                                        </button>
                                    </div>
                                )}
                            </div>
                        ) : (
                            <Link
                                href="/login"
                                className="bg-black text-white px-4 py-2 rounded-lg hover:bg-gray-800 transition"
                            >
                                Login
                            </Link>
                        )}
                    </div>
                </div>
            </div>
        </nav>
    );
}