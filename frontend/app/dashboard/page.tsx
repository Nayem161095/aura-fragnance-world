"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import ProtectedRoute from "@/components/ProtectedRoute";
import { useAuth } from "@/context/AuthContext";
import { OrderRecord, SavedAddress, useStore } from "@/context/StoreContext";
import { updateUserProfile } from "@/lib/api";
import { Product, formatBDT, getAllProducts } from "@/lib/products";

type DashTab = "overview" | "orders" | "wishlist" | "later" | "addresses" | "profile";

function DashboardContent() {
  const searchParams = useSearchParams();
  const { user, refreshUser, logout } = useAuth();
  const {
    orders,
    updateOrderStatus,
    wishlist,
    toggleWishlist,
    orderLater,
    moveToActiveCart,
    removeFromOrderLater,
    addToCart,
    setCartOpen,
    addresses,
    saveAddresses,
  } = useStore();

  const [tab, setTab] = useState<DashTab>("overview");
  const [catalog, setCatalog] = useState<Product[]>([]);
  const [toast, setToast] = useState<string | null>(null);

  // Profile form
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [defaultAddress, setDefaultAddress] = useState("");

  // New Address form
  const [addrLabel, setAddrLabel] = useState("Home");
  const [addrPhone, setAddrPhone] = useState("");
  const [addrArea, setAddrArea] = useState<"Inside Dhaka" | "Outside Dhaka">("Inside Dhaka");
  const [addrText, setAddrText] = useState("");

  useEffect(() => {
    setCatalog(getAllProducts());
    const qTab = searchParams?.get("tab") as DashTab | null;
    if (qTab && ["overview", "orders", "wishlist", "later", "addresses", "profile"].includes(qTab)) {
      setTab(qTab);
    }
  }, [searchParams]);

  useEffect(() => {
    if (user) {
      setFullName(user.full_name || "");
      setPhone(user.phone || "");
      setDefaultAddress(user.address || "");
    }
  }, [user]);

  const myOrders = useMemo(() => {
    if (!user) return [];
    return orders.filter(
      (o) => o.customerEmail.toLowerCase() === user.email.toLowerCase()
    );
  }, [orders, user]);

  const wishProducts = useMemo(
    () => catalog.filter((p) => wishlist.includes(p.id)),
    [catalog, wishlist]
  );

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2600);
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateUserProfile({
      full_name: fullName.trim(),
      phone: phone.trim(),
      address: defaultAddress.trim(),
    });
    await refreshUser();
    showToast("Profile updated successfully.");
  };

  const handleAddAddress = (e: React.FormEvent) => {
    e.preventDefault();
    if (!addrText.trim()) return;
    const newAddr: SavedAddress = {
      id: `addr-${Date.now()}`,
      label: addrLabel.trim() || "Home",
      fullName: fullName || user?.full_name || "",
      phone: addrPhone.trim() || phone,
      division: addrArea === "Inside Dhaka" ? "Dhaka" : "Bangladesh",
      area: addrArea,
      fullAddress: addrText.trim(),
      isDefault: addresses.length === 0,
    };
    saveAddresses([newAddr, ...addresses]);
    setAddrText("");
    setAddrPhone("");
    showToast("Address saved to your address book.");
  };

  const handleCancelOrder = (order: OrderRecord) => {
    updateOrderStatus(order.id, "Cancelled", {
      cancelReason: "Cancelled by customer before dispatch",
    });
    showToast(`Order ${order.id} has been cancelled.`);
  };

  const handleReturnRequest = (order: OrderRecord) => {
    updateOrderStatus(order.id, "Returned", { returnRequested: true });
    showToast(`Return request submitted for ${order.id}.`);
  };

  const handleReorder = (order: OrderRecord) => {
    order.items.forEach((item) => {
      const prod = catalog.find((p) => p.id === item.productId);
      if (prod) {
        addToCart(prod, item.size, item.price, item.quantity);
      }
    });
    setCartOpen(true);
    showToast("Items from previous order added to your bag.");
  };

  return (
    <ProtectedRoute allowedRoles={["customer", "admin"]}>
      <main className="flex-1 bg-[#FDFBF9] text-[#2A181B] py-10 px-4 sm:px-6">
        {toast && (
          <div className="fixed bottom-6 right-6 z-50 rounded-xl bg-[#4A0E17] text-[#FDFBF9] border border-[#D4AF8F] px-5 py-3 text-xs shadow-2xl">
            {toast}
          </div>
        )}

        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Sidebar */}
          <aside className="lg:col-span-3 space-y-4">
            <div className="rounded-2xl bg-[#4A0E17] text-[#FDFBF9] p-6">
              <p className="text-[10px] uppercase tracking-[0.25em] text-[#D4AF8F]">
                Customer Account
              </p>
              <h1 className="font-serif text-2xl mt-1">{user?.full_name}</h1>
              <p className="text-xs text-[#FDFBF9]/75 mt-1 truncate">{user?.email}</p>
            </div>

            <nav className="rounded-2xl border border-[#E6D5CC] bg-white p-2 space-y-1 text-sm">
              {(
                [
                  { id: "overview", label: "Overview" },
                  { id: "orders", label: `My Orders (${myOrders.length})` },
                  { id: "wishlist", label: `Wishlist (${wishProducts.length})` },
                  { id: "later", label: `Order Later (${orderLater.length})` },
                  { id: "addresses", label: `Address Book (${addresses.length})` },
                  { id: "profile", label: "Profile Settings" },
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id)}
                  className={`w-full text-left px-4 py-2.5 rounded-xl text-xs font-semibold uppercase tracking-wider transition cursor-pointer ${
                    tab === item.id
                      ? "bg-[#4A0E17] text-[#FDFBF9]"
                      : "text-[#2A181B] hover:bg-[#F8F1EC]"
                  }`}
                >
                  {item.label}
                </button>
              ))}
              <button
                type="button"
                onClick={() => logout()}
                className="w-full text-left px-4 py-2.5 rounded-xl text-xs font-semibold uppercase tracking-wider text-red-700 hover:bg-red-50 transition cursor-pointer"
              >
                Sign Out
              </button>
            </nav>
          </aside>

          {/* Main Content */}
          <section className="lg:col-span-9 space-y-6">
            {tab === "overview" && (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="rounded-2xl border border-[#E6D5CC] bg-[#F8F1EC] p-5">
                    <p className="text-[10px] uppercase tracking-[0.2em] text-[#6E5659]">
                      Total Orders
                    </p>
                    <p className="font-serif text-3xl text-[#4A0E17] mt-1">
                      {myOrders.length}
                    </p>
                  </div>
                  <div className="rounded-2xl border border-[#E6D5CC] bg-[#F8F1EC] p-5">
                    <p className="text-[10px] uppercase tracking-[0.2em] text-[#6E5659]">
                      Wishlist Fragrances
                    </p>
                    <p className="font-serif text-3xl text-[#4A0E17] mt-1">
                      {wishProducts.length}
                    </p>
                  </div>
                  <div className="rounded-2xl border border-[#E6D5CC] bg-[#F8F1EC] p-5">
                    <p className="text-[10px] uppercase tracking-[0.2em] text-[#6E5659]">
                      Saved for Order Later
                    </p>
                    <p className="font-serif text-3xl text-[#4A0E17] mt-1">
                      {orderLater.length}
                    </p>
                  </div>
                </div>

                {/* Notifications (CD-09) */}
                <div className="rounded-2xl border border-[#E6D5CC] bg-white p-6">
                  <h2 className="font-serif text-xl text-[#4A0E17] mb-3">
                    Account Notifications
                  </h2>
                  <ul className="space-y-2.5 text-xs text-[#6E5659]">
                    <li className="rounded-lg bg-[#F8F1EC] px-4 py-3 text-[#2A181B]">
                      ✦ Welcome offer active: Use coupon{" "}
                      <strong className="text-[#4A0E17]">AURA20</strong> for 20% off orders
                      above ৳1,000.
                    </li>
                    {myOrders[0] && (
                      <li className="rounded-lg bg-[#FDFBF9] border border-[#E6D5CC] px-4 py-3 text-[#2A181B]">
                        ✦ Latest Order <strong>{myOrders[0].id}</strong> is currently{" "}
                        <strong className="text-[#4A0E17]">{myOrders[0].status}</strong>.
                      </li>
                    )}
                  </ul>
                </div>
              </>
            )}

            {tab === "orders" && (
              <div className="rounded-2xl border border-[#E6D5CC] bg-white p-6 space-y-4">
                <h2 className="font-serif text-2xl text-[#4A0E17]">My Orders</h2>
                {myOrders.length === 0 ? (
                  <div className="py-12 text-center">
                    <p className="text-sm text-[#6E5659]">You haven&apos;t placed any orders yet.</p>
                    <Link
                      href="/#catalog"
                      className="inline-block mt-4 rounded-full bg-[#4A0E17] text-[#FDFBF9] px-6 py-2 text-xs uppercase tracking-widest"
                    >
                      Start Shopping
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {myOrders.map((order) => {
                      const canCancel = ["Pending", "Confirmed", "Packed"].includes(
                        order.status
                      );
                      return (
                        <div
                          key={order.id}
                          className="rounded-xl border border-[#E6D5CC] bg-[#FDFBF9] p-5 space-y-3"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#E6D5CC]">
                            <div>
                              <p className="font-bold text-sm text-[#4A0E17]">{order.id}</p>
                              <p className="text-xs text-[#6E5659]">
                                {new Date(order.createdAt).toLocaleDateString("en-BD")} ·{" "}
                                {order.paymentMethod} · {order.area}
                              </p>
                            </div>
                            <span className="rounded-full bg-[#4A0E17] text-[#FDFBF9] px-3 py-1 text-[11px] font-semibold">
                              {order.status}
                            </span>
                          </div>

                          <div className="space-y-1.5 text-xs">
                            {order.items.map((it) => (
                              <div key={it.key} className="flex justify-between">
                                <span>
                                  {it.name} ({it.size}) × {it.quantity}
                                </span>
                                <span className="font-semibold">
                                  {formatBDT(it.price * it.quantity)}
                                </span>
                              </div>
                            ))}
                          </div>

                          <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#E6D5CC]">
                            <p className="text-sm font-bold text-[#4A0E17]">
                              Total: {formatBDT(order.total)}
                            </p>
                            <div className="flex flex-wrap gap-2 text-xs">
                              <button
                                type="button"
                                onClick={() => handleReorder(order)}
                                className="rounded-md bg-[#4A0E17] text-[#FDFBF9] px-3 py-1.5 font-semibold cursor-pointer"
                              >
                                Reorder
                              </button>
                              <button
                                type="button"
                                onClick={() => window.print()}
                                className="rounded-md border border-[#E6D5CC] px-3 py-1.5 hover:bg-[#F8F1EC] cursor-pointer"
                              >
                                Invoice
                              </button>
                              {canCancel && (
                                <button
                                  type="button"
                                  onClick={() => handleCancelOrder(order)}
                                  className="rounded-md border border-red-200 text-red-700 px-3 py-1.5 hover:bg-red-50 cursor-pointer"
                                >
                                  Cancel Order
                                </button>
                              )}
                              {order.status === "Delivered" && (
                                <button
                                  type="button"
                                  onClick={() => handleReturnRequest(order)}
                                  className="rounded-md border border-[#4A0E17] text-[#4A0E17] px-3 py-1.5 cursor-pointer"
                                >
                                  Request Return
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {tab === "wishlist" && (
              <div className="rounded-2xl border border-[#E6D5CC] bg-white p-6">
                <h2 className="font-serif text-2xl text-[#4A0E17] mb-4">My Wishlist</h2>
                {wishProducts.length === 0 ? (
                  <p className="text-sm text-[#6E5659]">Your wishlist is empty.</p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {wishProducts.map((p) => {
                      const low = Math.min(
                        ...p.sizes.map((s) => s.discountPrice ?? s.price)
                      );
                      return (
                        <div
                          key={p.id}
                          className="rounded-xl border border-[#E6D5CC] p-4 flex flex-col justify-between"
                        >
                          <Link href={`/products/${p.id}`} className="block">
                            <img
                              src={p.image}
                              alt={p.name}
                              className="h-36 w-full object-contain bg-[#FAF5F0] rounded-lg p-2"
                            />
                            <p className="font-serif text-sm font-semibold mt-3">{p.name}</p>
                            <p className="text-xs font-bold text-[#4A0E17] mt-1">
                              From {formatBDT(low)}
                            </p>
                          </Link>
                          <div className="mt-3 flex gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                addToCart(p, p.sizes[0].size, low, 1);
                                showToast(`Added ${p.name} to cart.`);
                              }}
                              className="flex-1 rounded bg-[#4A0E17] text-[#FDFBF9] py-1.5 text-[11px] font-semibold cursor-pointer"
                            >
                              Move to Cart
                            </button>
                            <button
                              type="button"
                              onClick={() => toggleWishlist(p.id)}
                              className="rounded border border-[#E6D5CC] px-2.5 text-xs text-red-700 cursor-pointer"
                            >
                              ✕
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {tab === "later" && (
              <div className="rounded-2xl border border-[#E6D5CC] bg-white p-6">
                <h2 className="font-serif text-2xl text-[#4A0E17] mb-4">
                  Saved for Order Later
                </h2>
                {orderLater.length === 0 ? (
                  <p className="text-sm text-[#6E5659]">No saved Order Later items.</p>
                ) : (
                  <div className="space-y-3">
                    {orderLater.map((it) => (
                      <div
                        key={it.key}
                        className="flex items-center justify-between gap-4 rounded-xl border border-[#E6D5CC] p-4"
                      >
                        <div className="flex items-center gap-3">
                          <img
                            src={it.image}
                            alt={it.name}
                            className="h-14 w-14 rounded-lg object-cover border border-[#E6D5CC]"
                          />
                          <div>
                            <p className="font-semibold text-sm">{it.name}</p>
                            <p className="text-xs text-[#6E5659]">
                              {it.size} · {formatBDT(it.price)}
                            </p>
                          </div>
                        </div>
                        <div className="flex gap-2 text-xs">
                          <button
                            type="button"
                            onClick={() => {
                              moveToActiveCart(it.key);
                              showToast("Moved back to active cart.");
                            }}
                            className="rounded bg-[#4A0E17] text-[#FDFBF9] px-3 py-1.5 font-semibold cursor-pointer"
                          >
                            Move to Cart
                          </button>
                          <button
                            type="button"
                            onClick={() => removeFromOrderLater(it.key)}
                            className="rounded border border-[#E6D5CC] px-3 py-1.5 text-red-700 cursor-pointer"
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {tab === "addresses" && (
              <div className="rounded-2xl border border-[#E6D5CC] bg-white p-6 space-y-6">
                <h2 className="font-serif text-2xl text-[#4A0E17]">Address Book</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {addresses.map((a) => (
                    <div
                      key={a.id}
                      className="rounded-xl border border-[#E6D5CC] bg-[#FDFBF9] p-4 space-y-1.5 text-xs"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-sm text-[#4A0E17]">{a.label}</span>
                        {a.isDefault && (
                          <span className="rounded bg-[#4A0E17] text-[#FDFBF9] px-2 py-0.5 text-[10px]">
                            Default
                          </span>
                        )}
                      </div>
                      <p>{a.fullAddress}</p>
                      <p className="text-[#6E5659]">
                        {a.area} · {a.phone}
                      </p>
                      <div className="pt-2 flex gap-3">
                        {!a.isDefault && (
                          <button
                            type="button"
                            onClick={() =>
                              saveAddresses(
                                addresses.map((x) => ({ ...x, isDefault: x.id === a.id }))
                              )
                            }
                            className="text-[#4A0E17] font-semibold underline cursor-pointer"
                          >
                            Set Default
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() =>
                            saveAddresses(addresses.filter((x) => x.id !== a.id))
                          }
                          className="text-red-700 cursor-pointer"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                <form
                  onSubmit={handleAddAddress}
                  className="rounded-xl border border-[#E6D5CC] bg-[#F8F1EC]/60 p-5 space-y-3"
                >
                  <h3 className="font-serif text-lg text-[#4A0E17]">Add New Address</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <input
                      type="text"
                      value={addrLabel}
                      onChange={(e) => setAddrLabel(e.target.value)}
                      placeholder="Label (Home / Office)"
                      className="rounded-lg border border-[#E6D5CC] bg-white px-3 py-2 text-xs"
                    />
                    <input
                      type="tel"
                      value={addrPhone}
                      onChange={(e) => setAddrPhone(e.target.value)}
                      placeholder="Mobile Number"
                      className="rounded-lg border border-[#E6D5CC] bg-white px-3 py-2 text-xs"
                    />
                    <select
                      value={addrArea}
                      onChange={(e) =>
                        setAddrArea(e.target.value as "Inside Dhaka" | "Outside Dhaka")
                      }
                      className="rounded-lg border border-[#E6D5CC] bg-white px-3 py-2 text-xs"
                    >
                      <option value="Inside Dhaka">Inside Dhaka</option>
                      <option value="Outside Dhaka">Outside Dhaka</option>
                    </select>
                  </div>
                  <input
                    type="text"
                    required
                    value={addrText}
                    onChange={(e) => setAddrText(e.target.value)}
                    placeholder="Full street address..."
                    className="w-full rounded-lg border border-[#E6D5CC] bg-white px-3 py-2 text-xs"
                  />
                  <button
                    type="submit"
                    className="rounded-full bg-[#4A0E17] text-[#FDFBF9] px-5 py-2 text-xs uppercase tracking-widest font-semibold cursor-pointer"
                  >
                    Save Address
                  </button>
                </form>
              </div>
            )}

            {tab === "profile" && (
              <form
                onSubmit={handleSaveProfile}
                className="rounded-2xl border border-[#E6D5CC] bg-white p-6 space-y-4 max-w-xl"
              >
                <h2 className="font-serif text-2xl text-[#4A0E17]">Profile Settings</h2>
                <div>
                  <label className="block text-xs uppercase tracking-wider text-[#6E5659] mb-1">
                    Full Name
                  </label>
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full rounded-lg border border-[#E6D5CC] px-3.5 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-wider text-[#6E5659] mb-1">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full rounded-lg border border-[#E6D5CC] px-3.5 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-wider text-[#6E5659] mb-1">
                    Default Delivery Address
                  </label>
                  <textarea
                    rows={3}
                    value={defaultAddress}
                    onChange={(e) => setDefaultAddress(e.target.value)}
                    className="w-full rounded-lg border border-[#E6D5CC] px-3.5 py-2 text-sm"
                  />
                </div>
                <button
                  type="submit"
                  className="rounded-full bg-[#4A0E17] text-[#FDFBF9] px-6 py-2.5 text-xs uppercase tracking-widest font-semibold cursor-pointer"
                >
                  Save Changes
                </button>
              </form>
            )}
          </section>
        </div>
      </main>
    </ProtectedRoute>
  );
}

export default function DashboardPage() {
  return (
    <Suspense fallback={<div className="flex-1 bg-[#FDFBF9]" />}>
      <DashboardContent />
    </Suspense>
  );
}
