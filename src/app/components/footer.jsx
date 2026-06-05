'use client';

import React from 'react';

export default function Footer() {
    return (
        <footer className="bg-slate-950 text-slate-300 border-t border-slate-900 pt-16 pb-8 px-4 mt-20">
            <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-10 mb-12">
                {/* Column 1: Brand Info */}
                <div className="space-y-4">
                    <h3 className="text-xl font-bold text-white tracking-wider flex items-center gap-2">
                        <svg className="w-6 h-6 text-indigo-500" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M15 3h6v4l-3.5 1.5L16 11v10H8V11l-1.5-2.5L3 7V3h6a3 3 0 0 0 6 0Z" />
                        </svg>
                        PrintWala
                    </h3>
                    <p className="text-sm text-slate-400 leading-relaxed">
                        Design and print high-quality custom apparel at unbeatable prices. From tees to hoodies, we bring your imagination to life.
                    </p>
                    {/* Social Icons */}
                    <div className="flex gap-4 pt-2">
                        <a href="#" className="w-8 h-8 rounded-full bg-slate-900 hover:bg-indigo-600 hover:text-white flex items-center justify-center transition-all duration-300" aria-label="Facebook">
                            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                                <path d="M9 8h-3v4h3v12h5v-12h3.642l.358-4h-4v-1.667c0-.955.192-1.333 1.115-1.333h2.885v-5h-3.808c-3.596 0-5.192 1.583-5.192 4.615v3.385z" />
                            </svg>
                        </a>
                        <a href="#" className="w-8 h-8 rounded-full bg-slate-900 hover:bg-indigo-600 hover:text-white flex items-center justify-center transition-all duration-300" aria-label="Instagram">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
                                <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                                <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                                <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
                            </svg>
                        </a>
                        <a href="#" className="w-8 h-8 rounded-full bg-slate-900 hover:bg-indigo-600 hover:text-white flex items-center justify-center transition-all duration-300" aria-label="Twitter">
                            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                                <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                            </svg>
                        </a>
                    </div>
                </div>

                {/* Column 2: Quick Links */}
                <div>
                    <h4 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">Quick Links</h4>
                    <ul className="space-y-2 text-sm">
                        <li><a href="#" className="hover:text-white hover:underline transition-colors duration-200">Home</a></li>
                        <li><a href="#" className="hover:text-white hover:underline transition-colors duration-200">Shop Products</a></li>
                        <li><a href="#" className="hover:text-white hover:underline transition-colors duration-200">Bulk Orders</a></li>
                        <li><a href="#" className="hover:text-white hover:underline transition-colors duration-200">About Our Tech</a></li>
                    </ul>
                </div>

                {/* Column 3: Support */}
                <div>
                    <h4 className="text-sm font-semibold text-white uppercase tracking-wider mb-4">Support & Care</h4>
                    <ul className="space-y-2 text-sm">
                        <li><a href="#" className="hover:text-white hover:underline transition-colors duration-200">Help Center / FAQs</a></li>
                        <li><a href="#" className="hover:text-white hover:underline transition-colors duration-200">Shipping & Delivery</a></li>
                        <li><a href="#" className="hover:text-white hover:underline transition-colors duration-200">Track Order</a></li>
                        <li><a href="#" className="hover:text-white hover:underline transition-colors duration-200">Returns & Exchanges</a></li>
                        <li><a href="#" className="hover:text-white hover:underline transition-colors duration-200">Contact Us</a></li>
                    </ul>
                </div>

                {/* Column 4: Newsletter */}
                <div className="space-y-4">
                    <h4 className="text-sm font-semibold text-white uppercase tracking-wider">Stay Updated</h4>
                    <p className="text-sm text-slate-400">Subscribe to get notifications about new designs, discounts, and custom print guides.</p>
                    <form className="flex max-w-sm rounded-lg overflow-hidden border border-slate-800 bg-slate-900 focus-within:border-indigo-500 transition-colors duration-300" onSubmit={(e) => e.preventDefault()}>
                        <input
                            type="email"
                            placeholder="Enter your email"
                            className="bg-transparent px-4 py-2 text-sm text-white focus:outline-none w-full placeholder-slate-500"
                        />
                        <button type="submit" className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 transition-colors duration-200 flex items-center justify-center" aria-label="Subscribe">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M14 5l7 7m0 0l-7 7m7-7H3" />
                            </svg>
                        </button>
                    </form>
                </div>
            </div>

            {/* Bottom Bar */}
            <div className="max-w-7xl mx-auto pt-8 border-t border-slate-900 flex flex-col md:flex-row justify-between items-center gap-4 text-xs text-slate-500">
                <div>
                    &copy; {new Date().getFullYear()} PrintWala Inc. All rights reserved. Made for clothing creators.
                </div>
                <div className="flex gap-4">
                    <a href="#" className="hover:text-slate-300 transition-colors">Privacy Policy</a>
                    <span>&bull;</span>
                    <a href="#" className="hover:text-slate-300 transition-colors">Terms of Service</a>
                    <span>&bull;</span>
                    <a href="#" className="hover:text-slate-300 transition-colors">Sitemap</a>
                </div>
            </div>
        </footer>
    );
}
