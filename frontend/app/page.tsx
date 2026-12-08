"use client";

import { useEffect, useState } from "react";
import { BD_BRANDS, PRODUCTS, Product, formatBDT } from "@/lib/products";
import { useStore } from "@/context/StoreContext";
import Footer from "@/components/Footer";

const HERO_SLIDES = [
  {
    eyebrow: "Latest Arrival · Lattafa",
    title: "Khamrah Eau de Parfum",
    subtitle:
      "Warm cinnamon, sweet dates, praline, and golden amberwood — Bangladesh's most requested winter & evening perfume.",
    priceRange: "৳1,450 – ৳3,450",
    badge: "Alcohol-Based · Unisex",
    productId: "1",
  },
  {
    eyebrow: "Best Seller · Armaf",
    title: "Club de Nuit Intense Man",
    subtitle:
      "Crisp lemon, smoky pineapple, and birch wood with powerful all-day projection.",
    priceRange: "৳1,650 – ৳4,350",
    badge: "Alcohol-Based · Men",
    productId: "2",
  },
  {
    eyebrow: "100% Alcohol-Free · Al-Haramain",
    title: "Dehnal Oudh Concentrated Attar",
    subtitle:
      "Pure non-alcoholic agarwood and saffron oil crafted for lasting elegance and daily wear.",
    priceRange: "৳1,200 – ৳2,600",
    badge: "Non-Alcoholic · Pure Attar",
    productId: "5",
  },
  {
    eyebrow: "Child & Family · Al-Rehab",
    title: "Soft Cotton Gentle Kids Mist",
    subtitle:
      "Ultra-mild 100% alcohol-free chamomile and cotton blossom mist safe for kids.",
    priceRange: "৳550 – ৳1,150",
    badge: "Child Collection · Alcohol-Free",
    productId: "9",
  },
];

type CategoryFilter =
  | "All"
  | "Men"
  | "Women"
  | "Child"
  | "Alcoholic"
  | "Non-Alcoholic";

const FILTER_TABS: CategoryFilter[] = [
  "All",
  "Men",
  "Women",
  "Child",
  "Alcoholic",
  "Non-Alcoholic",
];

function getPriceRange(product: Product): string {
  const prices = product.sizes.map((s) => s.discountPrice ?? s.price);
  const min = Math.min(...prices);
  const max = Math.max(...prices);
  return min === max ? formatBDT(min) : `${formatBDT(min)} – ${formatBDT(max)}`;
}

function getDiscountPercent(product: Product): number | null {
  if (!product.discountPrice) return null;
  return Math.round(
    ((product.price - product.discountPrice) / product.price) * 100
  );
}

