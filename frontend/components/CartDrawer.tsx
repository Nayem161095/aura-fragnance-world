"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useStore } from "@/context/StoreContext";
import { useAuth } from "@/context/AuthContext";
import { formatBDT } from "@/lib/products";

export default function CartDrawer() {
  const {
    cart,
    orderLater,
    cartOpen,
    setCartOpen,
    updateQuantity,
    removeFromCart,
    toggleSelectItem,
    toggleSelectAll,
    cancelSelectedItems,
    moveSelectedToOrderLater,
    moveItemToOrderLater,
    moveToActiveCart,
    removeFromOrderLater,
    appliedCoupon,
    applyCouponCode,
    removeCoupon,
    settings,
  } = useStore();
  const { user } = useAuth();
  const router = useRouter();

  const [tab, setTab] = useState<"active" | "later">("active");
  const [couponInput, setCouponInput] = useState("");
  const [couponFeedback, setCouponFeedback] = useState<string | null>(null);

  if (!cartOpen) return null;

  const selectedItems = cart.filter((i) => i.selected);
  const allSelected = cart.length > 0 && selectedItems.length === cart.length;
  const subtotal = selectedItems.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const discount = appliedCoupon
    ? Math.round((subtotal * appliedCoupon.discountPercent) / 100)
    : 0;
  const delivery =
    subtotal === 0
      ? 0
      : subtotal >= settings.freeShippingThreshold
        ? 0
        : settings.dhakaDelivery;
  const grandTotal = Math.max(0, subtotal - discount + delivery);

  const handleCheckout = () => {
    if (selectedItems.length === 0) return;
    setCartOpen(false);
    if (!user) {
      router.push("/login?next=/checkout");
    } else {
      router.push("/checkout");
    }
  };

  const handleApplyCoupon = () => {
    const res = applyCouponCode(couponInput, subtotal);
    setCouponFeedback(res.message);
    if (res.ok) setCouponInput("");
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-[2px]">
      <div className="w-full max-w-md bg-[#FDFBF9] text-[#2A181B] h-full flex flex-col shadow-2xl">
        {/* Drawer Header */}
        <div className="flex items-center justify-between px-6 py-4 bg-[#4A0E17] text-[#FDFBF9]">
          <div>
            <h2 className="font-serif text-xl tracking-wide">Your Shopping Bag</h2>
            <p className="text-[11px] text-[#D4AF8F]">
              {cart.length} active · {orderLater.length} saved for later
            </p>
          </div>
          <button
            type="button"
            onClick={() => setCartOpen(false)}
            className="h-8 w-8 rounded-full border border-[#FDFBF9]/30 hover:bg-[#FDFBF9]/15 flex items-center justify-center text-sm cursor-pointer"
            aria-label="Close bag"
          >
            ✕
          </button>
        </div>

        {/* Active vs Order Later Tabs */}
        <div className="grid grid-cols-2 border-b border-[#E6D5CC] bg-[#F8F1EC] text-xs font-semibold uppercase tracking-wider">
          <button
            type="button"
            onClick={() => setTab("active")}
            className={`py-3 transition cursor-pointer ${
              tab === "active"
                ? "bg-[#FDFBF9] text-[#4A0E17] border-b-2 border-[#4A0E17]"
                : "text-[#6E5659]"
            }`}
          >
            Active Cart ({cart.length})
          </button>
          <button
            type="button"
            onClick={() => setTab("later")}
            className={`py-3 transition cursor-pointer ${
              tab === "later"
                ? "bg-[#FDFBF9] text-[#4A0E17] border-b-2 border-[#4A0E17]"
                : "text-[#6E5659]"
            }`}
          >
            Order Later ({orderLater.length})
          </button>
        </div>

        {/* Bulk Controls for Active Cart (SC-04 & SC-05) */}
        {tab === "active" && cart.length > 0 && (
          <div className="px-5 py-2.5 bg-[#F8F1EC]/70 border-b border-[#E6D5CC] flex flex-wrap items-center justify-between gap-2 text-xs">
            <label className="flex items-center gap-2 font-medium cursor-pointer">
              <input
                type="checkbox"
                checked={allSelected}
                onChange={(e) => toggleSelectAll(e.target.checked)}
                className="accent-[#4A0E17]"
              />
              Select All ({selectedItems.length})
            </label>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={selectedItems.length === 0}
                onClick={moveSelectedToOrderLater}
                className="rounded-md border border-[#C99A96] px-2.5 py-1 text-[11px] font-medium text-[#4A0E17] hover:bg-[#F8F1EC] disabled:opacity-40 cursor-pointer"
              >
                Order Later
              </button>
              <button
                type="button"
                disabled={selectedItems.length === 0}
                onClick={cancelSelectedItems}
                className="rounded-md bg-[#4A0E17]/10 px-2.5 py-1 text-[11px] font-semibold text-[#4A0E17] hover:bg-[#4A0E17] hover:text-white disabled:opacity-40 transition cursor-pointer"
              >
                Cancel Selected
              </button>
            </div>
          </div>
        )}

        {/* Item List */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-3">
          {tab === "active" ? (
            cart.length === 0 ? (
              <div className="py-16 text-center">
                <p className="font-serif text-lg text-[#4A0E17]">Your bag is empty</p>
                <p className="text-xs text-[#6E5659] mt-1">
                  Explore our authentic perfumes and 100% Halal attars.
                </p>
              </div>
            ) : (
              cart.map((item) => (
                <div
                  key={item.key}
                  className="flex gap-3 rounded-xl border border-[#E6D5CC] bg-white p-3"
                >
                  <input
                    type="checkbox"
                    checked={item.selected}
                    onChange={() => toggleSelectItem(item.key)}
                    className="mt-1 accent-[#4A0E17] cursor-pointer"
                    aria-label={`Select ${item.name}`}
                  />
                  <img
                    src={item.image}
                    alt={item.name}
                    className="h-16 w-16 rounded-lg object-cover border border-[#E6D5CC] bg-[#F8F1EC] shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <Link
                      href={`/products/${item.productId}`}
                      onClick={() => setCartOpen(false)}
                      className="text-sm font-semibold text-[#2A181B] hover:text-[#4A0E17] block truncate"
                    >
                      {item.name}
                    </Link>
                    <p className="text-[11px] text-[#6E5659]">
                      {item.brand} · {item.size}
                    </p>
                    <div className="mt-2 flex items-center justify-between">
                      <div className="inline-flex items-center rounded border border-[#E6D5CC] text-xs">
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.key, item.quantity - 1)}
                          className="px-2 py-0.5 hover:bg-[#F8F1EC] cursor-pointer"
                        >
                          −
                        </button>
                        <span className="px-2.5 font-semibold">{item.quantity}</span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.key, item.quantity + 1)}
                          className="px-2 py-0.5 hover:bg-[#F8F1EC] cursor-pointer"
                        >
                          +
                        </button>
                      </div>
                      <p className="text-sm font-bold text-[#4A0E17]">
                        {formatBDT(item.price * item.quantity)}
                      </p>
                    </div>
                    <div className="mt-2 flex items-center gap-3 text-[11px]">
                      <button
                        type="button"
                        onClick={() => moveItemToOrderLater(item.key)}
                        className="text-[#6E5659] hover:text-[#4A0E17] underline underline-offset-2 cursor-pointer"
                      >
                        Save for later
                      </button>
                      <button
                        type="button"
                        onClick={() => removeFromCart(item.key)}
                        className="text-[#6E5659] hover:text-red-700 cursor-pointer"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )
          ) : orderLater.length === 0 ? (
            <div className="py-16 text-center">
              <p className="font-serif text-lg text-[#4A0E17]">No items saved for later</p>
              <p className="text-xs text-[#6E5659] mt-1">
                Move items from your cart to Order Later whenever you want.
              </p>
            </div>
          ) : (
            orderLater.map((item) => (
              <div
                key={item.key}
                className="flex gap-3 rounded-xl border border-[#E6D5CC] bg-[#F8F1EC]/50 p-3"
              >
                <img
                  src={item.image}
                  alt={item.name}
                  className="h-14 w-14 rounded-lg object-cover border border-[#E6D5CC] bg-white shrink-0"
                />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold truncate">{item.name}</p>
                  <p className="text-[11px] text-[#6E5659]">
                    {item.size} · {formatBDT(item.price)}
                  </p>
                  <div className="mt-2 flex items-center gap-3 text-xs">
                    <button
                      type="button"
                      onClick={() => moveToActiveCart(item.key)}
                      className="rounded-md bg-[#4A0E17] text-[#FDFBF9] px-3 py-1 text-[11px] font-semibold hover:bg-[#6B1D2B] cursor-pointer"
                    >
                      Move to Cart
                    </button>
                    <button
                      type="button"
                      onClick={() => removeFromOrderLater(item.key)}
                      className="text-[#6E5659] hover:text-red-700 cursor-pointer"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Coupon & Totals Footer */}
        {tab === "active" && cart.length > 0 && (
          <div className="border-t border-[#E6D5CC] bg-[#F8F1EC] px-5 py-4 space-y-3">
            {/* Coupon Row (SC-08) */}
            <div className="flex gap-2">
              <input
                type="text"
                value={couponInput}
                onChange={(e) => setCouponInput(e.target.value)}
                placeholder="Coupon code (e.g. AURA20)"
                className="flex-1 rounded-lg border border-[#E6D5CC] bg-white px-3 py-2 text-xs focus:outline-none focus:border-[#4A0E17]"
              />
              <button
                type="button"
                onClick={handleApplyCoupon}
                className="rounded-lg bg-[#4A0E17] text-[#FDFBF9] px-4 py-2 text-xs font-semibold uppercase tracking-wider hover:bg-[#6B1D2B] cursor-pointer"
              >
                Apply
              </button>
            </div>
            {couponFeedback && (
              <p className="text-[11px] text-[#4A0E17] font-medium">{couponFeedback}</p>
            )}
            {appliedCoupon && (
              <div className="flex items-center justify-between text-xs bg-white border border-[#C99A96] rounded-lg px-3 py-1.5">
                <span>
                  Applied: <strong>{appliedCoupon.code}</strong> ({appliedCoupon.discountPercent}% OFF)
                </span>
                <button
                  type="button"
                  onClick={removeCoupon}
                  className="text-red-700 text-[11px] underline cursor-pointer"
                >
                  Remove
                </button>
              </div>
            )}

            <div className="space-y-1 text-xs">
              <div className="flex justify-between text-[#6E5659]">
                <span>Selected Subtotal ({selectedItems.length} items)</span>
                <span>{formatBDT(subtotal)}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-[#4A0E17] font-medium">
                  <span>Coupon Discount</span>
                  <span>− {formatBDT(discount)}</span>
                </div>
              )}
              <div className="flex justify-between text-[#6E5659]">
                <span>Estimated Delivery (Dhaka)</span>
                <span>{delivery === 0 && subtotal > 0 ? "FREE" : formatBDT(delivery)}</span>
              </div>
              <div className="flex justify-between text-base font-bold text-[#2A181B] pt-2 border-t border-[#E6D5CC]">
                <span>Total</span>
                <span className="text-[#4A0E17]">{formatBDT(grandTotal)}</span>
              </div>
            </div>

            <button
              type="button"
              disabled={selectedItems.length === 0}
              onClick={handleCheckout}
              className="w-full rounded-full bg-[#4A0E17] text-[#FDFBF9] py-3 text-xs font-semibold uppercase tracking-[0.18em] hover:bg-[#6B1D2B] disabled:opacity-45 transition cursor-pointer"
            >
              {user ? "Proceed to Checkout" : "Sign In & Checkout"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
