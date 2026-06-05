import Link from "next/link";
import Navbar from "../components/navbar";
import Footer from "../components/footer";
import ProductCard from "../components/ProductCard";

import { dbConnect, isUsingFallback, LocalModels } from "../../lib/db";
import { Product as MongoProduct, Category as MongoCategory } from "../../lib/models";

export const dynamic = "force-dynamic";

export default async function Products({ searchParams }) {
  const params = await searchParams;
  const selectedCategory = params?.category || "";

  await dbConnect();

  const usingFallback = isUsingFallback();
  const Product = usingFallback ? LocalModels.Product : MongoProduct;
  const Category = usingFallback ? LocalModels.Category : MongoCategory;

  const rawProducts = await Product.find({});
  const rawCategories = await Category.find({});

  const allProducts = rawProducts.map(p => ({
    id: (p._id || p.id)?.toString(),
    name: p.name,
    price: p.price,
    image: p.image,
    category: p.category,
    description: p.description
  }));

  const allCategories = rawCategories.map(c => ({
    id: (c._id || c.id)?.toString(),
    name: c.name,
    colorClass: c.colorClass,
    borderClass: c.borderClass
  }));

  const filteredProducts = selectedCategory
    ? allProducts.filter(p => p.category?.toLowerCase() === selectedCategory.toLowerCase())
    : allProducts;

  return (
    <div className="bg-slate-50 min-h-screen flex flex-col font-sans">
      <Navbar />

      <main className="flex-grow max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Banner Section */}
        <div className="bg-slate-900 text-white rounded-3xl p-8 sm:p-12 mb-10 relative overflow-hidden shadow-xl">
          <div className="relative z-10 max-w-lg">
            <span className="text-xs font-bold text-indigo-400 uppercase tracking-widest block mb-2">
              Browse Catalog
            </span>
            <h1 className="text-3xl sm:text-4xl font-black tracking-tight">
              {selectedCategory ? selectedCategory : "Full Apparel Collection"}
            </h1>
            <p className="text-sm text-slate-400 mt-2">
              Explore our premium range of blank apparel, drinkware, and accessories, designed to hold custom graphics beautifully.
            </p>
          </div>
          <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-600/20 rounded-full blur-3xl -z-0 translate-x-20 -translate-y-20" />
        </div>

        <div className="w-full space-y-6">
          {filteredProducts.length === 0 ? (
            <div className="bg-white border border-slate-100 shadow-xl rounded-3xl p-12 text-center">
              <p className="text-sm text-slate-400 font-bold">
                No products found in this category.
              </p>
              <Link
                href="/products"
                className="mt-4 inline-block px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl transition"
              >
                View All Products
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {filteredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}