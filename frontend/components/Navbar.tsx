"use client";

import { MouseEvent, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { useStore } from "@/context/StoreContext";
import { PRODUCTS, formatBDT } from "@/lib/products";

export default function Navbar() {
  const { user, loading, logout } = useAuth();
  const { cart, cartCount, subtotal, updateQuantity, removeFromCart } =
    useStore();
  const router = useRouter();
  const pathname = usePathname();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  async function handleLogout() {
    await logout();
    setMobileOpen(false);
    router.push("/login");
  }

  function handleAuthNav(
    e: MouseEvent<HTMLAnchorElement>,
    target: "login" | "register"
  ) {
    setMobileOpen(false);
    if (pathname === "/login" || pathname === "/register") {
      e.preventDefault();
      window.dispatchEvent(new CustomEvent("auth-switch", { detail: target }));
    }
  }

  const searchResults = searchQuery.trim()
    ? PRODUCTS.filter(
        (p) =>
          p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          p.brand.toLowerCase().includes(searchQuery.toLowerCase()) ||
          p.category.toLowerCase().includes(searchQuery.toLowerCase())
      ).slice(0, 6)
    : [];

  return (
    <>
      <header className="w-full bg-[#FFF6E8] text-[#3E2A1F] border-b border-[#D9A870]/60 sticky top-0 z-40 shadow-sm">
        <nav
          aria-label="Main navigation"
          className="max-w-7xl mx-auto px-5 py-4 flex items-center justify-between gap-4"
        >
          {/* Brand Logo */}
          <Link href="/" className="flex flex-col leading-tight shrink-0">
            <span className="font-serif text-xl md:text-2xl font-bold tracking-wide text-[#3E2A1F]">
              Aura Fragrance World
            </span>
            <span className="text-[10px] uppercase tracking-[0.26em] text-[#A0673A]">
              Luxury Perfumery
            </span>
          </Link>

          {/* Center Navigation Links */}
          <div className="hidden lg:flex items-center gap-6 text-xs uppercase tracking-[0.14em] font-semibold text-[#6B4426]">
            <Link href="/" className="hover:text-[#3E2A1F] transition">Home</Link>
            <Link href="/#collections" className="hover:text-[#3E2A1F] transition">Collections</Link>
            <Link href="/#categories" className="hover:text-[#3E2A1F] transition">Categories</Link>
            <button
              type="button"
              onClick={() => setSearchOpen((prev) => !prev)}
              className="hover:text-[#3E2A1F] transition uppercase cursor-pointer"
            >
              Search
            </button>
            <Link href="/#shop" className="hover:text-[#3E2A1F] transition">Shop</Link>
            <Link href="/#about" className="hover:text-[#3E2A1F] transition">About Us</Link>
          </div>

          {/* Right: Cart + Desert Sand Espresso Login / Register Buttons */}
          <div className="flex items-center gap-2.5 text-xs">
            <button
              type="button"
              onClick={() => setCartOpen(true)}
              className="bg-[#F4D9B6] text-[#3E2A1F] border border-[#D9A870] px-3 py-2 rounded-full font-semibold hover:bg-[#D9A870] transition cursor-pointer"
            >
              Cart ({cartCount}) · {formatBDT(subtotal)}
            </button>

            <div className="hidden md:flex items-center gap-2">
              {!loading && user ? (
                <>
                  <Link
                    href="/dashboard"
                    className="border border-[#3E2A1F] text-[#3E2A1F] px-4 py-2 rounded-full uppercase tracking-[0.12em] font-semibold hover:bg-[#F4D9B6] transition"
                  >
                    Profile
                  </Link>
                  {user.role === "admin" && (
                    <Link
                      href="/admin"
                      className="text-[#A0673A] font-bold uppercase tracking-[0.12em] px-2 hover:text-[#3E2A1F]"
                    >
                      Admin
                    </Link>
                  )}
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="bg-[#3E2A1F] text-[#FFF6E8] px-4 py-2 rounded-full uppercase tracking-[0.12em] font-bold hover:bg-[#6B4426] transition cursor-pointer"
                  >
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <Link
                    href="/login"
                    onClick={(e) => handleAuthNav(e, "login")}
                    className="border border-[#3E2A1F] text-[#3E2A1F] px-4 py-2 rounded-full uppercase tracking-[0.12em] font-semibold hover:bg-[#F4D9B6] transition"
                  >
                    Login
                  </Link>
                  <Link
                    href="/register"
                    onClick={(e) => handleAuthNav(e, "register")}
                    className="bg-[#3E2A1F] text-[#FFF6E8] px-5 py-2 rounded-full uppercase tracking-[0.12em] font-bold shadow-sm hover:bg-[#6B4426] transition"
                  >
                    Register
                  </Link>
                </>
              )}
            </div>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              className="lg:hidden border border-[#3E2A1F] px-3 py-2 rounded-full font-semibold text-[#3E2A1F]"
            >
              {mobileOpen ? "Close" : "Menu"}
            </button>
          </div>
        </nav>

        {/* Live Search Dropdown */}
        {searchOpen && (
          <div className="bg-[#F4D9B6] border-t border-[#D9A870] px-5 py-3 animate-fade-in">
            <div className="max-w-3xl mx-auto">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by perfume or brand (Lattafa, Armaf, Rasasi, Al-Haramain, Ajmal)..."
                className="w-full bg-[#FFF6E8] text-[#3E2A1F] placeholder:text-[#6B4426]/70 border border-[#A0673A]/50 px-4 py-2.5 rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-[#3E2A1F]"
              />
              {searchResults.length > 0 && (
                <div className="mt-2 bg-[#FFF6E8] text-[#3E2A1F] rounded-xl shadow-lg border border-[#D9A870] divide-y divide-[#F4D9B6]">
                  {searchResults.map((item) => (
                    <a
                      key={item.id}
                      href="#shop"
                      onClick={() => setSearchOpen(false)}
                      className="flex items-center justify-between px-4 py-2.5 hover:bg-[#F4D9B6]/60"
                    >
                      <div>
                        <p className="font-serif font-semibold text-sm">{item.name}</p>
                        <p className="text-xs text-[#6B4426]">{item.brand} · {item.alcoholType}</p>
                      </div>
                      <span className="text-sm font-bold text-[#A0673A]">
                        {formatBDT(item.discountPrice ?? item.price)}
                      </span>
                    </a>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Mobile Menu */}
        {mobileOpen && (
          <div className="lg:hidden bg-[#FFF6E8] border-t border-[#D9A870] px-5 py-4 flex flex-col gap-3 text-xs uppercase tracking-[0.14em] font-semibold text-[#3E2A1F] animate-fade-in">
            <Link href="/" onClick={() => setMobileOpen(false)}>Home</Link>
            <Link href="/#collections" onClick={() => setMobileOpen(false)}>Collections</Link>
            <Link href="/#categories" onClick={() => setMobileOpen(false)}>Categories</Link>
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                setSearchOpen(true);
              }}
              className="text-left uppercase"
            >
              Search
            </button>
            <Link href="/#shop" onClick={() => setMobileOpen(false)}>Shop</Link>
            <Link href="/#about" onClick={() => setMobileOpen(false)}>About Us</Link>
            <div className="pt-3 border-t border-[#D9A870] flex gap-3">
              <Link
                href="/login"
                onClick={(e) => handleAuthNav(e, "login")}
                className="border border-[#3E2A1F] text-[#3E2A1F] px-4 py-2 rounded-full font-semibold"
              >
                Login
              </Link>
              <Link
                href="/register"
                onClick={(e) => handleAuthNav(e, "register")}
                className="bg-[#3E2A1F] text-[#FFF6E8] px-4 py-2 rounded-full font-bold"
              >
                Register
              </Link>
            </div>
          </div>
        )}
      </header>

      {/* Slide-Out Shopping Cart Drawer */}
      {cartOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-[#3E2A1F]/55 animate-fade-in">
          <div className="w-full max-w-md bg-[#FFF6E8] text-[#3E2A1F] h-full flex flex-col shadow-2xl animate-slide-in-right">
            <div className="bg-[#3E2A1F] text-[#FFF6E8] px-6 py-4 flex items-center justify-between">
              <h2 className="font-serif text-lg font-semibold">
                Shopping Cart ({cartCount})
              </h2>
              <button
                type="button"
                onClick={() => setCartOpen(false)}
                className="text-xs uppercase tracking-widest text-[#D9A870] hover:text-white cursor-pointer"
              >
                Close ✕
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {cart.length === 0 ? (
                <div className="text-center py-16">
                  <p className="text-sm text-[#6B4426] mb-4">Your cart is empty.</p>
                  <button
                    type="button"
                    onClick={() => setCartOpen(false)}
                    className="bg-[#3E2A1F] text-[#FFF6E8] px-5 py-2.5 rounded-full text-xs uppercase tracking-wider font-semibold cursor-pointer"
                  >
                    Return to Shop
                  </button>
                </div>
              ) : (
                cart.map((item) => (
                  <div
                    key={`${item.product.id}-${item.size}`}
                    className="border border-[#D9A870] rounded-xl p-4 flex items-center justify-between gap-3 bg-[#F4D9B6]/50"
                  >
                    <div>
                      <p className="font-serif font-semibold text-sm text-[#3E2A1F]">
                        {item.product.name}
                      </p>
                      <p className="text-xs text-[#6B4426]">
                        {item.product.brand} · {item.size} · {formatBDT(item.unitPrice)}
                      </p>
                      <div className="flex items-center gap-2 mt-2">
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.product.id, item.size, -1)}
                          className="w-6 h-6 border border-[#A0673A] rounded-full text-xs cursor-pointer"
                        >
                          -
                        </button>
                        <span className="text-xs font-semibold">{item.quantity}</span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.product.id, item.size, 1)}
                          className="w-6 h-6 border border-[#A0673A] rounded-full text-xs cursor-pointer"
                        >
                          +
                        </button>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeFromCart(item.product.id, item.size)}
                      className="text-xs text-[#A0673A] font-semibold hover:underline cursor-pointer"
                    >
                      Remove
                    </button>
                  </div>
                ))
              )}
            </div>

            {cart.length > 0 && (
              <div className="border-t border-[#D9A870] p-6 bg-[#F4D9B6] space-y-3">
                <div className="flex items-center justify-between text-sm font-bold text-[#3E2A1F]">
                  <span>Subtotal:</span>
                  <span>{formatBDT(subtotal)}</span>
                </div>
                <Link
                  href="/login"
                  onClick={() => setCartOpen(false)}
                  className="block w-full text-center bg-[#3E2A1F] text-[#FFF6E8] py-3 rounded-full text-xs uppercase tracking-[0.15em] font-semibold hover:bg-[#6B4426] transition"
                >
                  Proceed to Login &amp; Order
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}