"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Product, formatBDT } from "@/lib/products";
import {
  ADMIN_SESSION_KEY,
  LOCAL_ADMIN_EMAIL,
  fetchAdminCustomers,
  loginUser,
} from "@/lib/api";
import { useAuth } from "@/context/AuthContext";

type TabKey =
  | "overview"
  | "products"
  | "orders"
  | "customers"
  | "coupons"
  | "inbox"
  | "settings";

type OrderStatus =
  | "Pending"
  | "Confirmed"
  | "Packed"
  | "Shipped"
  | "Delivered"
  | "Cancelled";

interface AdminOrder {
  id: string;
  customer: string;
  phone: string;
  city: string;
  itemsSummary: string;
  payment: "Cash on Delivery" | "SSLCOMMERZ (bKash)" | "SSLCOMMERZ (Card)";
  total: number;
  date: string;
  status: OrderStatus;
}

interface AdminCustomer {
  id: string;
  name: string;
  email: string;
  phone: string;
  orders: number;
  totalSpent: number;
  blocked: boolean;
}

interface AdminCoupon {
  id: string;
  code: string;
  discountPercent: number;
  minOrder: number;
  expiry: string;
  active: boolean;
}

interface InboxMessage {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  date: string;
  resolved: boolean;
}

interface StoreSettings {
  storeName: string;
  insideDhakaFee: number;
  outsideDhakaFee: number;
}

const STORAGE_KEYS = {
  products: "afw_admin_products",
  orders: "afw_admin_orders",
  customers: "afw_admin_customers",
  coupons: "afw_admin_coupons",
  inbox: "afw_admin_inbox",
  settings: "afw_admin_settings",
};

