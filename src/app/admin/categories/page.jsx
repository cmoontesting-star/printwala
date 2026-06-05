"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Sidebar from "@/app/components/sidebar";
import { Trash2, Plus, Sparkles, FolderHeart, Edit3, X } from "lucide-react";


export default function CategoriesAdmin() {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [authorized, setAuthorized] = useState(false);

  // Data states
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  // Form states
  const [name, setName] = useState("");
  const [svgIcon, setSvgIcon] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [editId, setEditId] = useState(null);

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
      fetchCategories();
    }
  }, [mounted, router]);

  const fetchCategories = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/categories");
      const data = await res.json();
      setCategories(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Error fetching categories:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddCategory = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;

    try {
      setSubmitting(true);
      const url = "/api/categories";
      const method = editId ? "PUT" : "POST";
      const payload = editId
        ? { id: editId, name: name.trim(), colorClass: "bg-indigo-50 text-indigo-600 group-hover:bg-indigo-600 group-hover:text-white", borderClass: "hover:border-indigo-500 hover:shadow-indigo-50/50", svgIcon: svgIcon.trim() }
        : {
            name: name.trim(),
            colorClass: "bg-indigo-50 text-indigo-600 group-hover:bg-indigo-600 group-hover:text-white",
            borderClass: "hover:border-indigo-500 hover:shadow-indigo-50/50",
            svgIcon: svgIcon.trim()
          };

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      const data = await res.json();
      if (res.ok) {
        setName("");
        setSvgIcon("");
        setEditId(null);
        fetchCategories();
      } else {
        alert(data.error || `Failed to ${editId ? "update" : "create"} category`);
      }
    } catch (error) {
      console.error("Error saving category:", error);
      alert("Error saving category");
    } finally {
      setSubmitting(false);
    }
  };

  const startEdit = (cat) => {
    setName(cat.name);
    setSvgIcon(cat.svgIcon || "");
    setEditId(cat._id || cat.id);
  };

  const cancelEdit = () => {
    setName("");
    setSvgIcon("");
    setEditId(null);
  };

  const handleDeleteCategory = async (id) => {
    if (!confirm("Are you sure you want to delete this category?")) return;

    try {
      const res = await fetch(`/api/categories?id=${id}`, {
        method: "DELETE"
      });

      if (res.ok) {
        fetchCategories();
      } else {
        const data = await res.json();
        alert(data.error || "Failed to delete category");
      }
    } catch (error) {
      console.error("Error deleting category:", error);
      alert("Error deleting category");
    }
  };

  if (!authorized) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 font-sans">
        <div className="flex flex-col items-center gap-2">
          <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
          <span className="text-xs font-semibold text-slate-500">Checking authorization...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="flex bg-slate-50 min-h-screen font-sans">
      <Sidebar />

      <main className="flex-grow p-8 max-w-7xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-10">
          <div>
            <h1 className="text-3xl font-black text-slate-900 tracking-tight flex items-center gap-2.5">
              <FolderHeart className="w-8 h-8 text-indigo-600" />
              Category Management
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              Add, remove, and style categories dynamically for storefront navigation.
            </p>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-8 items-start">
          {/* Add Category Form */}
          <div className="bg-white border border-slate-150 rounded-3xl p-6 shadow-xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/5 rounded-full blur-2xl pointer-events-none" />
            
            <h2 className="text-lg font-extrabold text-slate-800 mb-6 flex items-center gap-2">
              <Sparkles className="w-4.5 h-4.5 text-indigo-600" />
              {editId ? "Edit Category" : "Create Category"}
            </h2>

            <form onSubmit={handleAddCategory} className="space-y-6">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                  Category Name
                </label>
                <input
                  type="text"
                  placeholder="e.g. Drinkware, Sweatshirts"
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-semibold text-slate-800 placeholder-slate-400"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>


              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                  SVG Showcase Icon (XML String or Select SVG File)
                </label>
                <div className="flex gap-3 mb-2">
                  <textarea
                    rows={4}
                    placeholder="e.g. <svg viewBox='0 0 24 24'>...</svg>"
                    className="flex-grow px-4 py-3 rounded-xl border border-slate-200 text-xs font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all text-slate-700 placeholder-slate-400"
                    value={svgIcon}
                    onChange={(e) => setSvgIcon(e.target.value)}
                  />
                  {svgIcon && (
                    <div className="w-20 h-20 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-center shrink-0 overflow-hidden p-2 text-slate-800">
                      <div 
                        className="w-full h-full flex items-center justify-center [&_svg]:w-full [&_svg]:h-full [&_svg]:object-contain" 
                        dangerouslySetInnerHTML={{ __html: svgIcon }} 
                      />
                    </div>
                  )}
                </div>
                <div className="flex items-center justify-between">
                  <label className="cursor-pointer inline-flex items-center justify-center gap-1.5 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-[10px] font-black uppercase tracking-wider transition border border-slate-200">
                    <span>Upload SVG File</span>
                    <input 
                      type="file" 
                      accept=".svg" 
                      className="hidden" 
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          const reader = new FileReader();
                          reader.onload = (evt) => {
                            setSvgIcon(evt.target?.result || "");
                          };
                          reader.readAsText(file);
                        }
                      }}
                    />
                  </label>
                  {svgIcon && (
                    <button 
                      type="button" 
                      onClick={() => setSvgIcon("")} 
                      className="text-[10px] text-rose-500 hover:underline font-extrabold uppercase tracking-wider"
                    >
                      Clear SVG
                    </button>
                  )}
                </div>
              </div>

              <div className="flex gap-3">
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 flex items-center justify-center gap-2 py-3 bg-slate-900 hover:bg-indigo-600 text-white rounded-2xl font-bold text-xs tracking-wider uppercase transition-all duration-300 shadow-md hover:shadow-indigo-500/20 disabled:bg-slate-300 disabled:shadow-none"
                >
                  <Plus className="w-4 h-4" />
                  {submitting ? "Saving..." : editId ? "Update" : "Add Category"}
                </button>
                {editId && (
                  <button
                    type="button"
                    onClick={cancelEdit}
                    className="px-4 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-2xl font-bold text-xs transition-all duration-300 border border-slate-200"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>
          </div>

          {/* List of Categories */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white border border-slate-150 rounded-3xl p-6 shadow-xl">
              <h2 className="text-lg font-extrabold text-slate-800 mb-6">
                Existing Categories ({categories.length})
              </h2>

              {loading ? (
                <div className="flex flex-col items-center justify-center py-12 gap-2">
                  <div className="w-6 h-6 border-2 border-indigo-650 border-t-transparent rounded-full animate-spin"></div>
                  <span className="text-xs text-slate-400 font-bold">Loading...</span>
                </div>
              ) : categories.length === 0 ? (
                <div className="text-center py-12 border border-dashed border-slate-200 rounded-2xl">
                  <p className="text-sm font-semibold text-slate-400">No categories found. Create one on the left!</p>
                </div>
              ) : (
                <div className="grid sm:grid-cols-2 gap-4">
                  {categories.map((cat) => (
                    <div
                      key={cat._id}
                      className="flex items-center justify-between p-4 border border-slate-100 rounded-2xl bg-white hover:shadow-md transition-all duration-200"
                    >
                      <div className="flex items-center gap-3">
                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-black ${cat.colorClass}`}>
                          {cat.svgIcon ? (
                            <div 
                              className="w-5 h-5 flex items-center justify-center [&_svg]:w-full [&_svg]:h-full [&_svg]:object-contain" 
                              dangerouslySetInnerHTML={{ __html: cat.svgIcon }} 
                            />
                          ) : (
                            cat.name.substring(0, 2).toUpperCase()
                          )}
                        </div>
                        <div>
                          <h3 className="text-sm font-extrabold text-slate-800">{cat.name}</h3>
                          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                            Active
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => startEdit(cat)}
                          className="p-2 text-slate-400 hover:text-indigo-650 hover:bg-indigo-50 rounded-xl transition-all"
                          title="Edit Category"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteCategory(cat._id)}
                          className="p-2 text-slate-400 hover:text-rose-500 hover:bg-rose-50 rounded-xl transition-all"
                          title="Delete Category"
                        >
                          <Trash2 className="w-4.5 h-4.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