export default function Home() {
  const { addToCart, toggleWishlist, isInWishlist } = useStore();
  const [slideIndex, setSlideIndex] = useState(0);
  const [activeFilter, setActiveFilter] = useState<CategoryFilter>("All");
  const [selectedBrand, setSelectedBrand] = useState<string>("All");
  const [maxPrice, setMaxPrice] = useState<number>(6000);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [selectedSize, setSelectedSize] = useState<"30ml" | "50ml" | "100ml">(
    "50ml"
  );

  // Auto-slide every 4 seconds
  useEffect(() => {
    const timer = setInterval(() => {
      setSlideIndex((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 4000);
    return () => clearInterval(timer);
  }, []);

  const currentSlide = HERO_SLIDES[slideIndex];

  const filteredProducts = PRODUCTS.filter((p) => {
    const matchesCategory =
      activeFilter === "All"
        ? true
        : activeFilter === "Men"
          ? p.gender === "Men" || p.gender === "Unisex"
          : activeFilter === "Women"
            ? p.gender === "Women" || p.gender === "Unisex"
            : activeFilter === "Child"
              ? p.gender === "Kids"
              : activeFilter === "Alcoholic"
                ? p.alcoholType === "Alcohol-Based"
                : p.alcoholType === "Alcohol-Free";

    const matchesBrand =
      selectedBrand === "All" ? true : p.brand === selectedBrand;

    const lowestPrice = Math.min(
      ...p.sizes.map((s) => s.discountPrice ?? s.price)
    );
    const matchesPrice = lowestPrice <= maxPrice;

    return matchesCategory && matchesBrand && matchesPrice;
  });

  function openOptionsModal(product: Product) {
    setSelectedProduct(product);
    const firstInStock =
      product.sizes.find((s) => s.inStock) || product.sizes[0];
    setSelectedSize(firstInStock.label);
  }

  function jumpToFilter(filter: CategoryFilter, brand = "All") {
    setActiveFilter(filter);
    setSelectedBrand(brand);
    document.getElementById("shop")?.scrollIntoView({ behavior: "smooth" });
  }

  return (
    <main className="flex-1 bg-[#FFF6E8] text-[#3E2A1F] flex flex-col">
      {/* 1. DESERT SAND HERO SLIDESHOW */}
      <section className="bg-[#3E2A1F] text-[#FFF6E8] border-b-2 border-[#D9A870]/50 px-6 py-14 md:py-20">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div key={slideIndex} className="lg:col-span-7 animate-fade-slide-up">
            <span className="inline-block bg-[#6B4426] border border-[#D9A870] text-[#F4D9B6] text-[11px] uppercase tracking-[0.2em] px-4 py-1 rounded-full mb-4">
              {currentSlide.eyebrow}
            </span>
            <h1 className="font-serif text-4xl sm:text-5xl font-bold text-[#FFF6E8] leading-tight mb-3">
              {currentSlide.title}
            </h1>
            <p className="text-sm md:text-base text-[#F4D9B6]/90 max-w-xl mb-5">
              {currentSlide.subtitle}
            </p>
            <div className="flex flex-wrap items-center gap-4 mb-7">
              <span className="text-xl font-bold text-[#D9A870]">
                {currentSlide.priceRange}
              </span>
              <span className="text-xs border border-[#A0673A] bg-[#6B4426]/60 px-3 py-1 rounded-full text-[#FFF6E8]">
                {currentSlide.badge}
              </span>
            </div>
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => {
                  const prod = PRODUCTS.find(
                    (p) => p.id === currentSlide.productId
                  );
                  if (prod) openOptionsModal(prod);
                }}
                className="bg-[#D9A870] text-[#3E2A1F] px-7 py-3 rounded-full text-xs uppercase tracking-[0.15em] font-bold hover:bg-[#F4D9B6] transition cursor-pointer"
              >
                Select Size &amp; Order
              </button>
              <a
                href="#shop"
                className="border border-[#F4D9B6]/70 text-[#FFF6E8] px-7 py-3 rounded-full text-xs uppercase tracking-[0.15em] hover:border-[#D9A870] hover:text-[#D9A870] transition"
              >
                Browse All Perfumes
              </a>
            </div>
          </div>

          {/* Right Slide Card & Controls */}
          <div className="lg:col-span-5">
            <div className="bg-[#6B4426] border border-[#D9A870]/55 rounded-2xl p-6 text-center shadow-2xl">
              <div className="h-52 rounded-xl bg-[#3E2A1F] border border-[#A0673A]/60 flex flex-col items-center justify-center p-5 mb-4">
                <p className="text-[10px] uppercase tracking-[0.26em] text-[#D9A870] mb-1">
                  Slide {slideIndex + 1} of {HERO_SLIDES.length}
                </p>
                <p className="font-serif text-2xl text-[#FFF6E8]">
                  {currentSlide.title}
                </p>
                <p className="text-xs text-[#D9A870] mt-2 font-semibold">
                  {currentSlide.priceRange}
                </p>
              </div>
              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={() =>
                    setSlideIndex(
                      (prev) =>
                        (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length
                    )
                  }
                  className="text-xs font-semibold text-[#F4D9B6] hover:text-[#FFF6E8] px-2 py-1 cursor-pointer"
                >
                  ← Prev
                </button>
                <div className="flex gap-2">
                  {HERO_SLIDES.map((_, i) => (
                    <button
                      key={i}
                      type="button"
                      aria-label={`Slide ${i + 1}`}
                      onClick={() => setSlideIndex(i)}
                      className={`h-2 rounded-full transition-all cursor-pointer ${
                        i === slideIndex
                          ? "w-7 bg-[#D9A870]"
                          : "w-2 bg-[#F4D9B6]/45"
                      }`}
                    />
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setSlideIndex((prev) => (prev + 1) % HERO_SLIDES.length)
                  }
                  className="text-xs font-semibold text-[#F4D9B6] hover:text-[#FFF6E8] px-2 py-1 cursor-pointer"
                >
                  Next →
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. COLLECTIONS (Men, Women, Child) + POPULAR BRANDS IN BANGLADESH */}
      <section
        id="collections"
        className="px-6 py-14 bg-[#F4D9B6] border-b border-[#D9A870]"
      >
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-10">
            <p className="text-xs uppercase tracking-[0.22em] text-[#A0673A] font-bold mb-1">
              Curated For Bangladesh
            </p>
            <h2 className="font-serif text-2xl md:text-3xl font-bold text-[#3E2A1F]">
              Collections &amp; Popular Perfume Brands
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
            {[
              {
                title: "Men's Collection",
                filter: "Men" as CategoryFilter,
                desc: "Armaf, Rasasi, Lattafa & Ajmal woody and fresh signatures.",
              },
              {
                title: "Women's Collection",
                filter: "Women" as CategoryFilter,
                desc: "Lattafa Yara, Al-Rehab Choco Musk, floral & warm amber blends.",
              },
              {
                title: "Child Collection",
                filter: "Child" as CategoryFilter,
                desc: "100% alcohol-free gentle mists & roll-ons safe for kids.",
              },
            ].map((col) => (
              <div
                key={col.title}
                className="bg-[#FFF6E8] border border-[#D9A870] rounded-2xl p-6 text-center shadow-sm hover:border-[#3E2A1F] transition"
              >
                <h3 className="font-serif text-xl font-bold text-[#3E2A1F] mb-2">
                  {col.title}
                </h3>
                <p className="text-xs text-[#6B4426] mb-5">{col.desc}</p>
                <button
                  type="button"
                  onClick={() => jumpToFilter(col.filter)}
                  className="bg-[#3E2A1F] text-[#FFF6E8] px-6 py-2 rounded-full text-xs uppercase tracking-wider font-semibold hover:bg-[#6B4426] transition cursor-pointer"
                >
                  Browse {col.filter} →
                </button>
              </div>
            ))}
          </div>

          {/* Bangladeshi Market Brands with Price Ranges */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {BD_BRANDS.map((b) => (
              <button
                key={b.name}
                type="button"
                onClick={() => jumpToFilter("All", b.name)}
                className={`text-left rounded-xl p-4 border transition cursor-pointer ${
                  selectedBrand === b.name
                    ? "bg-[#3E2A1F] text-[#FFF6E8] border-[#3E2A1F]"
                    : "bg-[#FFF6E8] text-[#3E2A1F] border-[#D9A870] hover:border-[#A0673A]"
                }`}
              >
                <p className="font-serif font-bold text-base">{b.name}</p>
                <p
                  className={`text-[11px] mt-0.5 ${
                    selectedBrand === b.name
                      ? "text-[#F4D9B6]"
                      : "text-[#6B4426]"
                  }`}
                >
                  {b.specialty}
                </p>
                <p
                  className={`text-xs font-bold mt-2 ${
                    selectedBrand === b.name
                      ? "text-[#D9A870]"
                      : "text-[#A0673A]"
                  }`}
                >
                  {b.range}
                </p>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 3. CATEGORIES + BRAND + PRICE RANGE FILTER & SHOP GRID */}
      <section id="categories" className="px-6 py-14 bg-[#FFF6E8]">
        <div id="shop" className="max-w-7xl mx-auto">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-6">
            <div>
              <h2 className="font-serif text-2xl md:text-3xl font-bold text-[#3E2A1F]">
                Shop Perfumes ({filteredProducts.length})
              </h2>
              <p className="text-xs text-[#6B4426] mt-1">
                Category: <strong>{activeFilter}</strong> · Brand:{" "}
                <strong>{selectedBrand}</strong> · Up to{" "}
                <strong>{formatBDT(maxPrice)}</strong>
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {FILTER_TABS.map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setActiveFilter(tab)}
                  className={`px-4 py-2 rounded-full text-xs uppercase tracking-wider font-semibold border transition cursor-pointer ${
                    activeFilter === tab
                      ? "bg-[#3E2A1F] text-[#FFF6E8] border-[#3E2A1F]"
                      : "bg-[#F4D9B6]/70 text-[#3E2A1F] border-[#D9A870] hover:border-[#3E2A1F]"
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          {/* Brand & Price Range Bar */}
          <div className="bg-[#F4D9B6]/60 border border-[#D9A870] rounded-xl p-4 mb-8 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-2 text-xs">
              <span className="font-semibold text-[#3E2A1F]">Brand:</span>
              <select
                value={selectedBrand}
                onChange={(e) => setSelectedBrand(e.target.value)}
                className="bg-[#FFF6E8] border border-[#A0673A]/60 rounded-full px-3 py-1.5 text-xs text-[#3E2A1F]"
              >
                <option value="All">All Brands</option>
                {BD_BRANDS.map((b) => (
                  <option key={b.name} value={b.name}>
                    {b.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-3 text-xs">
              <label
                htmlFor="price-range"
                className="font-semibold text-[#3E2A1F]"
              >
                Max Starting Price: {formatBDT(maxPrice)}
              </label>
              <input
                id="price-range"
                type="range"
                min={500}
                max={6000}
                step={250}
                value={maxPrice}
                onChange={(e) => setMaxPrice(Number(e.target.value))}
                className="accent-[#3E2A1F] cursor-pointer"
              />
            </div>

            {(activeFilter !== "All" ||
              selectedBrand !== "All" ||
              maxPrice < 6000) && (
              <button
                type="button"
                onClick={() => {
                  setActiveFilter("All");
                  setSelectedBrand("All");
                  setMaxPrice(6000);
                }}
                className="text-xs font-bold text-[#A0673A] underline cursor-pointer"
              >
                Reset Filters
              </button>
            )}
          </div>

          {/* Product Grid */}
          {filteredProducts.length === 0 ? (
            <div className="text-center py-14 bg-[#F4D9B6]/40 border border-[#D9A870] rounded-xl">
              <p className="text-sm text-[#6B4426] mb-3">
                No perfumes match this exact filter combination.
              </p>
              <button
                type="button"
                onClick={() => {
                  setActiveFilter("All");
                  setSelectedBrand("All");
                  setMaxPrice(6000);
                }}
                className="bg-[#3E2A1F] text-[#FFF6E8] px-5 py-2 rounded-full text-xs uppercase font-semibold cursor-pointer"
              >
                Show All Perfumes
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {filteredProducts.map((product) => {
                const discount = getDiscountPercent(product);
                return (
                  <div
                    key={product.id}
                    className="border border-[#D9A870] rounded-2xl bg-[#FFF6E8] overflow-hidden flex flex-col justify-between shadow-sm hover:shadow-md hover:border-[#A0673A] transition"
                  >
                    <div>
                      <div className="relative h-48 bg-[#3E2A1F] flex flex-col items-center justify-center p-4 text-center">
                        {discount && (
                          <span className="absolute top-3 left-3 bg-[#D9A870] text-[#3E2A1F] text-[11px] font-bold px-2.5 py-0.5 rounded-full">
                            -{discount}%
                          </span>
                        )}
                        <button
                          type="button"
                          onClick={() =>
                            toggleWishlist(product.id, product.name)
                          }
                          className="absolute top-3 right-3 text-[11px] bg-[#6B4426] text-[#FFF6E8] px-2.5 py-0.5 rounded-full hover:bg-[#D9A870] hover:text-[#3E2A1F] transition cursor-pointer"
                        >
                          {isInWishlist(product.id) ? "Saved" : "Save"}
                        </button>
                        <span className="text-[10px] uppercase tracking-[0.2em] text-[#D9A870]">
                          {product.brand}
                        </span>
                        <p className="font-serif text-lg text-[#FFF6E8] mt-1">
                          {product.name}
                        </p>
                        <span className="mt-2 text-[10px] text-[#F4D9B6]/80">
                          {product.alcoholType} · {product.gender}
                        </span>
                      </div>

                      <div className="p-4 text-center">
                        <p className="text-[11px] text-[#6B4426] mb-1">
                          {product.category}
                        </p>
                        <h3 className="font-serif text-base font-semibold text-[#3E2A1F] mb-1">
                          {product.name}
                        </h3>
                        <p className="text-sm font-bold text-[#A0673A]">
                          {getPriceRange(product)}
                        </p>
                      </div>
                    </div>

                    <div className="px-4 pb-4">
                      <button
                        type="button"
                        onClick={() => openOptionsModal(product)}
                        className="w-full bg-[#3E2A1F] text-[#FFF6E8] py-2.5 rounded-full text-xs uppercase tracking-wider font-semibold hover:bg-[#6B4426] transition cursor-pointer"
                      >
                        Select Options
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* SELECT OPTIONS MODAL */}
      {selectedProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#3E2A1F]/60 px-4 animate-fade-in">
          <div className="w-full max-w-md bg-[#FFF6E8] border-2 border-[#D9A870] rounded-2xl p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-4 mb-3">
              <div>
                <p className="text-[10px] uppercase tracking-[0.2em] text-[#A0673A] font-bold">
                  {selectedProduct.brand} · {selectedProduct.alcoholType}
                </p>
                <h3 className="font-serif text-2xl font-bold text-[#3E2A1F]">
                  {selectedProduct.name}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedProduct(null)}
                className="text-sm text-[#6B4426] hover:text-[#3E2A1F] cursor-pointer"
              >
                ✕
              </button>
            </div>

            <p className="text-xs text-[#6B4426] leading-relaxed mb-4">
              {selectedProduct.description}
            </p>

            <div className="bg-[#F4D9B6]/60 border border-[#D9A870] rounded-xl p-3 text-xs space-y-1 mb-4 text-[#3E2A1F]">
              <p><strong>Top:</strong> {selectedProduct.notes.top.join(", ")}</p>
              <p><strong>Middle:</strong> {selectedProduct.notes.middle.join(", ")}</p>
              <p><strong>Base:</strong> {selectedProduct.notes.base.join(", ")}</p>
            </div>

            <p className="text-xs font-bold uppercase tracking-wider text-[#3E2A1F] mb-2">
              Select Size
            </p>
            <div className="grid grid-cols-3 gap-2 mb-5">
              {selectedProduct.sizes.map((s) => (
                <button
                  key={s.label}
                  type="button"
                  disabled={!s.inStock}
                  onClick={() => setSelectedSize(s.label)}
                  className={`py-2 px-2 rounded-xl border text-xs font-semibold transition cursor-pointer ${
                    selectedSize === s.label
                      ? "bg-[#3E2A1F] text-[#FFF6E8] border-[#3E2A1F]"
                      : "bg-[#F4D9B6]/60 text-[#3E2A1F] border-[#D9A870]"
                  }`}
                >
                  <div>{s.label}</div>
                  <div className="text-[11px] font-normal">
                    {formatBDT(s.discountPrice ?? s.price)}
                  </div>
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => {
                addToCart(selectedProduct, selectedSize, 1);
                setSelectedProduct(null);
              }}
              className="w-full bg-[#3E2A1F] text-[#FFF6E8] py-3 rounded-full text-xs uppercase tracking-[0.15em] font-bold hover:bg-[#6B4426] transition cursor-pointer"
            >
              Add {selectedSize} to Cart
            </button>
          </div>
        </div>
      )}

      <Footer />
    </main>
  );
}