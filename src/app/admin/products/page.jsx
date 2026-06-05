"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Sidebar from "@/app/components/sidebar";
import Image from "next/image";
import { Trash2, Plus, Sparkles, PackageOpen, Search, Filter, Edit3 } from "lucide-react";



export default function ProductsAdmin() {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [authorized, setAuthorized] = useState(false);

  // Data states
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  // Search & Filter
  const [searchQuery, setSearchQuery] = useState("");
  const [filterCategory, setFilterCategory] = useState("");

  // Form states
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [category, setCategory] = useState("");
  const [customImage, setCustomImage] = useState("");
  const [backImage, setBackImage] = useState("");
  const [description, setDescription] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);
  const [editId, setEditId] = useState(null);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [uploadingBackImage, setUploadingBackImage] = useState(false);

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setUploadingImage(true);
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      if (res.ok && data.url) {
        setCustomImage(data.url);
      } else {
        alert(data.error || "Failed to upload image.");
      }
    } catch (error) {
      console.error("Error uploading image:", error);
      alert("Error uploading image.");
    } finally {
      setUploadingImage(false);
    }
  };

  const handleBackImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setUploadingBackImage(true);
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      if (res.ok && data.url) {
        setBackImage(data.url);
      } else {
        alert(data.error || "Failed to upload back image.");
      }
    } catch (error) {
      console.error("Error uploading back image:", error);
      alert("Error uploading back image.");
    } finally {
      setUploadingBackImage(false);
    }
  };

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
      fetchData();
    }
  }, [mounted, router]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [resProd, resCat] = await Promise.all([
        fetch("/api/products"),
        fetch("/api/categories")
      ]);
      const dataProd = await resProd.json();
      const dataCat = await resCat.json();

      setProducts(Array.isArray(dataProd) ? dataProd : []);
      const cats = Array.isArray(dataCat) ? dataCat : [];
      setCategories(cats);
      if (cats.length > 0) {
        setCategory(cats[0].name);
      }
    } catch (error) {
      console.error("Error loading products & categories:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddProduct = async (e) => {
    e.preventDefault();
    if (!name.trim() || !price || !category) {
      alert("Please fill in name, price, and category.");
      return;
    }

    const imageToSave = customImage.trim() || "https://placehold.co/600x600/ffffff/333333?text=Product+Image";

    try {
      setSubmitting(true);
      const url = "/api/products";
      const method = editId ? "PUT" : "POST";
      const payload = {
        name: name.trim(),
        price: Number(price),
        category,
        image: imageToSave,
        backImage: backImage.trim(),
        description: description.trim()
      };
      if (editId) payload.id = editId;

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      const data = await res.json();
      if (res.ok) {
        setName("");
        setPrice("");
        setDescription("");
        setCustomImage("");
        setBackImage("");
        setEditId(null);
        setShowAddForm(false);
        fetchData();
      } else {
        alert(data.error || `Failed to ${editId ? "update" : "create"} product`);
      }
    } catch (error) {
      console.error("Error saving product:", error);
      alert("Error saving product");
    } finally {
      setSubmitting(false);
    }
  };

  const startEdit = (prod) => {
    setName(prod.name);
    setPrice(prod.price.toString());
    setCategory(prod.category);
    setDescription(prod.description || "");
    setCustomImage(prod.image);
    setBackImage(prod.backImage || "");
    setEditId(prod._id || prod.id);
    setShowAddForm(true);
  };

  const cancelEdit = () => {
    setName("");
    setPrice("");
    setDescription("");
    setCustomImage("");
    setBackImage("");
    setEditId(null);
    setShowAddForm(false);
  };

  const handleDeleteProduct = async (id) => {
    if (!confirm("Are you sure you want to delete this product?")) return;

    try {
      const res = await fetch(`/api/products?id=${id}`, {
        method: "DELETE"
      });

      if (res.ok) {
        fetchData();
      } else {
        const data = await res.json();
        alert(data.error || "Failed to delete product");
      }
    } catch (error) {
      console.error("Error deleting product:", error);
      alert("Error deleting product");
    }
  };

  // Filter products
  const filteredProducts = products.filter((prod) => {
    const matchesSearch = prod.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      prod.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = filterCategory === "" || prod.category.toLowerCase() === filterCategory.toLowerCase();
    return matchesSearch && matchesCategory;
  });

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
              <PackageOpen className="w-8 h-8 text-indigo-600" />
              Product Management
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              Add, remove, search, and manage products in the storefront catalog.
            </p>
          </div>

          <button
            onClick={() => setShowAddForm(!showAddForm)}
            className="flex items-center justify-center gap-2 px-5 py-3 bg-slate-900 hover:bg-indigo-650 text-white rounded-2xl font-bold text-xs tracking-wider uppercase transition-all duration-300 shadow-md hover:shadow-indigo-500/20 self-start md:self-auto cursor-pointer"
          >
            <Plus className="w-4.5 h-4.5" />
            {showAddForm ? "Hide Form" : "Add Product"}
          </button>
        </div>

        {/* Add Product Form Drawer */}
        {showAddForm && (
          <div className="bg-white border border-slate-150 rounded-3xl p-6 shadow-xl mb-8 relative overflow-hidden transition-all duration-300">
            <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/5 rounded-full blur-2xl pointer-events-none" />

            <h2 className="text-lg font-extrabold text-slate-800 mb-6 flex items-center gap-2">
              <Sparkles className="w-4.5 h-4.5 text-indigo-600" />
              {editId ? "Edit Product Details" : "New Product Details"}
            </h2>

            <form onSubmit={handleAddProduct} className="max-w-2xl space-y-4">
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                    Product Title
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Classic Oversized Hoodie"
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-semibold text-slate-800 placeholder-slate-400"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                      Price (₹)
                    </label>
                    <input
                      type="number"
                      placeholder="599"
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-semibold text-slate-800 placeholder-slate-400"
                      value={price}
                      onChange={(e) => setPrice(e.target.value)}
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                      Category
                    </label>
                    <select
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 bg-white transition-all font-semibold text-slate-800"
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      required
                    >
                      {categories.map((cat) => (
                        <option key={cat._id} value={cat.name}>
                          {cat.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="border-t border-slate-100 pt-4">
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2.5">
                    Front Image
                  </label>

                  <div className="grid md:grid-cols-3 gap-6 items-start">
                    {/* Image Selection Modes */}
                    <div className="md:col-span-2 space-y-4">
                      <div className="space-y-4">
                        {/* File upload */}
                        <div>
                          <span className="block text-[10px] font-bold text-slate-400 uppercase mb-1.5">
                            Option A: Upload Image File
                          </span>
                          <label className="flex items-center justify-center border-2 border-dashed border-slate-200 hover:border-indigo-500 rounded-xl p-4 cursor-pointer hover:bg-slate-50/50 transition-all">
                            <div className="text-center">
                              {uploadingImage ? (
                                <div className="flex flex-col items-center gap-1">
                                  <div className="w-5 h-5 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
                                  <span className="text-[10px] text-slate-400 font-semibold">Uploading...</span>
                                </div>
                              ) : (
                                <>
                                  <span className="text-xs font-bold text-indigo-600 block">Choose local file</span>
                                  <span className="text-[9px] text-slate-400 font-semibold block mt-0.5">PNG, JPG, JPEG, SVG up to 5MB</span>
                                </>
                              )}
                            </div>
                            <input
                              type="file"
                              accept="image/*"
                              className="hidden"
                              onChange={handleImageUpload}
                              disabled={uploadingImage}
                            />
                          </label>
                        </div>


                      </div>
                    </div>

                    {/* Image Preview Box */}
                    <div className="bg-slate-50 border border-slate-150 rounded-2xl p-4 flex flex-col items-center justify-center text-center">
                      <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">
                        Preview
                      </span>
                      <div className="relative w-28 h-28 bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm flex items-center justify-center">
                        <img
                          src={customImage || "https://placehold.co/600x600/ffffff/333333?text=Product+Image"}
                          alt="Image Preview"
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <span className="text-[9px] text-slate-450 mt-2 font-bold truncate max-w-full block">
                        {customImage ? "Custom Uploaded/URL" : "No Image"}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="border-t border-slate-100 pt-4">
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2.5">
                    Back Image (Optional)
                  </label>

                  <div className="grid md:grid-cols-3 gap-6 items-start">
                    <div className="md:col-span-2 space-y-4">
                      <div className="space-y-4">
                        <div>
                          <span className="block text-[10px] font-bold text-slate-400 uppercase mb-1.5">
                            Option A: Upload Back Image File
                          </span>
                          <label className="flex items-center justify-center border-2 border-dashed border-slate-200 hover:border-indigo-500 rounded-xl p-4 cursor-pointer hover:bg-slate-50/50 transition-all">
                            <div className="text-center">
                              {uploadingBackImage ? (
                                <div className="flex flex-col items-center gap-1">
                                  <div className="w-5 h-5 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
                                  <span className="text-[10px] text-slate-400 font-semibold">Uploading...</span>
                                </div>
                              ) : (
                                <>
                                  <span className="text-xs font-bold text-indigo-600 block">Choose local file</span>
                                  <span className="text-[9px] text-slate-400 font-semibold block mt-0.5">PNG, JPG, JPEG, SVG up to 5MB</span>
                                </>
                              )}
                            </div>
                            <input
                              type="file"
                              accept="image/*"
                              className="hidden"
                              onChange={handleBackImageUpload}
                              disabled={uploadingBackImage}
                            />
                          </label>
                        </div>

                      </div>
                    </div>
                    <div className="bg-slate-50 border border-slate-150 rounded-2xl p-4 flex flex-col items-center justify-center text-center">
                      <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">
                        Preview
                      </span>
                      <div className="relative w-28 h-28 bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm flex items-center justify-center">
                        <img
                          src={backImage || "https://placehold.co/600x600/ffffff/333333?text=Back+Image"}
                          alt="Back Image Preview"
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <span className="text-[9px] text-slate-450 mt-2 font-bold truncate max-w-full block">
                        {backImage ? "Custom Uploaded/URL" : "No Back Image"}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-100 flex gap-3">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="flex-grow flex items-center justify-center gap-2 py-3 bg-slate-900 hover:bg-indigo-650 text-white rounded-2xl font-bold text-xs tracking-wider uppercase transition-all duration-300 shadow-md hover:shadow-indigo-500/20 disabled:bg-slate-300"
                  >
                    <Plus className="w-4.5 h-4.5" />
                    {submitting ? "Saving Product..." : editId ? "Update Product" : "Save Product"}
                  </button>
                  {editId && (
                    <button
                      type="button"
                      onClick={cancelEdit}
                      className="px-5 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-2xl font-bold text-xs transition-all border border-slate-200"
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </div>
            </form>
          </div>
        )}

        {/* Filters and List */}
        {!(showAddForm || editId) && (
        <div className="bg-white border border-slate-150 rounded-3xl p-6 shadow-xl">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
            <h2 className="text-lg font-extrabold text-slate-800">
              Product List ({filteredProducts.length})
            </h2>

            <div className="flex flex-wrap items-center gap-3">
              {/* Search input */}
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search products..."
                  className="pl-9 pr-4 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500 transition-all placeholder-slate-400 w-52 sm:w-64"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>

              {/* Category Filter */}
              <div className="flex items-center gap-2 border border-slate-200 rounded-xl px-3 py-2.5 bg-slate-50">
                <Filter className="w-3.5 h-3.5 text-slate-500" />
                <select
                  className="bg-transparent border-none text-xs font-extrabold text-slate-700 focus:outline-none cursor-pointer"
                  value={filterCategory}
                  onChange={(e) => setFilterCategory(e.target.value)}
                >
                  <option value="">All Categories</option>
                  {categories.map((cat) => (
                    <option key={cat._id} value={cat.name}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {loading ? (
            <div className="flex flex-col items-center justify-center py-16 gap-2">
              <div className="w-6 h-6 border-2 border-indigo-650 border-t-transparent rounded-full animate-spin"></div>
              <span className="text-xs text-slate-400 font-bold">Loading catalogue...</span>
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="text-center py-16 border border-dashed border-slate-200 rounded-3xl">
              <p className="text-sm font-semibold text-slate-400">No products found matching filters.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                    <th className="pb-3.5 pl-2">Product</th>
                    <th className="pb-3.5">Category</th>
                    <th className="pb-3.5">Price</th>
                    <th className="pb-3.5 pr-2 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {filteredProducts.map((prod) => (
                    <tr key={prod._id} className="group hover:bg-slate-50/50 transition-colors">
                      <td className="py-4 pl-2">
                        <div className="flex items-center gap-3">
                          <div className="relative w-12 h-12 rounded-xl bg-slate-50 overflow-hidden border border-slate-150 shrink-0">
                            <img
                              src={prod.image || "https://placehold.co/600x600/ffffff/333333?text=Product+Image"}
                              alt={prod.name}
                              className="w-full h-full object-contain p-1"
                            />
                          </div>
                          <span className="text-xs font-extrabold text-slate-800 group-hover:text-indigo-600 transition-colors">
                            {prod.name}
                          </span>
                        </div>
                      </td>
                      <td className="py-4">
                        <span className="inline-block px-2.5 py-1 text-[9px] font-black bg-indigo-50 text-indigo-600 rounded-full uppercase tracking-wider">
                          {prod.category}
                        </span>
                      </td>
                      <td className="py-4 text-xs font-black text-slate-800">
                        ₹{prod.price}
                      </td>
                      <td className="py-4 pr-2 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => startEdit(prod)}
                            className="p-2 text-slate-400 hover:text-indigo-650 hover:bg-indigo-50 rounded-xl transition-all"
                            title="Edit Product"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteProduct(prod._id)}
                            className="p-2 text-slate-400 hover:text-rose-500 hover:bg-rose-50 rounded-xl transition-all"
                            title="Delete Product"
                          >
                            <Trash2 className="w-4.5 h-4.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
        )}

      </main>
    </div>
  );
}
