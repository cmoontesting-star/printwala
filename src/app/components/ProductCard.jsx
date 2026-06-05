"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { Palette } from "lucide-react";

export default function ProductCard({ product }) {
  const { id, _id, name, price, image, category, description } = product;
  const productId = id || _id;

  return (
    <div className="bg-white border border-slate-100 rounded-3xl overflow-hidden shadow-sm hover:shadow-2xl hover:-translate-y-1.5 transition-all duration-300 flex flex-col group h-full">
      {/* Product Image Wrapper */}
      <div className="relative h-72 w-full bg-slate-50 overflow-hidden">
        <Image
          src={image || ""}
          alt={name}
          fill
          className="object-cover group-hover:scale-105 transition-transform duration-500"
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 25vw"
        />
        {/* Hover action overlay */}
        <div className="absolute inset-0 bg-slate-900/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center" />
      </div>

      {/* Product Information */}
      <div className="p-6 flex flex-col flex-grow">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-block px-3 py-1 text-[10px] font-extrabold bg-indigo-50 text-indigo-600 rounded-full uppercase tracking-wider">
            {category}
          </span>
        </div>

        <h3 className="text-base font-black text-slate-800 mt-3 line-clamp-1 group-hover:text-indigo-600 transition-colors">
          {name}
        </h3>

        <p className="text-xs text-slate-400 mt-1 line-clamp-2 min-h-[2rem]">
          {description || "Premium apparel ready for your custom prints."}
        </p>

        {/* Pricing and Action buttons */}
        <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between">
          <div className="flex flex-col">
            <span className="text-[10px] text-slate-400 uppercase tracking-widest font-bold">Price</span>
            <span className="text-lg font-extrabold text-slate-900">
              ₹{price}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href={`/custom?product=${productId}`}
              className="flex items-center gap-1.5 px-4 py-2.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-600 text-xs font-black rounded-xl transition duration-200 uppercase tracking-wider"
            >
              <Palette className="w-4 h-4" />
              Customize
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
