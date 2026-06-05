"use client";

import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Package,
  Palette,
  ClipboardList,
  LogOut,
  ArrowLeft,
  ChevronRight,
  Users
} from "lucide-react";

export default function AdminSidebar() {
  const router = useRouter();
  const pathname = usePathname();

  const logout = () => {
    localStorage.removeItem("admin");
    router.push("/admin"); // Corrected redirect route to /admin
  };

  const menuItems = [
    { name: "Dashboard", href: "/admin/dashboard", icon: LayoutDashboard },
    { name: "Products", href: "/admin/products", icon: Package },
    { name: "Categories", href: "/admin/categories", icon: Palette },
    { name: "Orders", href: "/admin/orders", icon: ClipboardList },
    { name: "Users", href: "/admin/users", icon: Users }
  ];

  return (
    <div className="w-72 bg-slate-950 text-slate-100 min-h-screen p-6 flex flex-col justify-between border-r border-slate-900/60 shadow-xl font-sans shrink-0">
      <div className="space-y-8">
        {/* Header / Branding */}
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="w-3 h-3 rounded-full bg-indigo-500 animate-pulse" />
            <h1 className="text-lg font-black tracking-wider uppercase text-white">
              PrintWala Panel
            </h1>
          </div>
          <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest block">
            Management Control
          </span>
        </div>

        {/* Navigation Links */}
        <nav className="space-y-1.5">
          <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block px-3 mb-3">
            Main Menu
          </span>
          <ul className="space-y-1">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href;
              return (
                <li key={item.name}>
                  <Link
                    href={item.href}
                    className={`flex items-center justify-between px-3 py-3 rounded-xl text-xs font-bold transition-all duration-200 group ${
                      isActive
                        ? "bg-indigo-650 text-white shadow-md shadow-indigo-950/20"
                        : "text-slate-400 hover:text-white hover:bg-slate-900/50"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <Icon className={`w-4 h-4 transition-colors ${isActive ? "text-white" : "text-slate-500 group-hover:text-slate-350"}`} />
                      <span>{item.name}</span>
                    </div>
                    <ChevronRight className={`w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition-opacity ${isActive ? "opacity-100 text-white" : "text-slate-500"}`} />
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>

      {/* Footer Controls */}
      <div className="space-y-4 pt-6 border-t border-slate-900">

        <button
          onClick={logout}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold text-rose-400 hover:bg-rose-950/30 hover:text-rose-300 transition-all duration-200 cursor-pointer text-left"
        >
          <LogOut className="w-4 h-4 text-rose-500" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );
}