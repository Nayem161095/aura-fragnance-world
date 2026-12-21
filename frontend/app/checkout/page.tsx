"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import ProtectedRoute from "@/components/ProtectedRoute";
import { useAuth } from "@/context/AuthContext";
import { OrderRecord, useStore } from "@/context/StoreContext";
import {
  ApiError,
  addToCartAPI,
  checkoutOrderAPI,
  fetchCartAPI,
  getToken,
  removeFromCartAPI,
} from "@/lib/api";
import { formatBDT } from "@/lib/products";

export default function CheckoutPage() {
  const { user } = useAuth();
  const { cart, appliedCoupon, settings, addresses, placeOrder } = useStore();

  const selectedItems = cart.filter((i) => i.selected);
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [area, setArea] = useState<"Inside Dhaka" | "Outside Dhaka">(
    "Inside Dhaka"
  );
  const [fullAddress, setFullAddress] = useState("");
  const [paymentMethod, setPaymentMethod] =
    useState<OrderRecord["paymentMethod"]>("COD");
  const [acceptedTerms, setAcceptedTerms] = useState(true);
  const [confirmedOrder, setConfirmedOrder] = useState<OrderRecord | null>(
    null
  );
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (user) {
      setFullName((prev) => prev || user.full_name || "");
      setPhone((prev) => prev || user.phone || "");
      setFullAddress((prev) => prev || user.address || "");
    }
    const defAddr = addresses.find((a) => a.isDefault) || addresses[0];
    if (defAddr) {
      setFullName(defAddr.fullName);
      setPhone(defAddr.phone);
      setArea(defAddr.area);
      setFullAddress(defAddr.fullAddress);
    }
  }, [user, addresses]);

  const subtotal = selectedItems.reduce((s, i) => s + i.price * i.quantity, 0);
  const discount = appliedCoupon
    ? Math.round((subtotal * appliedCoupon.discountPercent) / 100)
    : 0;
  const deliveryCharge =
    subtotal >= settings.freeShippingThreshold
      ? 0
      : area === "Inside Dhaka"
        ? settings.dhakaDelivery
        : settings.outsideDhakaDelivery;
  const grandTotal = Math.max(0, subtotal - discount + deliveryCharge);
  const nameErr = fullName.trim() && !/^[a-zA-Z\s.'-]{3,}$/.test(fullName.trim()) ? "At least 3 letters, no numbers." : "";
  const phoneErr = phone.trim() && !/^(?:\+?88)?01[3-9]\d{8}$/.test(phone.replace(/[\s-]/g, "")) ? "Enter valid 11-digit BD number (017XXXXXXXX)." : "";
  const addrErr = fullAddress.trim() && (fullAddress.trim().length < 6 || !/[a-zA-Z]/.test(fullAddress) || !/[aeiouAEIOU]/.test(fullAddress) || /(.)\1{3,}/.test(fullAddress)) ? "Enter a valid BD address (min 6 chars)." : "";

  const handleConfirmOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    setError("");

    if (!fullName.trim() || !phone.trim() || !fullAddress.trim()) {
      setError(
        "Please fill in your full name, phone number, and delivery address."
      );
      return;
    }
    if (!/^[a-zA-Z\s.'-]{3,}$/.test(fullName.trim())) {
      setError("Please enter a valid full name (at least 3 letters, no numbers).");
      return;
    }
    const cleanPhone = phone.replace(/[\s-]/g, "");
    if (!/^(?:\+?88)?01[3-9]\d{8}$/.test(cleanPhone)) {
      setError("Please enter a valid 11-digit Bangladeshi mobile number (e.g., 017XXXXXXXX).");
      return;
    }
    const addr = fullAddress.trim();
    const words = addr.split(/[\s,/-]+/).filter(Boolean);
    if (addr.length < 12 || words.length < 2 || !/[aeiouAEIOU]/.test(addr) || /(.){3,}/.test(addr)) {
      setError("Please enter a complete street address (House, Road, Area, Thana).");
      return;
    }

    if (!acceptedTerms) {
      setError("Please accept the terms and conditions to place your order.");
      return;
    }

    const shippingAddress = `${fullAddress.trim()} (${area})`;
    const token = getToken();
    const numericItems = selectedItems.filter((i) =>
      /^\d+$/.test(String(i.productId))
    );
    const canSyncBackend =
      Boolean(token && !token.startsWith("local-")) &&
      numericItems.length === selectedItems.length &&
      selectedItems.length > 0;

    setIsSubmitting(true);
    try {
      if (canSyncBackend) {
        if (user?.role === "admin") {
          setError(
            "Admin accounts cannot place customer orders. Please sign in as a customer."
          );
          return;
        }

        // Sync backend cart to match selected items before checkout
        const serverCart = await fetchCartAPI();
        for (const existing of serverCart.items) {
          await removeFromCartAPI(existing.cart_item_id);
        }
        for (const item of numericItems) {
          await addToCartAPI(item.productId, item.quantity);
        }

        const apiRes = await checkoutOrderAPI({
          shipping_address: shippingAddress,
          coupon_code: appliedCoupon?.code || null,
        });

        const created = placeOrder({
          id: String(apiRes.order_id),
          customerName: fullName.trim(),
          customerEmail: user?.email || "guest@aurafragrance.com",
          customerPhone: phone.trim(),
          address: fullAddress.trim(),
          shippingAddress,
          area,
          paymentMethod,
          items: selectedItems,
          subtotal: Number(apiRes.subtotal ?? subtotal),
          discount: Number(apiRes.discount ?? discount),
          deliveryCharge,
          total: Number(apiRes.total_amount ?? subtotal - discount) + deliveryCharge,
          couponCode: apiRes.coupon_code ?? appliedCoupon?.code,
        });
        setConfirmedOrder(created);
        return;
      }

      // Local fallback for non-numeric demo products or offline mode
      const created = placeOrder({
        customerName: fullName.trim(),
        customerEmail: user?.email || "guest@aurafragrance.com",
        customerPhone: phone.trim(),
        address: fullAddress.trim(),
        shippingAddress,
        area,
        paymentMethod,
        items: selectedItems,
        subtotal,
        discount,
        deliveryCharge,
        total: grandTotal,
        couponCode: appliedCoupon?.code,
      });
      setConfirmedOrder(created);
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError(
          "Could not place order. Please check your connection and try again."
        );
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <ProtectedRoute allowedRoles={["customer", "admin"]}>
      <main className="flex-1 bg-[#FDFBF9] text-[#2A181B] py-12 px-4 sm:px-6">
        <div className="max-w-5xl mx-auto">
          {confirmedOrder ? (
            <div className="rounded-2xl border border-[#E6D5CC] bg-white p-8 sm:p-10 text-center space-y-5 shadow-sm">
              <div className="h-14 w-14 rounded-full bg-[#4A0E17] text-[#FDFBF9] mx-auto flex items-center justify-center text-2xl">
                ✓
              </div>
              <p className="text-xs uppercase tracking-[0.25em] text-[#6E5659]">
                Order Confirmed
              </p>
              <h1 className="font-serif text-3xl text-[#4A0E17]">
                Thank you for your order, {confirmedOrder.customerName}!
              </h1>
              <p className="text-sm text-[#6E5659]">
                Order ID:{" "}
                <strong className="text-[#2A181B]">{confirmedOrder.id}</strong>{" "}
                · Payment: <strong>{confirmedOrder.paymentMethod}</strong> ·
                Total:{" "}
                <strong className="text-[#4A0E17]">
                  {formatBDT(confirmedOrder.total)}
                </strong>
              </p>
              <div className="flex flex-wrap justify-center gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="rounded-full border border-[#4A0E17] text-[#4A0E17] px-6 py-2.5 text-xs uppercase tracking-widest font-semibold hover:bg-[#F8F1EC] cursor-pointer"
                >
                  Download / Print Invoice
                </button>
                <Link
                  href="/dashboard"
                  className="rounded-full bg-[#4A0E17] text-[#FDFBF9] px-6 py-2.5 text-xs uppercase tracking-widest font-semibold hover:bg-[#6B1D2B]"
                >
                  Track Order in Dashboard
                </Link>
              </div>
            </div>
          ) : selectedItems.length === 0 ? (
            <div className="rounded-2xl border border-[#E6D5CC] bg-[#F8F1EC] p-12 text-center">
              <h1 className="font-serif text-2xl text-[#4A0E17]">
                No Selected Items for Checkout
              </h1>
              <p className="text-sm text-[#6E5659] mt-2 mb-6">
                Add perfumes to your shopping bag and select them to check out.
              </p>
              <Link
                href="/#catalog"
                className="inline-block rounded-full bg-[#4A0E17] text-[#FDFBF9] px-6 py-2.5 text-xs uppercase tracking-widest font-semibold"
              >
                Explore Fragrances
              </Link>
            </div>
          ) : (
            <>
              <div className="mb-8">
                <p className="text-xs uppercase tracking-[0.25em] text-[#6E5659]">
                  Secure Checkout
                </p>
                <h1 className="font-serif text-3xl text-[#4A0E17] mt-1">
                  Shipping &amp; Payment
                </h1>
              </div>

              <form
                onSubmit={handleConfirmOrder}
                className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
              >
                {/* Left Form */}
                <div className="lg:col-span-7 space-y-6">
                  {error && (
                    <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
                      {error}
                    </div>
                  )}

                  {/* Shipping Details */}
                  <div className="rounded-2xl border border-[#E6D5CC] bg-white p-6 space-y-4">
                    <h2 className="font-serif text-xl text-[#4A0E17]">
                      1. Delivery Address
                    </h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold uppercase tracking-wider text-[#6E5659] mb-1">
                          Full Name
                        </label>
                        <input
                          type="text"
                          required
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                          className={`w-full rounded-lg border px-3.5 py-2.5 text-sm focus:outline-none ${nameErr ? "border-red-500 bg-red-50/40" : fullName.trim() ? "border-emerald-500" : "border-[#E6D5CC]"}`}
                        />
                        {nameErr && <p className="mt-1.5 flex items-center gap-1.5 rounded-lg bg-[#FFF5F5] border border-[#F5C2C7] text-[#842029] px-3 py-1.5 text-xs font-medium shadow-sm">? {nameErr}</span></p>}
                        <span className="hidden"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold uppercase tracking-wider text-[#6E5659] mb-1">
                          Mobile Number (BD)
                        </label>
                        <input
                          type="tel"
                          required
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="017XXXXXXXX"
                          className={`w-full rounded-lg border px-3.5 py-2.5 text-sm focus:outline-none ${phoneErr ? "border-red-500 bg-red-50/40" : phone.trim() ? "border-emerald-500" : "border-[#E6D5CC]"}`}
                        />
                        {phoneErr && <p className="mt-1.5 flex items-center gap-1.5 rounded-lg bg-[#FFF5F5] border border-[#F5C2C7] text-[#842029] px-3 py-1.5 text-xs font-medium shadow-sm">? {phoneErr}</span></p>}
                        <span className="hidden"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-[#6E5659] mb-1.5">
                        Delivery Zone
                      </label>
                      <div className="grid grid-cols-2 gap-3">
                        {(["Inside Dhaka", "Outside Dhaka"] as const).map(
                          (zone) => (
                            <button
                              key={zone}
                              type="button"
                              onClick={() => setArea(zone)}
                              className={`rounded-xl border px-4 py-3 text-left text-xs transition cursor-pointer ${
                                area === zone
                                  ? "border-[#4A0E17] bg-[#F8F1EC] text-[#4A0E17] font-semibold"
                                  : "border-[#E6D5CC] text-[#6E5659]"
                              }`}
                            >
                              <p>{zone}</span></p>
                              <p className="text-[11px] mt-0.5">
                                {zone === "Inside Dhaka"
                                  ? `${formatBDT(settings.dhakaDelivery)} · 24-48 hrs`
                                  : `${formatBDT(settings.outsideDhakaDelivery)} · 2-5 days`}
                              </p>
                            </button>
                          )
                        )}
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-[#6E5659] mb-1">
                        Full Street Address (House, Road, Area, Thana)
                      </label>
                      <textarea
                        rows={3}
                        required
                        value={fullAddress}
                        onChange={(e) => setFullAddress(e.target.value)}
                        placeholder="e.g. House 12, Road 5, Dhanmondi, Dhaka"
                        className={`w-full rounded-lg border px-3.5 py-2.5 text-sm focus:outline-none ${addrErr ? "border-red-500 bg-red-50/40" : fullAddress.trim() ? "border-emerald-500" : "border-[#E6D5CC]"}`}
                      />
                      {addrErr && <p className="mt-1.5 flex items-center gap-1.5 rounded-lg bg-[#FFF5F5] border border-[#F5C2C7] text-[#842029] px-3 py-1.5 text-xs font-medium shadow-sm">? {addrErr}</span></p>}
                      <span className="hidden"
                      />
                    </div>
                  </div>

                  {/* Payment Method */}
                  <div className="rounded-2xl border border-[#E6D5CC] bg-white p-6 space-y-4">
                    <h2 className="font-serif text-xl text-[#4A0E17]">
                      2. Payment Method
                    </h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                      {(
                        [
                          { id: "COD", label: "Cash on Delivery (COD)" },
                          { id: "bKash", label: "bKash (via SSLCOMMERZ)" },
                          { id: "Nagad", label: "Nagad (via SSLCOMMERZ)" },
                          { id: "Rocket", label: "Rocket (via SSLCOMMERZ)" },
                          {
                            id: "SSLCOMMERZ Card",
                            label: "Visa / Mastercard / Amex",
                          },
                        ] as const
                      ).map((pm) => (
                        <button
                          key={pm.id}
                          type="button"
                          onClick={() => setPaymentMethod(pm.id)}
                          className={`rounded-xl border px-4 py-3 text-left text-xs font-medium transition cursor-pointer ${
                            paymentMethod === pm.id
                              ? "border-[#4A0E17] bg-[#4A0E17] text-[#FDFBF9]"
                              : "border-[#E6D5CC] bg-[#FDFBF9] text-[#2A181B]"
                          }`}
                        >
                          {pm.label}
                        </button>
                      ))}
                    </div>

                    <label className="flex items-start gap-2.5 text-xs text-[#6E5659] pt-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={acceptedTerms}
                        onChange={(e) => setAcceptedTerms(e.target.checked)}
                        className="mt-0.5 accent-[#4A0E17]"
                      />
                      <span>
                        I confirm my order details and agree to Aura Fragrance
                        World&apos;s delivery and return policy.
                      </span>
                    </label>
                  </div>
                </div>

                {/* Right Order Summary */}
                <aside className="lg:col-span-5 rounded-2xl border border-[#E6D5CC] bg-[#F8F1EC] p-6 space-y-4">
                  <h2 className="font-serif text-xl text-[#4A0E17]">
                    Order Summary
                  </h2>
                  <div className="divide-y divide-[#E6D5CC]">
                    {selectedItems.map((item) => (
                      <div
                        key={item.key}
                        className="py-3 flex items-center gap-3"
                      >
                        <img
                          src={item.image}
                          alt={item.name}
                          className="h-12 w-12 rounded-lg object-cover bg-white border border-[#E6D5CC]"
                        />
                        <div className="min-w-0 flex-1 text-xs">
                          <p className="font-semibold truncate">{item.name}</span></p>
                          <p className="text-[#6E5659]">
                            {item.size} × {item.quantity}
                          </p>
                        </div>
                        <p className="text-xs font-bold text-[#4A0E17]">
                          {formatBDT(item.price * item.quantity)}
                        </p>
                      </div>
                    ))}
                  </div>

                  <div className="space-y-1.5 text-sm pt-3 border-t border-[#E6D5CC]">
                    <div className="flex justify-between text-[#6E5659]">
                      <span>Subtotal</span>
                      <span>{formatBDT(subtotal)}</span>
                    </div>
                    {discount > 0 && (
                      <div className="flex justify-between text-[#4A0E17]">
                        <span>Discount ({appliedCoupon?.code})</span>
                        <span>− {formatBDT(discount)}</span>
                      </div>
                    )}
                    <div className="flex justify-between text-[#6E5659]">
                      <span>Delivery ({area})</span>
                      <span>
                        {deliveryCharge === 0
                          ? "FREE"
                          : formatBDT(deliveryCharge)}
                      </span>
                    </div>
                    <div className="flex justify-between text-lg font-bold text-[#4A0E17] pt-3 border-t border-[#E6D5CC]">
                      <span>Grand Total</span>
                      <span>{formatBDT(grandTotal)}</span>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full rounded-full bg-[#4A0E17] text-[#FDFBF9] py-3.5 text-xs uppercase tracking-[0.2em] font-semibold hover:bg-[#6B1D2B] transition cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
                  >
                    {isSubmitting
                      ? "Placing Order..."
                      : `Place Order · ${formatBDT(grandTotal)}`}
                  </button>
                </aside>
              </form>
            </>
          )}
        </div>
      </main>
    </ProtectedRoute>
  );
}
