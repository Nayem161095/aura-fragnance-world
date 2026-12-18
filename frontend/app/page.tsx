"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  BD_BRANDS,
  EDITORIAL_IMAGES,
  HeroSlide,
  Product,
  formatBDT,
  getAllProducts,
  getHeroSlides,
} from "@/lib/products";
import { useStore } from "@/context/StoreContext";

const TESTIMONIALS = [
  {
    name: "Nusrat J.",
    city: "Dhaka",
    text: "Aura Fragrance World is pure luxury. My Lattafa Yara and Khamrah arrived sealed with hologram codes and lasted all evening.",
  },
  {
    name: "Tanvir A.",
    city: "Chattogram",
    text: "The Surrati Golden Sand and Ajmal Misk Rijali are 100% authentic alcohol-free oils. Best attar quality I have ordered online in BD.",
  },
  {
    name: "Farhan K.",
    city: "Sylhet",
    text: "Fast delivery, secure packaging, and the Order Later cart option made gifting so easy. Found my signature Armaf scent here.",
  },
];

function HomeContent() {
  const searchParams = useSearchParams();
  const { addToCart, toggleWishlist, isWishlisted, setCartOpen } = useStore();

  const [products, setProducts] = useState<Product[]>([]);
  const [slides, setSlides] = useState<HeroSlide[]>([]);
  const [activeSlide, setActiveSlide] = useState(0);
  const [heroPaused, setHeroPaused] = useState(false);

  // Filters
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [selectedBrand, setSelectedBrand] = useState<string>("All");
  const [maxPrice, setMaxPrice] = useState<number>(10000);
  const [sortBy, setSortBy] = useState<string>("featured");
  const [searchTerm, setSearchTerm] = useState<string>("");

  // Newsletter & toast
  const [newsletterEmail, setNewsletterEmail] = useState("");
  const [newsletterSaved, setNewsletterSaved] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    setProducts(getAllProducts());
    setSlides(getHeroSlides());

    const syncCatalog = () => setProducts(getAllProducts());
    const syncBanners = () => setSlides(getHeroSlides());
    window.addEventListener("afw-catalog-updated", syncCatalog);
    window.addEventListener("afw-banners-updated", syncBanners);
    return () => {
      window.removeEventListener("afw-catalog-updated", syncCatalog);
      window.removeEventListener("afw-banners-updated", syncBanners);
    };
  }, []);

  useEffect(() => {
    const cat = searchParams?.get("category");
    const brand = searchParams?.get("brand");
    const search = searchParams?.get("search");
    if (cat) setSelectedCategory(cat);
    if (brand) setSelectedBrand(brand);
    if (search !== null && search !== undefined) setSearchTerm(search);
  }, [searchParams]);

  // Auto-advance full-width slideshow every 5.5s (pauses on hover)
  useEffect(() => {
    if (slides.length <= 1 || heroPaused) return;
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % slides.length);
    }, 5500);
    return () => clearInterval(timer);
  }, [slides.length, heroPaused]);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2600);
  };

  const filteredProducts = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    const list = products.filter((p) => {
      const lowestPrice = Math.min(
        ...p.sizes.map((s) => s.discountPrice ?? s.price)
      );
      if (lowestPrice > maxPrice) return false;

      if (selectedBrand !== "All" && p.brand !== selectedBrand) return false;

      if (selectedCategory === "Men" && p.gender !== "Men" && p.category !== "Men") {
        return false;
      }
      if (
        selectedCategory === "Women" &&
        p.gender !== "Women" &&
        p.category !== "Women"
      ) {
        return false;
      }
      if (
        (selectedCategory === "Halal" ||
          selectedCategory === "Halal / Non-Alcoholic") &&
        p.alcoholType !== "Non-Alcoholic"
      ) {
        return false;
      }
      if (
        selectedCategory === "Alcohol-Based" &&
        p.alcoholType !== "Alcohol-Based"
      ) {
        return false;
      }

      if (q) {
        const hay = [
          p.name,
          p.brand,
          p.category,
          p.alcoholType,
          ...p.notes.top,
          ...p.notes.middle,
          ...p.notes.base,
        ]
          .join(" ")
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (sortBy === "price-asc") {
      return [...list].sort(
        (a, b) =>
          Math.min(...a.sizes.map((s) => s.discountPrice ?? s.price)) -
          Math.min(...b.sizes.map((s) => s.discountPrice ?? s.price))
      );
    }
    if (sortBy === "price-desc") {
      return [...list].sort(
        (a, b) =>
          Math.min(...b.sizes.map((s) => s.discountPrice ?? s.price)) -
          Math.min(...a.sizes.map((s) => s.discountPrice ?? s.price))
      );
    }
    if (sortBy === "rating") {
      return [...list].sort((a, b) => b.rating - a.rating);
    }
    return list;
  }, [products, selectedCategory, selectedBrand, maxPrice, sortBy, searchTerm]);

  const currentSlide = slides[activeSlide] || slides[0];

  const handleQuickAdd = (p: Product) => {
    const defaultSize = p.sizes[0];
    addToCart(
      p,
      defaultSize.size,
      defaultSize.discountPrice ?? defaultSize.price,
      1
    );
    showToast(`Added ${p.name} (${defaultSize.size}) to bag.`);
  };

  const jumpToCollection = (cat: string) => {
    setSelectedCategory(cat);
    setSelectedBrand("All");
    document.getElementById("catalog")?.scrollIntoView({ behavior: "smooth" });
  };

  const handleNewsletter = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail.trim()) return;
    try {
      const prev = JSON.parse(localStorage.getItem("afw_newsletter") || "[]");
      prev.push({ email: newsletterEmail.trim(), date: new Date().toISOString() });
      localStorage.setItem("afw_newsletter", JSON.stringify(prev));
    } catch {}
    setNewsletterEmail("");
    setNewsletterSaved(true);
    setTimeout(() => setNewsletterSaved(false), 3500);
  };

  return (
    <main className="flex-1 bg-[#FDFBF9] text-[#2A181B]">
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 rounded-xl bg-[#4A0E17] text-[#FDFBF9] border border-[#D4AF8F] px-5 py-3 text-xs font-medium shadow-2xl flex items-center gap-3">
          <span>{toast}</span>
          <button
            type="button"
            onClick={() => setCartOpen(true)}
            className="underline text-[#D4AF8F] font-semibold cursor-pointer"
          >
            View Bag
          </button>
        </div>
      )}

      {/* 1. FULL-WIDTH LUXURY HERO SLIDESHOW */}
      {slides.length > 0 && currentSlide && (
        <section
          className="relative w-full overflow-hidden bg-[#24060B] border-b border-[#E6D5CC]"
          onMouseEnter={() => setHeroPaused(true)}
          onMouseLeave={() => setHeroPaused(false)}
        >
          {/* Full-Bleed Slide Canvas */}
          <div className="relative w-full min-h-[520px] sm:min-h-[580px] lg:min-h-[630px] flex items-center">
            {slides.map((slide, idx) => {
              const isActive = idx === activeSlide;
              return (
                <div
                  key={slide.id}
                  aria-hidden={!isActive}
                  className={`absolute inset-0 transition-opacity duration-700 ease-in-out ${
                    isActive ? "opacity-100 z-10" : "opacity-0 z-0 pointer-events-none"
                  }`}
                >
                  {/* Ambient Full-Bleed Backdrop */}
                  <img
                    src={slide.image}
                    alt=""
                    className="absolute inset-0 w-full h-full object-cover scale-110 blur-xl opacity-35"
                  />

                  {/* Full-Height Right Editorial Visual */}
                  <div className="absolute inset-y-0 right-0 w-full lg:w-[62%] overflow-hidden">
                    <img
                      src={slide.image}
                      alt={slide.title}
                      className="w-full h-full object-cover object-center transition-transform duration-[6000ms] ease-out scale-105"
                    />
                  </div>

                  {/* Seamless Burgundy Editorial Gradient Overlay */}
                  <div className="absolute inset-0 bg-gradient-to-r from-[#24060B] via-[#24060B]/90 lg:via-[#24060B]/75 to-[#24060B]/25" />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#24060B]/75 via-transparent to-[#24060B]/20" />
                </div>
              );
            })}

            {/* Foreground Editorial Content */}
            <div className="relative z-20 w-full max-w-7xl mx-auto px-6 sm:px-10 lg:px-14 py-16 sm:py-20">
              <div
                key={currentSlide.id}
                className="max-w-xl space-y-5 animate-fade-slide-up"
              >
                <p className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.26em] text-[#D4AF8F] font-semibold">
                  <span className="h-[1px] w-6 bg-[#D4AF8F]" />
                  {currentSlide.eyebrow}
                </p>

                <h1 className="font-serif text-4xl sm:text-5xl lg:text-[58px] leading-[1.06] text-[#FDFBF9] font-medium">
                  {currentSlide.title}
                </h1>

                <p className="text-sm sm:text-base text-[#FDFBF9]/85 leading-relaxed max-w-lg">
                  {currentSlide.subtitle}
                </p>

                <p className="text-sm sm:text-base font-semibold text-[#D4AF8F] tracking-wide">
                  {currentSlide.priceNote}
                </p>

                <div className="flex flex-wrap items-center gap-3.5 pt-2">
                  <Link
                    href={`/products/${currentSlide.productId}`}
                    className="rounded-sm bg-[#FDFBF9] text-[#4A0E17] px-7 py-3.5 text-[11px] uppercase tracking-[0.2em] font-semibold hover:bg-[#D4AF8F] hover:text-[#24060B] transition shadow-lg"
                  >
                    {currentSlide.ctaLabel}
                  </Link>
                  <a
                    href="#catalog"
                    className="rounded-sm border border-[#FDFBF9]/50 text-[#FDFBF9] px-6 py-3.5 text-[11px] uppercase tracking-[0.2em] font-semibold hover:bg-[#FDFBF9]/15 transition backdrop-blur-xs"
                  >
                    Browse All Perfumes
                  </a>
                </div>
              </div>
            </div>

            {/* Left / Right Full-Hero Arrow Controls */}
            {slides.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() =>
                    setActiveSlide(
                      (prev) => (prev - 1 + slides.length) % slides.length
                    )
                  }
                  aria-label="Previous slide"
                  className="hidden sm:flex absolute left-4 lg:left-6 top-1/2 -translate-y-1/2 z-30 h-11 w-11 rounded-full bg-[#24060B]/55 hover:bg-[#4A0E17] text-[#FDFBF9] border border-[#FDFBF9]/25 items-center justify-center text-xl backdrop-blur-sm transition cursor-pointer"
                >
                  ‹
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setActiveSlide((prev) => (prev + 1) % slides.length)
                  }
                  aria-label="Next slide"
                  className="hidden sm:flex absolute right-4 lg:right-6 top-1/2 -translate-y-1/2 z-30 h-11 w-11 rounded-full bg-[#24060B]/55 hover:bg-[#4A0E17] text-[#FDFBF9] border border-[#FDFBF9]/25 items-center justify-center text-xl backdrop-blur-sm transition cursor-pointer"
                >
                  ›
                </button>
              </>
            )}

            {/* Bottom Slide Indicators & Counter */}
            {slides.length > 1 && (
              <div className="absolute bottom-6 inset-x-0 z-30">
                <div className="max-w-7xl mx-auto px-6 sm:px-10 lg:px-14 flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    {slides.map((s, idx) => (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => setActiveSlide(idx)}
                        aria-label={`Go to slide ${idx + 1}`}
                        className={`h-1.5 rounded-full transition-all cursor-pointer ${
                          idx === activeSlide
                            ? "w-10 bg-[#D4AF8F]"
                            : "w-3 bg-[#FDFBF9]/40 hover:bg-[#FDFBF9]/70"
                        }`}
                      />
                    ))}
                  </div>
                  <div className="flex items-center gap-3 text-[11px] uppercase tracking-[0.2em] text-[#FDFBF9]/80 font-medium">
                    <span>
                      0{activeSlide + 1} / 0{slides.length}
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* 4-Item Trust Strip */}
          <div className="border-t border-[#E6D5CC] bg-[#FDFBF9]">
            <div className="max-w-7xl mx-auto px-6 py-4 grid grid-cols-2 md:grid-cols-4 gap-4 text-center text-[11px] uppercase tracking-[0.14em] text-[#4A0E17] font-medium">
              <div>✦ 100% Authentic Bottles</div>
              <div>✦ Long Lasting Performance</div>
              <div>✦ Halal &amp; Alcohol-Based</div>
              <div>✦ COD &amp; SSLCOMMERZ BD</div>
            </div>
          </div>
        </section>
      )}

      {/* 2. SHOP BY COLLECTION */}
      <section className="max-w-7xl mx-auto px-6 py-16">
        <div className="text-center mb-10">
          <p className="text-[11px] uppercase tracking-[0.26em] text-[#6E5659]">
            Curated Categories
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl text-[#2A181B] mt-1">
            Shop by Collection
          </h2>
          <div className="w-12 h-0.5 bg-[#C99A96] mx-auto mt-3" />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[
            {
              title: "Men's Collection",
              sub: "Bold, smoky & aquatic signatures",
              cat: "Men",
              bg: "bg-[#4A0E17]",
              img: "https://setaracosmetics.it/cdn/shop/files/armaf-club-de-nuit-intense-man-fragrance-notes-sunset_jpg.jpg?v=1787411252&width=1946",
            },
            {
              title: "Women's Collection",
              sub: "Creamy vanilla, rose & florals",
              cat: "Women",
              bg: "bg-[#9E6B68]",
              img: "https://static-01.daraz.com.bd/p/775df2507adbc8e9b783b51d7458f41a.jpg",
            },
            {
              title: "Halal / Non-Alcoholic",
              sub: "100% alcohol-free pure attars",
              cat: "Halal",
              bg: "bg-[#3B1820]",
              img: "https://iconicperfumes.co.uk/cdn/shop/files/GoldenSandRollOn41_2x-100.jpg?v=1765971963&width=4001",
            },
            {
              title: "Alcohol-Based EDP",
              sub: "High-projection luxury sprays",
              cat: "Alcohol-Based",
              bg: "bg-[#6B3A2E]",
              img: "https://swissarabian.com/cdn/shop/files/B0CRZ4YNY1.PT01.jpg?v=1753999338",
            },
          ].map((col) => (
            <button
              key={col.cat}
              type="button"
              onClick={() => jumpToCollection(col.cat)}
              className="group relative h-56 rounded-xl overflow-hidden text-left shadow-sm border border-[#E6D5CC] cursor-pointer"
            >
              <img
                src={col.img}
                alt={col.title}
                className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition duration-500"
              />
              <div
                className={`absolute inset-0 ${col.bg}/75 group-hover:${col.bg}/65 transition`}
              />
              <div className="relative h-full p-6 flex flex-col justify-between text-[#FDFBF9]">
                <div>
                  <h3 className="font-serif text-xl font-medium">{col.title}</h3>
                  <p className="text-xs text-[#FDFBF9]/85 mt-1">{col.sub}</p>
                </div>
                <span className="inline-block w-fit border border-[#FDFBF9]/60 px-4 py-1.5 text-[10px] uppercase tracking-[0.2em] group-hover:bg-[#FDFBF9] group-hover:text-[#4A0E17] transition">
                  Shop Now
                </span>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* 3. FEATURED FRAGRANCES & FULL FILTERABLE CATALOG */}
      <section id="catalog" className="bg-[#F8F1EC]/65 border-y border-[#E6D5CC] py-16">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-10">
            <p className="text-[11px] uppercase tracking-[0.26em] text-[#6E5659]">
              Authentic Bangladesh Catalog
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl text-[#2A181B] mt-1">
              Featured Fragrances
            </h2>
            <div className="w-12 h-0.5 bg-[#C99A96] mx-auto mt-3" />
          </div>

          {/* Filter Bar */}
          <div className="rounded-2xl bg-[#FDFBF9] border border-[#E6D5CC] p-5 mb-8 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap gap-2">
                {[
                  { label: "All", val: "All" },
                  { label: "Men", val: "Men" },
                  { label: "Women", val: "Women" },
                  { label: "Halal / Non-Alcoholic", val: "Halal" },
                  { label: "Alcohol-Based", val: "Alcohol-Based" },
                ].map((c) => (
                  <button
                    key={c.val}
                    type="button"
                    onClick={() => setSelectedCategory(c.val)}
                    className={`rounded-full px-4 py-1.5 text-xs font-medium transition cursor-pointer ${
                      selectedCategory === c.val
                        ? "bg-[#4A0E17] text-[#FDFBF9]"
                        : "bg-[#F8F1EC] text-[#2A181B] border border-[#E6D5CC] hover:border-[#4A0E17]"
                    }`}
                  >
                    {c.label}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-4 text-xs">
                <label className="flex items-center gap-2 text-[#6E5659]">
                  <span>Up to {formatBDT(maxPrice)}</span>
                  <input
                    type="range"
                    min={300}
                    max={10000}
                    step={100}
                    value={maxPrice}
                    onChange={(e) => setMaxPrice(Number(e.target.value))}
                    className="accent-[#4A0E17] w-28"
                  />
                </label>

                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="rounded-lg border border-[#E6D5CC] bg-white px-3 py-1.5 text-xs text-[#2A181B] focus:outline-none focus:border-[#4A0E17]"
                >
                  <option value="featured">Sort: Featured</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                  <option value="rating">Highest Rated</option>
                </select>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#E6D5CC]/60 text-xs text-[#6E5659]">
              <span>
                Showing{" "}
                <strong className="text-[#4A0E17]">{filteredProducts.length}</strong>{" "}
                authentic fragrances
                {selectedBrand !== "All" && ` · Brand: ${selectedBrand}`}
                {searchTerm && ` · Search: "${searchTerm}"`}
              </span>
              {(selectedCategory !== "All" ||
                selectedBrand !== "All" ||
                searchTerm ||
                maxPrice < 10000) && (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCategory("All");
                    setSelectedBrand("All");
                    setSearchTerm("");
                    setMaxPrice(10000);
                  }}
                  className="text-[#4A0E17] font-semibold underline cursor-pointer"
                >
                  Reset Filters
                </button>
              )}
            </div>
          </div>

          {/* Clean 4-Column Product Grid */}
          {filteredProducts.length === 0 ? (
            <div className="rounded-2xl bg-[#FDFBF9] border border-[#E6D5CC] p-12 text-center">
              <p className="font-serif text-xl text-[#4A0E17]">
                No fragrances match your filters
              </p>
              <p className="text-xs text-[#6E5659] mt-2">
                Try clearing filters or increasing your price range.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {filteredProducts.map((p) => {
                const prices = p.sizes.map((s) => s.discountPrice ?? s.price);
                const minP = Math.min(...prices);
                const maxP = Math.max(...prices);
                const saved = isWishlisted(p.id);

                return (
                  <article
                    key={p.id}
                    className="group rounded-xl bg-white border border-[#E6D5CC] hover:border-[#C99A96] hover:shadow-lg transition flex flex-col overflow-hidden"
                  >
                    <div className="relative aspect-square bg-[#FAF5F0] overflow-hidden">
                      <Link href={`/products/${p.id}`} className="block w-full h-full">
                        <img
                          src={p.image}
                          alt={p.name}
                          className="w-full h-full object-contain p-5 group-hover:scale-105 transition duration-500"
                        />
                      </Link>
                      {p.badge && (
                        <span className="absolute top-3 left-3 rounded-sm bg-[#4A0E17] text-[#FDFBF9] px-2.5 py-0.5 text-[10px] uppercase tracking-wider font-semibold">
                          {p.badge}
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={() => toggleWishlist(p.id)}
                        aria-label="Save to wishlist"
                        className={`absolute top-2.5 right-2.5 h-8 w-8 rounded-full bg-white/95 border border-[#E6D5CC] flex items-center justify-center text-sm transition cursor-pointer ${
                          saved ? "text-[#4A0E17]" : "text-[#6E5659] hover:text-[#4A0E17]"
                        }`}
                      >
                        {saved ? "♥" : "♡"}
                      </button>
                    </div>

                    <div className="p-5 flex-1 flex flex-col text-center">
                      <p className="text-[10px] uppercase tracking-[0.16em] text-[#6E5659]">
                        {p.brand} ·{" "}
                        {p.alcoholType === "Non-Alcoholic" ? "Halal" : p.gender}
                      </p>
                      <Link
                        href={`/products/${p.id}`}
                        className="mt-1.5 font-serif text-[15px] font-semibold text-[#2A181B] group-hover:text-[#4A0E17] transition line-clamp-2 min-h-[42px]"
                      >
                        {p.name}
                      </Link>
                      <p className="mt-1.5 text-sm font-bold text-[#4A0E17]">
                        {minP === maxP
                          ? formatBDT(minP)
                          : `${formatBDT(minP)} – ${formatBDT(maxP)}`}
                      </p>

                      <div className="mt-auto pt-4">
                        <button
                          type="button"
                          onClick={() => handleQuickAdd(p)}
                          className="w-full rounded-sm bg-[#4A0E17] text-[#FDFBF9] py-2.5 text-[11px] uppercase tracking-[0.16em] font-semibold hover:bg-[#6B1D2B] transition cursor-pointer"
                        >
                          Add to Cart
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* 4. OUR STORY / HERITAGE SECTION */}
      <section className="max-w-7xl mx-auto px-6 py-16 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-5 space-y-4">
          <p className="text-[11px] uppercase tracking-[0.26em] text-[#6E5659]">
            Our Story
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl text-[#2A181B] leading-tight">
            The art of fine fragrance is our heritage.
          </h2>
          <p className="text-sm text-[#6E5659] leading-relaxed">
            At Aura Fragrance World, every bottle is sourced directly from trusted UAE
            and Arabian perfumery houses — bringing authentic Eau de Parfum sprays and
            100% alcohol-free Halal attars to fragrance lovers across Bangladesh.
          </p>
          <div className="pt-2">
            <Link
              href="/contact"
              className="inline-block rounded-sm bg-[#4A0E17] text-[#FDFBF9] px-7 py-3 text-[11px] uppercase tracking-[0.2em] font-semibold hover:bg-[#6B1D2B] transition"
            >
              Discover Our Craft
            </Link>
          </div>
        </div>
        <div className="lg:col-span-7">
          <div className="rounded-2xl overflow-hidden border border-[#E6D5CC] shadow-md aspect-[16/10] bg-[#F8F1EC]">
            <img
              src={EDITORIAL_IMAGES.candleHero}
              alt="Fine perfume craftsmanship"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* 5. 20% OFF BURGUNDY PROMO BANNER */}
      <section className="max-w-7xl mx-auto px-6 pb-16">
        <div className="rounded-2xl bg-[#4A0E17] text-[#FDFBF9] px-8 py-10 flex flex-col md:flex-row items-center justify-between gap-6 shadow-lg">
          <div className="flex flex-col sm:flex-row items-center gap-6 text-center sm:text-left">
            <div className="font-serif text-5xl sm:text-6xl text-[#D4AF8F] leading-none">
              20%{" "}
              <span className="text-xl uppercase tracking-widest block sm:inline">
                Off
              </span>
            </div>
            <div className="border-t sm:border-t-0 sm:border-l border-[#D4AF8F]/35 pt-4 sm:pt-0 sm:pl-6">
              <h3 className="font-serif text-xl sm:text-2xl">
                Because you deserve something exquisite.
              </h3>
              <p className="text-xs text-[#FDFBF9]/80 mt-1">
                Use coupon code <strong className="text-[#D4AF8F]">AURA20</strong> on
                orders over ৳1,000 at checkout.
              </p>
            </div>
          </div>
          <a
            href="#catalog"
            className="shrink-0 rounded-sm bg-[#FDFBF9] text-[#4A0E17] px-7 py-3 text-[11px] uppercase tracking-[0.2em] font-semibold hover:bg-[#F8F1EC] transition"
          >
            Shop the Sale
          </a>
        </div>
      </section>

      {/* 6. BRANDS SHOWCASE */}
      <section id="brands" className="bg-[#F8F1EC]/70 border-y border-[#E6D5CC] py-14">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-8">
            <p className="text-[11px] uppercase tracking-[0.26em] text-[#6E5659]">
              Authorized Houses
            </p>
            <h2 className="font-serif text-3xl text-[#2A181B] mt-1">
              Popular Perfume Brands in Bangladesh
            </h2>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
            {BD_BRANDS.map((b) => (
              <button
                key={b.name}
                type="button"
                onClick={() => {
                  setSelectedBrand(b.name);
                  setSelectedCategory("All");
                  document
                    .getElementById("catalog")
                    ?.scrollIntoView({ behavior: "smooth" });
                }}
                className={`rounded-xl border px-4 py-4 text-left transition cursor-pointer ${
                  selectedBrand === b.name
                    ? "bg-[#4A0E17] text-[#FDFBF9] border-[#4A0E17]"
                    : "bg-[#FDFBF9] text-[#2A181B] border-[#E6D5CC] hover:border-[#4A0E17]"
                }`}
              >
                <p className="font-serif text-base font-semibold">{b.name}</p>
                <p
                  className={`text-[11px] mt-0.5 ${
                    selectedBrand === b.name ? "text-[#D4AF8F]" : "text-[#6E5659]"
                  }`}
                >
                  {b.origin}
                </p>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 7. TESTIMONIALS */}
      <section className="max-w-7xl mx-auto px-6 py-16">
        <div className="text-center mb-10">
          <h2 className="font-serif text-3xl text-[#2A181B]">Loved by Our Clients</h2>
          <div className="w-12 h-0.5 bg-[#C99A96] mx-auto mt-3" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {TESTIMONIALS.map((t) => (
            <div
              key={t.name}
              className="rounded-xl bg-[#F8F1EC] border border-[#E6D5CC] p-6 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="font-serif text-3xl text-[#C99A96] leading-none">
                    &ldquo;
                  </span>
                  <span className="text-xs text-[#B8866B] tracking-widest">★★★★★</span>
                </div>
                <p className="text-sm text-[#2A181B]/90 leading-relaxed">{t.text}</p>
              </div>
              <div className="mt-5 pt-3 border-t border-[#E6D5CC] text-xs">
                <p className="font-semibold text-[#4A0E17]">{t.name}</p>
                <p className="text-[#6E5659]">Verified Buyer · {t.city}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 8. NEWSLETTER STRIP */}
      <section className="bg-[#33080F] text-[#FDFBF9] py-12 px-6">
        <div className="max-w-5xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div>
            <h3 className="font-serif text-2xl sm:text-3xl">
              Stay inspired &amp; be the first to know
            </h3>
            <p className="text-xs text-[#D4AF8F] mt-1">
              Exclusive offers, new Dubai arrivals, and seasonal fragrance guides.
            </p>
          </div>
          <form
            onSubmit={handleNewsletter}
            className="flex w-full md:w-auto max-w-md gap-2"
          >
            <input
              type="email"
              required
              value={newsletterEmail}
              onChange={(e) => setNewsletterEmail(e.target.value)}
              placeholder="Enter your email address"
              className="flex-1 bg-[#FDFBF9] text-[#2A181B] px-4 py-2.5 text-xs rounded-sm focus:outline-none min-w-[220px]"
            />
            <button
              type="submit"
              className="bg-[#4A0E17] border border-[#D4AF8F]/60 text-[#FDFBF9] px-6 py-2.5 text-[11px] uppercase tracking-[0.18em] font-semibold hover:bg-[#6B1D2B] transition cursor-pointer"
            >
              Sign Me Up
            </button>
          </form>
        </div>
        {newsletterSaved && (
          <p className="text-center text-xs text-[#D4AF8F] mt-3">
            Thank you for subscribing to Aura Fragrance World!
          </p>
        )}
      </section>
    </main>
  );
}

export default function HomePage() {
  return (
    <Suspense fallback={<div className="flex-1 bg-[#FDFBF9]" />}>
      <HomeContent />
    </Suspense>
  );
}