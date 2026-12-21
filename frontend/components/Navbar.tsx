"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { useStore } from "@/context/StoreContext";
import { Product, formatBDT, getAllProducts } from "@/lib/products";

export default function Navbar() {
  const { user, logout } = useAuth();
  const { cartCount, wishlist, setCartOpen, settings } = useStore();
  const pathname = usePathname();
  const router = useRouter();

  const [catOpen, setCatOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchFocused, setSearchFocused] = useState(false);
  const [logoError, setLogoError] = useState(false);
  const [catalog, setCatalog] = useState<Product[]>([]);
  const searchRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setCatalog(getAllProducts());
    const onUpdate = () => setCatalog(getAllProducts());
    window.addEventListener("afw-catalog-updated", onUpdate);
    return () => window.removeEventListener("afw-catalog-updated", onUpdate);
  }, []);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setSearchFocused(false);
      }
    }
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  const suggestions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return catalog
      .filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) || (p.gender && p.gender.toLowerCase().includes(q)) || (q === "woman" && p.gender?.toLowerCase() === "women") || (q === "man" && p.gender?.toLowerCase() === "men") ||
          p.alcoholType.toLowerCase().includes(q) ||
          p.notes.top.some((n) => n.toLowerCase().includes(q)) ||
          p.notes.middle.some((n) => n.toLowerCase().includes(q)) ||
          p.notes.base.some((n) => n.toLowerCase().includes(q))
      )
      .slice(0, 6);
  }, [searchQuery, catalog]);

  const handleAuthNav = (target: "login" | "register") => {
    if (pathname === "/login" || pathname === "/register") {
      window.dispatchEvent(new CustomEvent("auth-switch", { detail: target }));
    } else {
      router.push(target === "login" ? "/login" : "/register");
    }
  };

  const handleLogout = async () => {
    await logout();
    router.push("/");
  };

  return (
    <header className="sticky top-0 z-40 bg-[#FDFBF9]/95 backdrop-blur border-b border-[#E6D5CC]">
      {/* Top Announcement Bar */}
      <div className="bg-[#4A0E17] text-[#FDFBF9] text-[10px] sm:text-[11px] uppercase tracking-[0.18em] py-2 px-4 text-center">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-center gap-x-5 gap-y-1">
          <span>
            Complimentary Shipping Over {formatBDT(settings.freeShippingThreshold)}
          </span>
          <span className="hidden sm:inline text-[#D4AF8F]">|</span>
          <span>100% Authentic UAE &amp; Designer Fragrances</span>
          <span className="hidden md:inline text-[#D4AF8F]">|</span>
          <span className="hidden md:inline">Cash on Delivery &amp; SSLCOMMERZ</span>
        </div>
      </div>

      {/* Main Navigation Row */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 sm:h-[74px] flex items-center justify-between gap-4">
        {/* LEFT CORNER: Logo + Single-Line Aura Fragrance World */}
        <div className="flex items-center gap-5 xl:gap-7 min-w-0">
          <Link href="/" className="flex items-center gap-2.5 shrink-0 group">
            {!logoError ? (
              <img
                src="/logo.png"
                alt="Aura Fragrance World Logo"
                onError={() => setLogoError(true)}
                className="h-10 w-10 sm:h-11 sm:w-11 rounded-full object-cover border border-[#D4AF8F] shadow-sm shrink-0 group-hover:scale-105 transition"
              />
            ) : (
              <span className="h-10 w-10 sm:h-11 sm:w-11 rounded-full bg-[#4A0E17] text-[#D4AF8F] border border-[#D4AF8F] flex items-center justify-center font-serif text-sm font-semibold tracking-wider shrink-0 shadow-sm">
                AFW
              </span>
            )}
            <div className="text-left leading-none">
              <span className="block font-serif text-base sm:text-lg xl:text-[20px] tracking-tight text-[#4A0E17] font-semibold whitespace-nowrap">
                Aura Fragrance World
              </span>
              <span className="block text-[8.5px] sm:text-[9px] uppercase tracking-[0.26em] text-[#6E5659] mt-1 font-medium whitespace-nowrap">
                Discover Your Scent
              </span>
            </div>
          </Link>

          {/* Primary Navigation Links */}
          <nav className="hidden lg:flex items-center gap-4 xl:gap-6 text-[11px] uppercase tracking-[0.14em] font-medium text-[#2A181B]">
            <Link
              href="/"
              className="hover:text-[#4A0E17] transition whitespace-nowrap"
            >
              Home
            </Link>

            {/* Categories Dropdown */}
            <div
              className="relative"
              onMouseEnter={() => setCatOpen(true)}
              onMouseLeave={() => setCatOpen(false)}
            >
              <button
                type="button"
                onClick={() => setCatOpen((v) => !v)}
                className="flex items-center gap-1 hover:text-[#4A0E17] transition uppercase whitespace-nowrap cursor-pointer"
              >
                Categories <span className="text-[9px]">▾</span>
              </button>
              {catOpen && (
                <div className="absolute left-0 top-full pt-2 w-56 z-50">
                  <div className="rounded-xl bg-[#FDFBF9] border border-[#E6D5CC] shadow-xl py-2 text-xs tracking-normal normal-case">
                    <Link
                      href="/?category=Men#catalog"
                      onClick={() => setCatOpen(false)}
                      className="block px-4 py-2.5 text-[#2A181B] hover:bg-[#F8F1EC] hover:text-[#4A0E17]"
                    >
                      Men&apos;s Fragrances
                    </Link>
                    <Link
                      href="/?category=Women#catalog"
                      onClick={() => setCatOpen(false)}
                      className="block px-4 py-2.5 text-[#2A181B] hover:bg-[#F8F1EC] hover:text-[#4A0E17]"
                    >
                      Women&apos;s Fragrances
                    </Link>
                    <Link
                      href="/?category=Halal#catalog"
                      onClick={() => setCatOpen(false)}
                      className="block px-4 py-2.5 text-[#2A181B] hover:bg-[#F8F1EC] hover:text-[#4A0E17] font-medium"
                    >
                      Halal / Non-Alcoholic Attars
                    </Link>
                    <Link
                      href="/?category=Alcohol-Based#catalog"
                      onClick={() => setCatOpen(false)}
                      className="block px-4 py-2.5 text-[#2A181B] hover:bg-[#F8F1EC] hover:text-[#4A0E17]"
                    >
                      Alcohol-Based EDP / EDT
                    </Link>
                  </div>
                </div>
              )}
            </div>

            <Link
              href="/#brands"
              className="hover:text-[#4A0E17] transition whitespace-nowrap"
            >
              Brands
            </Link>
            <Link
              href="/contact"
              className="hover:text-[#4A0E17] transition whitespace-nowrap"
            >
              Contact Us
            </Link>
          </nav>
        </div>

        {/* RIGHT ACTIONS: Search + Auth + Wishlist + Bag + Mobile Toggle */}
        <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
          {/* Always-Visible Search Box */}
          <div ref={searchRef} className="relative hidden md:block w-40 lg:w-44 xl:w-56">
            <input
              type="search"
              value={searchQuery}
              onFocus={() => setSearchFocused(true)}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && searchQuery.trim()) {
                  setSearchFocused(false);
                  router.push(
                    `/?search=${encodeURIComponent(searchQuery.trim())}#catalog`
                  );
                }
              }}
              placeholder="Search perfume, brand..."
              className="w-full rounded-full border border-[#E6D5CC] bg-[#F8F1EC]/70 pl-3.5 pr-8 py-1.5 text-xs text-[#2A181B] placeholder:text-[#6E5659]/75 focus:outline-none focus:border-[#4A0E17] focus:bg-white transition"
            />
            <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs text-[#6E5659]">
              ⌕
            </span>

            {searchFocused && searchQuery.trim().length > 0 && (
              <div className="absolute right-0 mt-2 w-80 rounded-xl bg-[#FDFBF9] border border-[#E6D5CC] shadow-2xl overflow-hidden z-50">
                {suggestions.length === 0 ? (
                  <p className="p-4 text-xs text-[#6E5659]">
                    No perfumes found for &ldquo;{searchQuery}&rdquo;. Try Lattafa,
                    Oud, or Halal.
                  </p>
                ) : (
                  <div className="divide-y divide-[#E6D5CC]/60">
                    {suggestions.map((p) => {
                      const low = Math.min(
                        ...p.sizes.map((s) => s.discountPrice ?? s.price)
                      );
                      return (
                        <Link
                          key={p.id}
                          href={`/products/${p.id}`}
                          onClick={() => {
                            setSearchFocused(false);
                            setSearchQuery("");
                          }}
                          className="flex items-center gap-3 p-3 hover:bg-[#F8F1EC] transition"
                        >
                          <img
                            src={p.image}
                            alt={p.name}
                            className="h-11 w-11 rounded-md object-cover bg-white border border-[#E6D5CC]"
                          />
                          <div className="min-w-0 flex-1">
                            <p className="text-[10px] uppercase tracking-wider text-[#6E5659]">
                              {p.brand} · {p.alcoholType}
                            </p>
                            <p className="text-xs font-semibold text-[#2A181B] truncate">
                              {p.name}
                            </p>
                            <p className="text-xs font-bold text-[#4A0E17]">
                              From {formatBDT(low)}
                            </p>
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Auth / Role Menu */}
          {user ? (
            <div className="hidden sm:flex items-center gap-2 text-[11px] uppercase tracking-[0.12em]">
              <Link
                href={user.role === "admin" ? "/admin" : "/dashboard"}
                className="rounded-full border border-[#4A0E17]/30 bg-[#F8F1EC] px-3.5 py-1.5 font-semibold text-[#4A0E17] hover:bg-[#4A0E17] hover:text-[#FDFBF9] transition whitespace-nowrap"
              >
                {user.role === "admin" ? "Admin Panel" : "Dashboard"}
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="text-[#6E5659] hover:text-[#4A0E17] transition whitespace-nowrap cursor-pointer"
              >
                Logout
              </button>
            </div>
          ) : (
            <div className="hidden sm:flex items-center gap-2.5 text-[11px] uppercase tracking-[0.12em] font-medium">
              <button
                type="button"
                onClick={() => handleAuthNav("login")}
                className="text-[#2A181B] hover:text-[#4A0E17] transition whitespace-nowrap cursor-pointer px-1"
              >
                Login
              </button>
              <button
                type="button"
                onClick={() => handleAuthNav("register")}
                className="rounded-full bg-[#4A0E17] text-[#FDFBF9] px-4 py-1.5 hover:bg-[#6B1D2B] transition whitespace-nowrap cursor-pointer"
              >
                Register
              </button>
            </div>
          )}

          {/* Wishlist Icon */}
          <Link
            href={user ? "/dashboard?tab=wishlist" : "/login"}
            aria-label="Wishlist"
            className="relative p-1.5 text-[#2A181B] hover:text-[#4A0E17] transition"
          >
            <span className="text-lg leading-none">♡</span>
            {wishlist.length > 0 && (
              <span className="absolute -top-0.5 -right-1 h-4 min-w-[16px] rounded-full bg-[#C99A96] text-[#2A181B] text-[10px] font-bold flex items-center justify-center px-1">
                {wishlist.length}
              </span>
            )}
          </Link>

          {/* Bag Button */}
          <button
            type="button"
            onClick={() => setCartOpen(true)}
            aria-label="Open shopping cart"
            className="relative flex items-center gap-1.5 rounded-full border border-[#E6D5CC] bg-[#F8F1EC] px-3 py-1.5 text-xs font-semibold text-[#4A0E17] hover:bg-[#4A0E17] hover:text-[#FDFBF9] transition whitespace-nowrap cursor-pointer"
          >
            <span>Bag</span>
            <span className="inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#4A0E17] text-[#FDFBF9] text-[10px] font-bold px-1">
              {cartCount}
            </span>
          </button>

          {/* Mobile Hamburger */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="lg:hidden p-2 text-[#4A0E17] border border-[#E6D5CC] rounded-lg"
            aria-label="Toggle Menu"
          >
            {mobileMenuOpen ? "✕" : "☰"}
          </button>
        </div>
      </div>

      {/* Mobile Always-Visible Search Bar */}
      <div className="md:hidden px-4 pb-3">
        <input
          type="search"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && searchQuery.trim()) {
              router.push(
                `/?search=${encodeURIComponent(searchQuery.trim())}#catalog`
              );
            }
          }}
          placeholder="Search perfumes, brands, Halal attars..."
          className="w-full rounded-full border border-[#E6D5CC] bg-[#F8F1EC] px-4 py-2 text-xs text-[#2A181B] focus:outline-none focus:border-[#4A0E17]"
        />
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-[#E6D5CC] bg-[#FDFBF9] px-5 py-4 space-y-3 text-sm">
          <Link
            href="/"
            onClick={() => setMobileMenuOpen(false)}
            className="block py-1 font-medium"
          >
            Home
          </Link>
          <Link
            href="/?category=Men#catalog"
            onClick={() => setMobileMenuOpen(false)}
            className="block py-1 text-[#6E5659]"
          >
            Men&apos;s Fragrances
          </Link>
          <Link
            href="/?category=Women#catalog"
            onClick={() => setMobileMenuOpen(false)}
            className="block py-1 text-[#6E5659]"
          >
            Women&apos;s Fragrances
          </Link>
          <Link
            href="/?category=Halal#catalog"
            onClick={() => setMobileMenuOpen(false)}
            className="block py-1 text-[#6E5659]"
          >
            Halal / Non-Alcoholic
          </Link>
          <Link
            href="/#brands"
            onClick={() => setMobileMenuOpen(false)}
            className="block py-1 font-medium"
          >
            Brands
          </Link>
          <Link
            href="/contact"
            onClick={() => setMobileMenuOpen(false)}
            className="block py-1 font-medium"
          >
            Contact Us
          </Link>
          <div className="pt-2 border-t border-[#E6D5CC] flex items-center gap-3">
            {user ? (
              <>
                <Link
                  href={user.role === "admin" ? "/admin" : "/dashboard"}
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-full bg-[#4A0E17] text-[#FDFBF9] px-4 py-1.5 text-xs font-semibold"
                >
                  {user.role === "admin" ? "Admin Panel" : "My Dashboard"}
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    handleLogout();
                  }}
                  className="text-xs text-[#6E5659]"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-full border border-[#4A0E17] text-[#4A0E17] px-4 py-1.5 text-xs font-semibold"
                >
                  Login
                </Link>
                <Link
                  href="/register"
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-full bg-[#4A0E17] text-[#FDFBF9] px-4 py-1.5 text-xs font-semibold"
                >
                  Register
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}