'use client';

import React, { useState, useEffect } from 'react';
import ProductCard from './ProductCard';
import Link from 'next/link';

export default function Product() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const res = await fetch('/api/products');
        if (!res.ok) {
          throw new Error('Failed to fetch products');
        }
        const data = await res.json();
        setProducts(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error('Error fetching products:', err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, []);

  if (loading) {
    return (
      <section className="py-12 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-end mb-8">
            <div>
              <div className="h-4 w-32 bg-slate-250 rounded-md animate-pulse mb-2"></div>
              <div className="h-8 w-64 bg-slate-250 rounded-md animate-pulse"></div>
            </div>
            <div className="h-10 w-28 bg-slate-250 rounded-xl animate-pulse"></div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="bg-white border border-slate-100 rounded-3xl p-6 h-96 flex flex-col gap-4 animate-pulse">
                <div className="bg-slate-100 rounded-2xl h-48 w-full"></div>
                <div className="h-4 w-1/4 bg-slate-150 rounded-md mt-2"></div>
                <div className="h-6 w-3/4 bg-slate-150 rounded-md"></div>
                <div className="h-4 w-full bg-slate-150 rounded-md"></div>
                <div className="mt-auto flex justify-between items-center">
                  <div className="h-6 w-16 bg-slate-150 rounded-md"></div>
                  <div className="h-8 w-24 bg-slate-150 rounded-xl"></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  if (error || products.length === 0) {
    return null; // Don't show the section if it failed to fetch or has no products
  }

  // Display only the first 8 products as featured products on home page
  const featuredProducts = products.slice(0, 8);

  return (
    <section className="py-12 bg-slate-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-xs font-bold text-indigo-600 uppercase tracking-widest block mb-1">
              Top Picks
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-800 tracking-tight">
              Featured Products
            </h2>
          </div>
          
          <Link
            href="/products"
            className="inline-flex items-center justify-center px-5 py-2.5 bg-white border border-slate-200 hover:border-slate-300 text-slate-700 text-xs font-bold rounded-xl transition duration-200 shadow-sm hover:shadow"
          >
            Explore Catalog
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {featuredProducts.map((product) => (
            <ProductCard key={product._id || product.id} product={product} />
          ))}
        </div>
      </div>
    </section>
  );
}
