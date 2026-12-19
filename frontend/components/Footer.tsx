"use client";

import { useState } from "react";
import Link from "next/link";
import { useStore } from "@/context/StoreContext";

export default function Footer() {
  const { settings } = useStore();
  const [logoError, setLogoError] = useState(false);

  return (
    <footer className="bg-[#4A0E17] text-[#FDFBF9] border-t border-[#6B1D2B]">
      <div className="max-w-7xl mx-auto px-6 py-14 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-10">
        {/* Brand Column */}
        <div className="lg:col-span-1">
          <Link href="/" className="flex items-center gap-2.5 group">
            {!logoError ? (
              <img
                src="/logo.png"
                alt="Aura Fragrance World Logo"
                onError={() => setLogoError(true)}
                className="h-10 w-10 rounded-full object-cover border border-[#D4AF8F] shrink-0"
              />
            ) : (
              <span className="h-10 w-10 rounded-full bg-[#33080F] text-[#D4AF8F] border border-[#D4AF8F] flex items-center justify-center font-serif text-xs font-semibold shrink-0">
                AFW
              </span>
            )}
            <div className="leading-none">
              <span className="block font-serif text-lg tracking-tight text-[#FDFBF9] whitespace-nowrap">
                Aura Fragrance World
              </span>
              <span className="block text-[8.5px] uppercase tracking-[0.26em] text-[#D4AF8F] mt-1">
                Discover Your Scent
              </span>
            </div>
          </Link>
          <p className="mt-4 text-xs text-[#FDFBF9]/80 leading-relaxed">
            We believe that a quality product can win people&apos;s hearts. Authentic
            perfumes &amp; 100% alcohol-free Halal attars delivered across Bangladesh.
          </p>
        </div>

        {/* Shop */}
        <div>
          <h3 className="text-[11px] uppercase tracking-[0.2em] text-[#D4AF8F] font-semibold mb-4">
            Shop
          </h3>
          <ul className="space-y-2.5 text-xs text-[#FDFBF9]/80">
            <li>
              <Link href="/#catalog" className="hover:text-white transition">
                All Fragrances
              </Link>
            </li>
            <li>
              <Link href="/?category=Men#catalog" className="hover:text-white transition">
                Men&apos;s Collection
              </Link>
            </li>
            <li>
              <Link href="/?category=Women#catalog" className="hover:text-white transition">
                Women&apos;s Collection
              </Link>
            </li>
            <li>
              <Link href="/?category=Halal#catalog" className="hover:text-white transition">
                Halal / Non-Alcoholic
              </Link>
            </li>
            <li>
              <Link
                href="/?category=Alcohol-Based#catalog"
                className="hover:text-white transition"
              >
                Alcohol-Based EDP
              </Link>
            </li>
          </ul>
        </div>

        {/* Top Brands */}
        <div>
          <h3 className="text-[11px] uppercase tracking-[0.2em] text-[#D4AF8F] font-semibold mb-4">
            Brands
          </h3>
          <ul className="space-y-2.5 text-xs text-[#FDFBF9]/80">
            {["Lattafa", "Armaf", "Rasasi", "Surrati", "Swiss Arabian"].map((b) => (
              <li key={b}>
                <Link
                  href={`/?brand=${encodeURIComponent(b)}#catalog`}
                  className="hover:text-white transition"
                >
                  {b}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Customer Care */}
        <div>
          <h3 className="text-[11px] uppercase tracking-[0.2em] text-[#D4AF8F] font-semibold mb-4">
            Customer Care
          </h3>
          <ul className="space-y-2.5 text-xs text-[#FDFBF9]/80">
            <li>
              <Link href="/contact" className="hover:text-white transition">
                Contact Us
              </Link>
            </li>
            <li>
              <Link href="/dashboard" className="hover:text-white transition">
                Track My Order
              </Link>
            </li>
            <li>
              <Link href="/checkout" className="hover:text-white transition">
                Shipping &amp; Delivery
              </Link>
            </li>
            <li>
              <a
                href={`https://wa.me/${settings.storePhone.replace(/[^0-9]/g, "")}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#D4AF8F] hover:text-white transition"
              >
                WhatsApp: {settings.storePhone}
              </a>
            </li>
            <li>
              <a
                href={`mailto:${settings.storeEmail}`}
                className="text-[#FDFBF9]/75 hover:text-white transition break-all"
              >
                {settings.storeEmail}
              </a>
            </li>
          </ul>
        </div>

        {/* Trust & Payments */}
        <div className="space-y-4 text-xs">
          <div className="rounded-xl bg-[#33080F]/70 border border-[#D4AF8F]/25 p-4 space-y-2.5">
            <p className="text-[11px] uppercase tracking-[0.16em] text-[#D4AF8F] font-semibold">
              Guaranteed Service
            </p>
            <p className="text-[#FDFBF9]/85">✓ Always Open · 24/7 Online Support</p>
            <p className="text-[#FDFBF9]/85">✓ 2–5 Days Nationwide Delivery</p>
            <p className="text-[#FDFBF9]/85">✓ Cash on Delivery (COD)</p>
            <p className="text-[#FDFBF9]/85">✓ SSLCOMMERZ · bKash · Nagad · Cards</p>
          </div>
        </div>
      </div>

      <div className="border-t border-[#FDFBF9]/15 py-5 px-6">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-[#FDFBF9]/70">
          <p>© 2026 {settings.storeName}. All rights reserved.</p>
          <p>{settings.storeAddress} · Dhaka Division</p>
        </div>
      </div>
    </footer>
  );
}