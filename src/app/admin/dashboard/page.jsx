"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Sidebar from "@/app/components/sidebar";

export default function Dashboard() {
    const router = useRouter();
    const [mounted, setMounted] = useState(false);
    const [authorized, setAuthorized] = useState(false);
    const [productsCount, setProductsCount] = useState(0);
    const [designsCount, setDesignsCount] = useState(0);
    const [loadingStats, setLoadingStats] = useState(true);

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
        }
    }, [mounted, router]);

    useEffect(() => {
        if (!authorized) return;
        
        const fetchStats = async () => {
            try {
                const [resProd, resDes] = await Promise.all([
                    fetch("/api/products"),
                    fetch("/api/designs")
                ]);
                const prodData = await resProd.json();
                const desData = await resDes.json();
                setProductsCount(Array.isArray(prodData) ? prodData.length : 0);
                setDesignsCount(Array.isArray(desData) ? desData.length : 0);
            } catch (err) {
                console.error("Failed to load dashboard stats:", err);
            } finally {
                setLoadingStats(false);
            }
        };

        fetchStats();
    }, [authorized]);

    if (!authorized) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-100 font-sans">
                <div className="flex flex-col items-center gap-2">
                    <div className="w-8 h-8 border-4 border-black border-t-transparent rounded-full animate-spin"></div>
                    <span className="text-xs font-semibold text-gray-500">Checking authorization...</span>
                </div>
            </div>
        );
    }

    return (
        <div className="flex">

            <Sidebar />

            <div className="flex-1 p-8 bg-gray-100 min-h-screen">

                <h1 className="text-3xl font-bold mb-8">
                    Dashboard
                </h1>

                <div className="grid md:grid-cols-3 gap-6">

                    <div className="bg-white p-6 rounded-xl shadow">
                        <h2 className="text-lg font-semibold">
                            Total Products
                        </h2>
                        <p className="text-3xl mt-2 font-bold text-slate-800">
                            {loadingStats ? (
                                <span className="inline-block w-12 h-8 bg-slate-200 animate-pulse rounded-lg" />
                            ) : (
                                productsCount
                            )}
                        </p>
                    </div>

                    <div className="bg-white p-6 rounded-xl shadow">
                        <h2 className="text-lg font-semibold">
                            Total Designs
                        </h2>
                        <p className="text-3xl mt-2 font-bold text-slate-800">
                            {loadingStats ? (
                                <span className="inline-block w-12 h-8 bg-slate-200 animate-pulse rounded-lg" />
                            ) : (
                                designsCount
                            )}
                        </p>
                    </div>

                    <div className="bg-white p-6 rounded-xl shadow">
                        <h2 className="text-lg font-semibold">
                            Total Orders
                        </h2>
                        <p className="text-3xl mt-2">120</p>
                    </div>

                </div>

            </div>

        </div>
    );
}