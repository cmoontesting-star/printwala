'use client';

import React, { useState, useEffect } from 'react';

const getCategoryIcon = (name) => {
  const normName = name.toLowerCase();
  if (normName.includes("shirt") || normName.includes("tee")) {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6">
        <path d="M15 3h6v4l-3.5 1.5L16 11v10H8V11l-1.5-2.5L3 7V3h6a3 3 0 0 0 6 0Z" />
      </svg>
    );
  }
  if (normName.includes("hoodie") || normName.includes("jacket") || normName.includes("wear")) {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6">
        <path d="M19 10v11H5V10l3-2h8z" />
        <path d="M12 8c2.5 0 4-1.5 4-4s-1.5-2-4-2-4 .5-4 2 1.5 4 4 4z" />
        <path d="M9 13h6" />
      </svg>
    );
  }
  if (normName.includes("mug") || normName.includes("cup") || normName.includes("drink")) {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6">
        <path d="M17 8h1a4 4 0 1 1 0 8h-1" />
        <path d="M5 8h12v10a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V8z" />
        <line x1="6" y1="4" x2="6" y2="5" />
        <line x1="10" y1="4" x2="10" y2="5" />
        <line x1="14" y1="4" x2="14" y2="5" />
      </svg>
    );
  }
  if (normName.includes("bag") || normName.includes("tote") || normName.includes("carry")) {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6">
        <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
        <line x1="3" y1="6" x2="21" y2="6" />
        <path d="M16 10a4 4 0 0 1-8 0" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6">
      <path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z" />
      <line x1="7" y1="7" x2="7.01" y2="7" />
    </svg>
  );
};

export default function Categories() {
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchCategories = async () => {
            try {
                const res = await fetch('/api/categories');
                const data = await res.json();
                setCategories(Array.isArray(data) ? data : []);
            } catch (err) {
                console.error("Error fetching categories:", err);
            } finally {
                setLoading(false);
            }
        };
        fetchCategories();
    }, []);

    if (loading) {
        return (
            <div className="py-10 text-center text-xs font-semibold text-slate-400">
                Loading categories...
            </div>
        );
    }

    if (categories.length === 0) return null;

    return (
        <section className="py-10 px-4 bg-white mt-6 mb-16">
            <div className="max-w-2xl mx-auto">
                <div className="mb-6 text-left">
                    <h2 className="text-xl font-bold text-gray-900 tracking-tight">
                        Category
                    </h2>
                </div>

                <div className="flex flex-wrap gap-3 sm:gap-4 justify-center">
                    {categories.map((category) => (
                        <a
                            key={category._id || category.id}
                            href={`/products?category=${encodeURIComponent(category.name)}`}
                            className={`flex flex-col items-center justify-center p-3 sm:p-4 bg-white border border-gray-200 rounded-2xl hover:shadow-lg transition-all duration-300 cursor-pointer group text-center aspect-[5/6] sm:aspect-square w-24 sm:w-28 ${category.borderClass || 'hover:border-indigo-500'}`}
                        >
                            <div className={`w-10 h-10 sm:w-12 sm:h-12 rounded-xl flex items-center justify-center mb-2.5 transition-all duration-300 transform group-hover:scale-105 ${category.colorClass || 'bg-indigo-50 text-indigo-600'}`}>
                                {category.svgIcon ? (
                                    <div 
                                        className="w-6 h-6 flex items-center justify-center [&_svg]:w-full [&_svg]:h-full [&_svg]:object-contain"
                                        dangerouslySetInnerHTML={{ __html: category.svgIcon }}
                                    />
                                ) : (
                                    getCategoryIcon(category.name)
                                )}
                            </div>
                            <span className="text-[11px] sm:text-xs font-semibold text-gray-700 group-hover:text-gray-900 transition-colors line-clamp-1">
                                {category.name}
                            </span>
                        </a>
                    ))}
                </div>
            </div>
        </section>
    );
}