function readStorage<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export default function AdminPanelPage() {
  const router = useRouter();
  const { user, loading, refreshUser, logout } = useAuth();

  const [adminEmail, setAdminEmail] = useState("");
  const [adminPassword, setAdminPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [activeTab, setActiveTab] = useState<TabKey>("overview");
  const [hydrated, setHydrated] = useState(false);

  // Dynamic state (starts empty, loaded from localStorage / live FastAPI)
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [customers, setCustomers] = useState<AdminCustomer[]>([]);
  const [coupons, setCoupons] = useState<AdminCoupon[]>([]);
  const [inbox, setInbox] = useState<InboxMessage[]>([]);
  const [settings, setSettings] = useState<StoreSettings>({
    storeName: "Aura Fragrance World",
    insideDhakaFee: 80,
    outsideDhakaFee: 150,
  });
  const [settingsSaved, setSettingsSaved] = useState(false);

  // Add Product Form
  const [newName, setNewName] = useState("");
  const [newBrand, setNewBrand] = useState("Lattafa");
  const [newCategory, setNewCategory] = useState("Men");
  const [newType, setNewType] = useState<
    "Alcohol-Based" | "Halal / Non-Alcoholic"
  >("Alcohol-Based");
  const [newSize, setNewSize] = useState("100ml");
  const [newPrice, setNewPrice] = useState("");
  const [newStock, setNewStock] = useState("");

  // Add Order Form
  const [orderCustomer, setOrderCustomer] = useState("");
  const [orderPhone, setOrderPhone] = useState("");
  const [orderCity, setOrderCity] = useState("Dhaka (Inside)");
  const [orderItems, setOrderItems] = useState("");
  const [orderPayment, setOrderPayment] = useState<AdminOrder["payment"]>(
    "Cash on Delivery"
  );
  const [orderTotal, setOrderTotal] = useState("");

  // Add Coupon Form
  const [couponCode, setCouponCode] = useState("");
  const [couponDiscount, setCouponDiscount] = useState("");
  const [couponMinOrder, setCouponMinOrder] = useState("");
  const [couponExpiry, setCouponExpiry] = useState("2026-12-31");

  const isAdmin =
    user?.role === "admin" ||
    (typeof window !== "undefined" &&
      sessionStorage.getItem(ADMIN_SESSION_KEY) === "true");

  // Load persisted dynamic records + live FastAPI customers
  useEffect(() => {
    setProducts(readStorage<Product[]>(STORAGE_KEYS.products, []));
    setOrders(readStorage<AdminOrder[]>(STORAGE_KEYS.orders, []));
    setCustomers(readStorage<AdminCustomer[]>(STORAGE_KEYS.customers, []));
    setCoupons(readStorage<AdminCoupon[]>(STORAGE_KEYS.coupons, []));
    setInbox(readStorage<InboxMessage[]>(STORAGE_KEYS.inbox, []));
    setSettings(
      readStorage<StoreSettings>(STORAGE_KEYS.settings, {
        storeName: "Aura Fragrance World",
        insideDhakaFee: 80,
        outsideDhakaFee: 150,
      })
    );
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!isAdmin) return;
    fetchAdminCustomers().then((apiCustomers) => {
      if (apiCustomers.length > 0) {
        setCustomers(
          apiCustomers.map((c) => ({
            id: String(c.id),
            name: c.name,
            email: c.email,
            phone: c.phone || "N/A",
            orders: 0,
            totalSpent: 0,
            blocked: false,
          }))
        );
      }
    });
  }, [isAdmin]);

  // Persist changes to localStorage dynamically
  useEffect(() => {
    if (!hydrated) return;
    localStorage.setItem(STORAGE_KEYS.products, JSON.stringify(products));
  }, [products, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    localStorage.setItem(STORAGE_KEYS.orders, JSON.stringify(orders));
  }, [orders, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    localStorage.setItem(STORAGE_KEYS.customers, JSON.stringify(customers));
  }, [customers, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    localStorage.setItem(STORAGE_KEYS.coupons, JSON.stringify(coupons));
  }, [coupons, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    localStorage.setItem(STORAGE_KEYS.inbox, JSON.stringify(inbox));
  }, [inbox, hydrated]);

  async function handleAdminLogin(e: FormEvent) {
    e.preventDefault();
    setLoginError("");
    try {
      const res = await loginUser({
        email: adminEmail.trim(),
        password: adminPassword,
      });
      if (res.user.role !== "admin") {
        setLoginError("Access denied: This account is not an administrator.");
        return;
      }
      await refreshUser();
    } catch (err) {
      setLoginError(
        err instanceof Error ? err.message : "Invalid Admin ID or Password."
      );
    }
  }

  async function handleLogout() {
    await logout();
    router.push("/login");
  }

  function handleAddProduct(e: FormEvent) {
    e.preventDefault();
    if (!newName.trim() || !newPrice) return;
    const priceNum = Math.max(1, Number(newPrice));
    const stockNum = Math.max(0, Number(newStock) || 0);
    const id = `${newBrand.toLowerCase()}-${newName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")}-${Date.now().toString().slice(-4)}`;

    const sizeEntry = {
      label: newSize.trim() || "100ml",
      size: newSize.trim() || "100ml",
      price: priceNum,
      stock: stockNum,
    };

    const created: Product = {
      id,
      name: newName.trim(),
      brand: newBrand,
      category: newCategory,
      subCategory: newCategory,
      gender:
        newCategory === "Women"
          ? "Women"
          : newCategory === "Men"
            ? "Men"
            : "Unisex",
      audience:
        newCategory === "Women"
          ? "Women"
          : newCategory === "Men"
            ? "Men"
            : "Unisex",
      type: newType,
      isAlcoholFree: newType === "Halal / Non-Alcoholic",
      concentration:
        newType === "Halal / Non-Alcoholic"
          ? "100% Alcohol-Free Attar"
          : "Eau de Parfum (EDP)",
      sku: `AFW-${Date.now().toString().slice(-5)}`,
      origin: "United Arab Emirates",
      launchYear: 2026,
      rating: 0,
      reviewCount: 0,
      longevity: "8 – 10 Hours",
      projection: "Moderate",
      bestSeason: "All Seasons",
      description: `${newBrand} ${newName.trim()} (${newType}).`,
      fullStory: `${newBrand} ${newName.trim()} added via Admin Panel.`,
      notes: { top: [], middle: [], base: [] },
      sizes: [sizeEntry],
      variants: [sizeEntry],
      reviews: [],
    };

    setProducts((prev) => [created, ...prev]);
    setNewName("");
    setNewPrice("");
    setNewStock("");
  }

  function handleAdjustStock(productId: string, delta: number) {
    setProducts((prev) =>
      prev.map((p) => {
        if (p.id !== productId) return p;
        const updatedSizes = p.sizes.map((s, i) =>
          i === 0 ? { ...s, stock: Math.max(0, s.stock + delta) } : s
        );
        return { ...p, sizes: updatedSizes, variants: updatedSizes };
      })
    );
  }

  function handleDeleteProduct(productId: string) {
    setProducts((prev) => prev.filter((p) => p.id !== productId));
  }

  function handleAddOrder(e: FormEvent) {
    e.preventDefault();
    if (!orderCustomer.trim() || !orderItems.trim() || !orderTotal) return;
    const newOrder: AdminOrder = {
      id: `AFW-${Date.now().toString().slice(-4)}`,
      customer: orderCustomer.trim(),
      phone: orderPhone.trim() || "N/A",
      city: orderCity,
      itemsSummary: orderItems.trim(),
      payment: orderPayment,
      total: Math.max(0, Number(orderTotal) || 0),
      date: new Date().toISOString().slice(0, 10),
      status: "Pending",
    };
    setOrders((prev) => [newOrder, ...prev]);
    setOrderCustomer("");
    setOrderPhone("");
    setOrderItems("");
    setOrderTotal("");
  }

  function handleOrderStatusChange(orderId: string, status: OrderStatus) {
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status } : o))
    );
  }

  function handleDeleteOrder(orderId: string) {
    setOrders((prev) => prev.filter((o) => o.id !== orderId));
  }

  function handleToggleBlockCustomer(customerId: string) {
    setCustomers((prev) =>
      prev.map((c) => (c.id === customerId ? { ...c, blocked: !c.blocked } : c))
    );
  }

  function handleAddCoupon(e: FormEvent) {
    e.preventDefault();
    if (!couponCode.trim() || !couponDiscount) return;
    setCoupons((prev) => [
      {
        id: `CP-${Date.now()}`,
        code: couponCode.trim().toUpperCase(),
        discountPercent: Math.min(80, Math.max(1, Number(couponDiscount))),
        minOrder: Math.max(0, Number(couponMinOrder) || 0),
        expiry: couponExpiry,
        active: true,
      },
      ...prev,
    ]);
    setCouponCode("");
    setCouponDiscount("");
    setCouponMinOrder("");
  }

  function handleToggleResolved(msgId: string) {
    setInbox((prev) =>
      prev.map((m) => (m.id === msgId ? { ...m, resolved: !m.resolved } : m))
    );
  }

  function handleSaveSettings(e: FormEvent) {
    e.preventDefault();
    localStorage.setItem(STORAGE_KEYS.settings, JSON.stringify(settings));
    setSettingsSaved(true);
    setTimeout(() => setSettingsSaved(false), 2500);
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-[#FFF6E8] flex items-center justify-center text-sm text-[#6B4426]">
        Checking admin session...
      </main>
    );
  }

  if (!isAdmin) {
    return (
      <main className="min-h-screen bg-[#FFF6E8] flex items-center justify-center px-4 py-12 text-[#3E2A1F]">
        <section className="w-full max-w-md bg-white border border-[#D9A870]/60 rounded-2xl p-8 shadow-sm">
          <p className="text-xs uppercase tracking-[0.26em] text-[#A0673A] font-semibold mb-2">
            Aura Fragrance World
          </p>
          <h1 className="font-serif text-3xl font-bold text-[#3E2A1F] mb-1">
            Admin Panel Login
          </h1>
          <p className="text-sm text-[#6B4426] mb-6">
            Sign in with your administrator credentials.
          </p>

          <form onSubmit={handleAdminLogin} className="space-y-4">
            <div>
              <label className="block text-xs uppercase tracking-wider font-semibold mb-1.5">
                Admin ID / Email
              </label>
              <input
                type="email"
                required
                value={adminEmail}
                onChange={(e) => setAdminEmail(e.target.value)}
                placeholder={LOCAL_ADMIN_EMAIL}
                className="w-full rounded-xl border border-[#D9A870] bg-[#FFF6E8]/60 px-4 py-2.5 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs uppercase tracking-wider font-semibold mb-1.5">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  value={adminPassword}
                  onChange={(e) => setAdminPassword(e.target.value)}
                  placeholder="Enter admin password"
                  className="w-full rounded-xl border border-[#D9A870] bg-[#FFF6E8]/60 px-4 py-2.5 pr-16 text-sm"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-[#6B4426] cursor-pointer"
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            {loginError && (
              <p className="text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                {loginError}
              </p>
            )}

            <button
              type="submit"
              className="w-full bg-[#3E2A1F] hover:bg-[#6B4426] text-[#FFF6E8] py-3 rounded-full text-xs uppercase tracking-[0.2em] font-semibold transition cursor-pointer"
            >
              Sign In
            </button>
          </form>
        </section>
      </main>
    );
  }

  // Dynamic KPI Calculations
  const totalRevenue = orders
    .filter((o) => o.status !== "Cancelled")
    .reduce((sum, o) => sum + o.total, 0);
  const pendingOrdersCount = orders.filter((o) => o.status === "Pending").length;
  const lowStockCount = products.filter((p) =>
    p.sizes.some((s) => s.stock <= 5)
  ).length;

  // Dynamic Revenue By Date
  const revenueByDate = Object.entries(
    orders
      .filter((o) => o.status !== "Cancelled")
      .reduce<Record<string, number>>((acc, o) => {
        acc[o.date] = (acc[o.date] || 0) + o.total;
        return acc;
      }, {})
  ).slice(-6);
  const maxDayRevenue = Math.max(1, ...revenueByDate.map(([, val]) => val));

  const navItems: { key: TabKey; label: string }[] = [
    { key: "overview", label: "Overview" },
    { key: "products", label: `Products (${products.length})` },
    { key: "orders", label: `Orders (${orders.length})` },
    { key: "customers", label: `Customers (${customers.length})` },
    { key: "coupons", label: `Coupons (${coupons.length})` },
    {
      key: "inbox",
      label: `Contact Inbox (${inbox.filter((m) => !m.resolved).length})`,
    },
    { key: "settings", label: "Settings" },
  ];

  return (
    <div className="min-h-screen bg-[#FFF6E8] text-[#3E2A1F] flex flex-col lg:flex-row">
      <aside className="w-full lg:w-64 bg-[#3E2A1F] text-[#FFF6E8] p-6 flex flex-col justify-between shrink-0">
        <div>
          <div className="pb-5 mb-5 border-b border-[#D9A870]/25">
            <p className="text-[10px] uppercase tracking-[0.28em] text-[#D9A870]">
              Admin Workspace
            </p>
            <h1 className="font-serif text-xl font-bold mt-1">
              {settings.storeName}
            </h1>
            <p className="text-xs text-[#F4D9B6]/75 mt-0.5">
              {user?.email || LOCAL_ADMIN_EMAIL}
            </p>
          </div>

          <nav className="flex flex-wrap lg:flex-col gap-1.5">
            {navItems.map((item) => (
              <button
                key={item.key}
                type="button"
                onClick={() => setActiveTab(item.key)}
                className={`text-left px-4 py-2.5 rounded-xl text-sm font-medium transition cursor-pointer ${
                  activeTab === item.key
                    ? "bg-[#A0673A] text-[#FFF6E8]"
                    : "text-[#F4D9B6]/85 hover:bg-[#6B4426]/60"
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>
        </div>

        <div className="pt-6 mt-6 border-t border-[#D9A870]/25 flex flex-col gap-2">
          <Link
            href="/"
            className="text-center text-xs uppercase tracking-[0.16em] text-[#F4D9B6] hover:text-white py-2"
          >
            View Public Store →
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full border border-[#D9A870]/60 text-[#FFF6E8] hover:bg-[#D9A870] hover:text-[#3E2A1F] py-2 rounded-full text-xs uppercase tracking-[0.18em] font-semibold transition cursor-pointer"
          >
            Logout Admin
          </button>
        </div>
      </aside>

      <main className="flex-1 p-5 sm:p-8 max-w-6xl w-full mx-auto">
        {activeTab === "overview" && (
          <div className="space-y-6">
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-[#A0673A] font-semibold">
                Live Dashboard Overview
              </p>
              <h2 className="font-serif text-2xl sm:text-3xl font-bold">
                Store Performance &amp; Operations
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white border border-[#D9A870]/50 rounded-2xl p-5">
                <p className="text-xs uppercase tracking-wider text-[#6B4426]">
                  Total Revenue
                </p>
                <p className="text-2xl font-bold mt-1">
                  {formatBDT(totalRevenue)}
                </p>
              </div>
              <div className="bg-white border border-[#D9A870]/50 rounded-2xl p-5">
                <p className="text-xs uppercase tracking-wider text-[#6B4426]">
                  Pending Orders
                </p>
                <p className="text-2xl font-bold mt-1">{pendingOrdersCount}</p>
              </div>
              <div className="bg-white border border-[#D9A870]/50 rounded-2xl p-5">
                <p className="text-xs uppercase tracking-wider text-[#6B4426]">
                  Registered Customers
                </p>
                <p className="text-2xl font-bold mt-1">{customers.length}</p>
              </div>
              <div className="bg-white border border-[#D9A870]/50 rounded-2xl p-5">
                <p className="text-xs uppercase tracking-wider text-[#6B4426]">
                  Low-Stock Products
                </p>
                <p className="text-2xl font-bold mt-1 text-[#A0673A]">
                  {lowStockCount}
                </p>
              </div>
            </div>

            <div className="bg-white border border-[#D9A870]/50 rounded-2xl p-6">
              <h3 className="font-serif text-lg font-bold mb-4">
                Dynamic Sales Chart (BDT)
              </h3>
              {revenueByDate.length === 0 ? (
                <p className="text-sm text-[#6B4426] py-8 text-center">
                  No orders recorded yet. Add orders in the Orders tab to see
                  live sales analytics.
                </p>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-6 gap-3 items-end h-44 pt-4">
                  {revenueByDate.map(([date, val]) => {
                    const pct = Math.max(
                      12,
                      Math.round((val / maxDayRevenue) * 100)
                    );
                    return (
                      <div
                        key={date}
                        className="flex flex-col items-center h-full justify-end"
                      >
                        <span className="text-[11px] font-medium text-[#6B4426] mb-1">
                          {formatBDT(val)}
                        </span>
                        <div
                          className="w-full max-w-[44px] bg-[#A0673A] rounded-t-lg"
                          style={{ height: `${pct}%` }}
                        />
                        <span className="text-[11px] font-semibold mt-2">
                          {date.slice(5)}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === "products" && (
          <div className="space-y-6">
            <h2 className="font-serif text-2xl font-bold">
              Product &amp; Inventory Management
            </h2>

            <form
              onSubmit={handleAddProduct}
              className="bg-white border border-[#D9A870]/50 rounded-2xl p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 items-end"
            >
              <div>
                <label className="block text-xs font-semibold mb-1">
                  Perfume Name
                </label>
                <input
                  type="text"
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="e.g. Khamrah EDP"
                  className="w-full rounded-lg border border-[#D9A870] bg-[#FFF6E8]/60 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">
                  Brand
                </label>
                <input
                  type="text"
                  required
                  value={newBrand}
                  onChange={(e) => setNewBrand(e.target.value)}
                  placeholder="Lattafa"
                  className="w-full rounded-lg border border-[#D9A870] bg-[#FFF6E8]/60 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">
                  Category
                </label>
                <select
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value)}
                  className="w-full rounded-lg border border-[#D9A870] bg-[#FFF6E8]/60 px-3 py-2 text-sm"
                >
                  <option value="Men">Men</option>
                  <option value="Women">Women</option>
                  <option value="Halal / Non-Alcoholic">
                    Halal / Non-Alcoholic
                  </option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">
                  Formula
                </label>
                <select
                  value={newType}
                  onChange={(e) =>
                    setNewType(
                      e.target.value as
                        | "Alcohol-Based"
                        | "Halal / Non-Alcoholic"
                    )
                  }
                  className="w-full rounded-lg border border-[#D9A870] bg-[#FFF6E8]/60 px-3 py-2 text-sm"
                >
                  <option value="Alcohol-Based">Alcohol-Based</option>
                  <option value="Halal / Non-Alcoholic">
                    Halal / Non-Alcoholic
                  </option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Size</label>
                <input
                  type="text"
                  value={newSize}
                  onChange={(e) => setNewSize(e.target.value)}
                  placeholder="100ml / 12ml"
                  className="w-full rounded-lg border border-[#D9A870] bg-[#FFF6E8]/60 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">
                  Price (৳)
                </label>
                <input
                  type="number"
                  required
                  value={newPrice}
                  onChange={(e) => setNewPrice(e.target.value)}
                  placeholder="3450"
                  className="w-full rounded-lg border border-[#D9A870] bg-[#FFF6E8]/60 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">
                  Stock Qty
                </label>
                <input
                  type="number"
                  required
                  value={newStock}
                  onChange={(e) => setNewStock(e.target.value)}
                  placeholder="15"
                  className="w-full rounded-lg border border-[#D9A870] bg-[#FFF6E8]/60 px-3 py-2 text-sm"
                />
              </div>
              <button
                type="submit"
                className="bg-[#3E2A1F] hover:bg-[#6B4426] text-[#FFF6E8] py-2.5 px-4 rounded-lg text-xs uppercase tracking-wider font-semibold cursor-pointer"
              >
                + Add Product
              </button>
            </form>

            <div className="bg-white border border-[#D9A870]/50 rounded-2xl overflow-x-auto">
              {products.length === 0 ? (
                <p className="text-sm text-[#6B4426] p-8 text-center">
                  No products added yet. Use the form above to add perfumes
                  dynamically.
                </p>
              ) : (
                <table className="w-full text-left text-sm">
                  <thead className="bg-[#F4D9B6]/50 text-xs uppercase">
                    <tr>
                      <th className="px-4 py-3">Perfume</th>
                      <th className="px-4 py-3">Category / Formula</th>
                      <th className="px-4 py-3">Price</th>
                      <th className="px-4 py-3">Stock</th>
                      <th className="px-4 py-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#D9A870]/30">
                    {products.map((p) => {
                      const first = p.sizes[0];
                      return (
                        <tr key={p.id}>
                          <td className="px-4 py-3">
                            <p className="font-semibold">{p.name}</p>
                            <p className="text-xs text-[#6B4426]">
                              {p.brand} · {first?.size} · {p.sku}
                            </p>
                          </td>
                          <td className="px-4 py-3 text-xs">
                            {p.category} · {p.type}
                          </td>
                          <td className="px-4 py-3 font-medium">
                            {formatBDT(first?.price ?? 0)}
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => handleAdjustStock(p.id, -1)}
                                className="w-6 h-6 rounded border border-[#D9A870] text-xs font-bold cursor-pointer"
                              >
                                −
                              </button>
                              <span className="font-semibold w-7 text-center">
                                {first?.stock ?? 0}
                              </span>
                              <button
                                type="button"
                                onClick={() => handleAdjustStock(p.id, 1)}
                                className="w-6 h-6 rounded border border-[#D9A870] text-xs font-bold cursor-pointer"
                              >
                                +
                              </button>
                            </div>
                          </td>
                          <td className="px-4 py-3 text-right">
                            <button
                              type="button"
                              onClick={() => handleDeleteProduct(p.id)}
                              className="text-xs font-semibold text-red-700 hover:underline cursor-pointer"
                            >
                              Delete
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        )}

        {activeTab === "orders" && (
          <div className="space-y-5">
            <h2 className="font-serif text-2xl font-bold">Order Management</h2>

            <form
              onSubmit={handleAddOrder}
              className="bg-white border border-[#D9A870]/50 rounded-2xl p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 items-end"
            >
              <div>
                <label className="block text-xs font-semibold mb-1">
                  Customer Name
                </label>
                <input
                  type="text"
                  required
                  value={orderCustomer}
                  onChange={(e) => setOrderCustomer(e.target.value)}
                  placeholder="Customer full name"
                  className="w-full rounded-lg border border-[#D9A870] bg-[#FFF6E8]/60 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Phone</label>
                <input
                  type="text"
                  value={orderPhone}
                  onChange={(e) => setOrderPhone(e.target.value)}
                  placeholder="01XXXXXXXXX"
                  className="w-full rounded-lg border border-[#D9A870] bg-[#FFF6E8]/60 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Area</label>
                <select
                  value={orderCity}
                  onChange={(e) => setOrderCity(e.target.value)}
                  className="w-full rounded-lg border border-[#D9A870] bg-[#FFF6E8]/60 px-3 py-2 text-sm"
                >
                  <option>Dhaka (Inside)</option>
                  <option>Outside Dhaka</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">
                  Ordered Items
                </label>
                <input
                  type="text"
                  required
                  value={orderItems}
                  onChange={(e) => setOrderItems(e.target.value)}
                  placeholder="e.g. Khamrah 100ml × 1"
                  className="w-full rounded-lg border border-[#D9A870] bg-[#FFF6E8]/60 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">
                  Payment &amp; Total (৳)
                </label>
                <div className="flex gap-2">
                  <select
                    value={orderPayment}
                    onChange={(e) =>
                      setOrderPayment(e.target.value as AdminOrder["payment"])
                    }
                    className="w-1/2 rounded-lg border border-[#D9A870] bg-[#FFF6E8]/60 px-2 py-2 text-xs"
                  >
                    <option value="Cash on Delivery">COD</option>
                    <option value="SSLCOMMERZ (bKash)">bKash</option>
                    <option value="SSLCOMMERZ (Card)">Card</option>
                  </select>
                  <input
                    type="number"
                    required
                    value={orderTotal}
                    onChange={(e) => setOrderTotal(e.target.value)}
                    placeholder="3530"
                    className="w-1/2 rounded-lg border border-[#D9A870] bg-[#FFF6E8]/60 px-3 py-2 text-sm"
                  />
                </div>
              </div>
              <button
                type="submit"
                className="bg-[#3E2A1F] hover:bg-[#6B4426] text-[#FFF6E8] py-2.5 px-4 rounded-lg text-xs uppercase tracking-wider font-semibold cursor-pointer"
              >
                + Record Order
              </button>
            </form>

            <div className="bg-white border border-[#D9A870]/50 rounded-2xl overflow-x-auto">
              {orders.length === 0 ? (
                <p className="text-sm text-[#6B4426] p-8 text-center">
                  No orders yet. Orders placed or recorded will appear here.
                </p>
              ) : (
                <table className="w-full text-left text-sm">
                  <thead className="bg-[#F4D9B6]/50 text-xs uppercase">
                    <tr>
                      <th className="px-4 py-3">Order ID</th>
                      <th className="px-4 py-3">Customer</th>
                      <th className="px-4 py-3">Items</th>
                      <th className="px-4 py-3">Total</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3 text-right">Remove</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#D9A870]/30">
                    {orders.map((order) => (
                      <tr key={order.id}>
                        <td className="px-4 py-3 font-semibold">
                          {order.id}
                          <div className="text-xs font-normal text-[#6B4426]">
                            {order.date}
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <p className="font-medium">{order.customer}</p>
                          <p className="text-xs text-[#6B4426]">
                            {order.phone} · {order.city}
                          </p>
                        </td>
                        <td className="px-4 py-3 text-xs">
                          {order.itemsSummary}
                        </td>
                        <td className="px-4 py-3">
                          <p className="font-semibold">
                            {formatBDT(order.total)}
                          </p>
                          <p className="text-xs text-[#6B4426]">
                            {order.payment}
                          </p>
                        </td>
                        <td className="px-4 py-3">
                          <select
                            value={order.status}
                            onChange={(e) =>
                              handleOrderStatusChange(
                                order.id,
                                e.target.value as OrderStatus
                              )
                            }
                            className="rounded-lg border border-[#D9A870] bg-[#FFF6E8] px-2.5 py-1.5 text-xs font-semibold"
                          >
                            <option value="Pending">Pending</option>
                            <option value="Confirmed">Confirmed</option>
                            <option value="Packed">Packed</option>
                            <option value="Shipped">Shipped</option>
                            <option value="Delivered">Delivered</option>
                            <option value="Cancelled">Cancelled</option>
                          </select>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <button
                            type="button"
                            onClick={() => handleDeleteOrder(order.id)}
                            className="text-xs font-semibold text-red-700 hover:underline cursor-pointer"
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        )}

        {activeTab === "customers" && (
          <div className="space-y-5">
            <h2 className="font-serif text-2xl font-bold">
              Registered Customers
            </h2>
            <div className="bg-white border border-[#D9A870]/50 rounded-2xl overflow-x-auto">
              {customers.length === 0 ? (
                <p className="text-sm text-[#6B4426] p-8 text-center">
                  No registered customers loaded yet. Start the FastAPI backend
                  (GET /admin/customers) to sync live customer accounts.
                </p>
              ) : (
                <table className="w-full text-left text-sm">
                  <thead className="bg-[#F4D9B6]/50 text-xs uppercase">
                    <tr>
                      <th className="px-4 py-3">Customer</th>
                      <th className="px-4 py-3">Phone</th>
                      <th className="px-4 py-3 text-right">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#D9A870]/30">
                    {customers.map((c) => (
                      <tr key={c.id}>
                        <td className="px-4 py-3">
                          <p className="font-semibold">{c.name}</p>
                          <p className="text-xs text-[#6B4426]">{c.email}</p>
                        </td>
                        <td className="px-4 py-3 text-xs">{c.phone}</td>
                        <td className="px-4 py-3 text-right">
                          <button
                            type="button"
                            onClick={() => handleToggleBlockCustomer(c.id)}
                            className={`text-xs font-semibold px-3 py-1 rounded-full cursor-pointer ${
                              c.blocked
                                ? "bg-red-100 text-red-800"
                                : "bg-[#F4D9B6] text-[#3E2A1F]"
                            }`}
                          >
                            {c.blocked ? "Blocked (Unblock)" : "Active (Block)"}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        )}

        {activeTab === "coupons" && (
          <div className="space-y-5">
            <h2 className="font-serif text-2xl font-bold">
              Coupons &amp; Discounts
            </h2>
            <form
              onSubmit={handleAddCoupon}
              className="bg-white border border-[#D9A870]/50 rounded-2xl p-5 grid grid-cols-1 sm:grid-cols-5 gap-3 items-end"
            >
              <div>
                <label className="block text-xs font-semibold mb-1">Code</label>
                <input
                  type="text"
                  required
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value)}
                  placeholder="AURA10"
                  className="w-full rounded-lg border border-[#D9A870] bg-[#FFF6E8]/60 px-3 py-2 text-sm uppercase"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">
                  Discount (%)
                </label>
                <input
                  type="number"
                  required
                  value={couponDiscount}
                  onChange={(e) => setCouponDiscount(e.target.value)}
                  placeholder="10"
                  className="w-full rounded-lg border border-[#D9A870] bg-[#FFF6E8]/60 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">
                  Min Order (৳)
                </label>
                <input
                  type="number"
                  value={couponMinOrder}
                  onChange={(e) => setCouponMinOrder(e.target.value)}
                  placeholder="1500"
                  className="w-full rounded-lg border border-[#D9A870] bg-[#FFF6E8]/60 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">
                  Expiry
                </label>
                <input
                  type="date"
                  value={couponExpiry}
                  onChange={(e) => setCouponExpiry(e.target.value)}
                  className="w-full rounded-lg border border-[#D9A870] bg-[#FFF6E8]/60 px-3 py-2 text-sm"
                />
              </div>
              <button
                type="submit"
                className="bg-[#3E2A1F] hover:bg-[#6B4426] text-[#FFF6E8] py-2.5 px-4 rounded-lg text-xs uppercase tracking-wider font-semibold cursor-pointer"
              >
                + Create
              </button>
            </form>

            {coupons.length === 0 ? (
              <div className="bg-white border border-[#D9A870]/50 rounded-2xl p-8 text-center text-sm text-[#6B4426]">
                No coupons created yet.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {coupons.map((cp) => (
                  <div
                    key={cp.id}
                    className="bg-white border border-[#D9A870]/50 rounded-2xl p-5 flex items-center justify-between"
                  >
                    <div>
                      <p className="font-mono text-lg font-bold">{cp.code}</p>
                      <p className="text-xs text-[#6B4426]">
                        {cp.discountPercent}% off · Min {formatBDT(cp.minOrder)}{" "}
                        · Exp: {cp.expiry}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setCoupons((prev) => prev.filter((x) => x.id !== cp.id))
                      }
                      className="text-xs font-semibold text-red-700 hover:underline cursor-pointer"
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === "inbox" && (
          <div className="space-y-5">
            <h2 className="font-serif text-2xl font-bold">
              Contact Us Inquiries
            </h2>
            {inbox.length === 0 ? (
              <div className="bg-white border border-[#D9A870]/50 rounded-2xl p-8 text-center text-sm text-[#6B4426]">
                No customer inquiries yet. Messages submitted from Contact Us
                will appear here.
              </div>
            ) : (
              <div className="space-y-3">
                {inbox.map((msg) => (
                  <div
                    key={msg.id}
                    className="bg-white border border-[#D9A870]/50 rounded-2xl p-5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                      <div>
                        <h3 className="font-semibold text-base">
                          {msg.subject}
                        </h3>
                        <p className="text-xs text-[#6B4426]">
                          From: {msg.name} ({msg.email}) · {msg.date}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleToggleResolved(msg.id)}
                        className={`text-xs font-semibold px-3 py-1 rounded-full cursor-pointer ${
                          msg.resolved
                            ? "bg-[#F4D9B6] text-[#3E2A1F]"
                            : "bg-[#3E2A1F] text-[#FFF6E8]"
                        }`}
                      >
                        {msg.resolved ? "Resolved ✓" : "Mark Resolved"}
                      </button>
                    </div>
                    <p className="text-sm text-[#6B4426]">{msg.message}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === "settings" && (
          <div className="space-y-5 max-w-xl">
            <h2 className="font-serif text-2xl font-bold">Store Settings</h2>
            <form
              onSubmit={handleSaveSettings}
              className="bg-white border border-[#D9A870]/50 rounded-2xl p-6 space-y-4"
            >
              <div>
                <label className="block text-xs font-semibold mb-1">
                  Store Name
                </label>
                <input
                  type="text"
                  value={settings.storeName}
                  onChange={(e) =>
                    setSettings({ ...settings, storeName: e.target.value })
                  }
                  className="w-full rounded-lg border border-[#D9A870] bg-[#FFF6E8]/60 px-3 py-2 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold mb-1">
                    Inside Dhaka Delivery (৳)
                  </label>
                  <input
                    type="number"
                    value={settings.insideDhakaFee}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        insideDhakaFee: Number(e.target.value) || 0,
                      })
                    }
                    className="w-full rounded-lg border border-[#D9A870] bg-[#FFF6E8]/60 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">
                    Outside Dhaka Delivery (৳)
                  </label>
                  <input
                    type="number"
                    value={settings.outsideDhakaFee}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        outsideDhakaFee: Number(e.target.value) || 0,
                      })
                    }
                    className="w-full rounded-lg border border-[#D9A870] bg-[#FFF6E8]/60 px-3 py-2 text-sm"
                  />
                </div>
              </div>
              <button
                type="submit"
                className="bg-[#3E2A1F] hover:bg-[#6B4426] text-[#FFF6E8] px-6 py-2.5 rounded-full text-xs uppercase tracking-[0.18em] font-semibold cursor-pointer"
              >
                Save Settings
              </button>
              {settingsSaved && (
                <p className="text-xs font-semibold text-[#6B4426]">
                  ✓ Settings saved dynamically.
                </p>
              )}
            </form>
          </div>
        )}
      </main>
    </div>
  );
}