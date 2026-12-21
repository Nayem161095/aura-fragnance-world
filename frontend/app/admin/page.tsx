"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import {
  Coupon,
  OrderRecord,
  StoreSettings,
  useStore,
} from "@/context/StoreContext";
import {
  ApiError,
  User,
  addAdminProduct,
  createCouponAPI,
  createHeroSlideAPI,
  deleteAdminProduct,
  deleteCouponAPI,
  deleteHeroSlideAPI,
  fetchAdminCustomers,
  fetchAdminInquiries,
  fetchAdminOrders,
  fetchCouponsAPI,
  fetchHeroSlidesAPI,
  fetchStoreSettingsAPI,
  loginUser,
  toggleCustomerBlockAPI,
  toggleCustomerBlockStatus,
  updateAdminOrderStatusAPI,
  updateAdminProduct,
  updateStoreSettingsAPI,
} from "@/lib/api";
import {
  HeroSlide,
  Product,
  formatBDT,
  getAllProducts,
  getHeroSlides,
  saveCatalogProducts,
  saveHeroSlides,
} from "@/lib/products";

type AdminTab =
  | "overview"
  | "products"
  | "orders"
  | "inventory"
  | "customers"
  | "coupons"
  | "banners"
  | "reviews"
  | "inbox"
  | "reports"
  | "settings";

interface InquiryItem {
  id: string | number;
  name: string;
  email: string;
  phone?: string;
  subject: string;
  message: string;
  date: string;
  resolved: boolean;
}

const BACKEND_ORDER_STATUSES = [
  "Pending",
  "Confirmed",
  "Shipped",
  "Delivered",
  "Cancelled",
] as const;

const ALL_LOCAL_ORDER_STATUSES = [
  "Pending",
  "Confirmed",
  "Packed",
  "Shipped",
  "Delivered",
  "Cancelled",
  "Returned",
] as const;

function asString(value: unknown, fallback = ""): string {
  return typeof value === "string" ? value : fallback;
}

function asNumber(value: unknown, fallback = 0): number {
  if (value === null || value === undefined || value === "") return fallback;
  const num = Number(value);
  return Number.isFinite(num) ? num : fallback;
}

function escapeHtml(value: unknown): string {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function isNumericId(value: string | number): boolean {
  return /^\d+$/.test(String(value));
}

export default function AdminDashboardPage() {
  const { user, refreshUser, logout } = useAuth();
  const {
    orders,
    updateOrderStatus,
    coupons,
    saveCoupons,
    settings,
    saveSettings,
  } = useStore();

  const [tab, setTab] = useState<AdminTab>("overview");
  const [products, setProducts] = useState<Product[]>([]);
  const [customers, setCustomers] = useState<User[]>([]);
  const [apiOrders, setApiOrders] = useState<OrderRecord[]>([]);
  const [slides, setSlides] = useState<HeroSlide[]>([]);
  const [inquiries, setInquiries] = useState<InquiryItem[]>([]);
  const [toast, setToast] = useState<string | null>(null);
  const [syncNotice, setSyncNotice] = useState<string | null>(null);

  // Admin Login Form (if visiting /admin directly while signed out)
  const [adminEmail, setAdminEmail] = useState("");
  const [adminPassword, setAdminPassword] = useState("");
  const [loginErr, setLoginErr] = useState("");

  // Add Product Form
  const [pName, setPName] = useState("");
  const [pBrand, setPBrand] = useState("Lattafa");
  const [pCategory, setPCategory] = useState("Men");
  const [pGender, setPGender] = useState<"Men" | "Women" | "Unisex">("Unisex");
  const [pAlcohol, setPAlcohol] = useState<"Alcohol-Based" | "Non-Alcoholic">(
    "Alcohol-Based"
  );
  const [pSize, setPSize] = useState("100ml Full Box");
  const [pPrice, setPPrice] = useState("");
  const [pStock, setPStock] = useState("20");
  const [pImage, setPImage] = useState("");
  const [pDesc, setPDesc] = useState("");

  // Order filter
  const [orderFilter, setOrderFilter] = useState<string>("All");
  const [orderSearch, setOrderSearch] = useState("");

  // Coupon form
  const [cCode, setCCode] = useState("");
  const [cPercent, setCPercent] = useState("15");
  const [cMin, setCMin] = useState("1000");

  // Banner form
  const [bTitle, setBTitle] = useState("");
  const [bEyebrow, setBEyebrow] = useState("NEW ARRIVAL");
  const [bSub, setBSub] = useState("");
  const [bImg, setBImg] = useState("");
  const [bProdId, setBProdId] = useState("lattafa-khamrah");

  // Settings local draft
  const [settingsDraft, setSettingsDraft] = useState<StoreSettings>(settings);
  const latestSettingsRef = useRef<StoreSettings>(settings);

  const isAdmin = user?.role === "admin";

  useEffect(() => {
    latestSettingsRef.current = settings;
    setSettingsDraft(settings);
  }, [settings]);

  useEffect(() => {
    if (!isAdmin) return;
    setSyncNotice(null);
    setProducts(getAllProducts(true));
    setSlides(getHeroSlides());

    const reportSyncError = (label: string, err: unknown) => {
      if (err instanceof ApiError) {
        setSyncNotice(`${label}: ${err.message} (HTTP ${err.status})`);
      }
    };

    // Fetch customers from API (with opt-in local fallback inside api.ts)
    fetchAdminCustomers()
      .then(setCustomers)
      .catch((err) => reportSyncError("Customers", err));

    // Fetch orders from API (FastAPI returns a plain array)
    fetchAdminOrders()
      .then((data) => {
        const rawList = Array.isArray(data) ? data : [];
        if (rawList.length > 0) {
         const normalized: OrderRecord[] = rawList.map((o): OrderRecord => {
          const shippingAddress = o.shipping_address || "Bangladesh";
          const addr = shippingAddress.toLowerCase();
          const total = Number(o.total_amount ?? 0);
          const discount = Number(o.discount_amount ?? 0);
          return {
            id: String(o.order_id),
            customerName: o.customer_name || "Customer",
            customerEmail: "N/A",
            customerPhone: "N/A",
            address: shippingAddress,
            area:
              addr.includes("dhaka") && !addr.includes("outside dhaka")
                ? "Inside Dhaka"
                : "Outside Dhaka",
            paymentMethod: "COD",
            status: (o.status || "Pending") as OrderRecord["status"],
            subtotal: total + discount,
            discount,
            deliveryCharge: 0,
            total,
            createdAt: o.created_at || new Date().toISOString(),
            items: [],
          };
        });
          setApiOrders(normalized);
        }
      })
      .catch((err) => reportSyncError("Orders", err));

    // Load local inquiries + merge API inquiries (preserve local resolved flag)
    let localInq: InquiryItem[] = [];
    try {
      const parsed: unknown = JSON.parse(
        localStorage.getItem("afw_admin_inquiries") || "[]"
      );
      if (Array.isArray(parsed)) {
        localInq = parsed as InquiryItem[];
      }
    } catch {
      localInq = [];
    }
    setInquiries(localInq);
    const localMap = new Map(localInq.map((x) => [String(x.id), x]));

    fetchAdminInquiries()
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          const apiInq: InquiryItem[] = data.map((item) => {
            const localMatch = localMap.get(String(item.id));
            return {
              id: item.id,
              name: item.name,
              email: item.email,
              phone: localMatch?.phone || "",
              subject: item.subject || "General Inquiry",
              message: item.message,
              date: item.created_at
                ? String(item.created_at).split("T")[0]
                : new Date().toISOString().split("T")[0],
              resolved: Boolean(localMatch?.resolved),
            };
          });
          const existingIds = new Set(apiInq.map((x) => String(x.id)));
          setInquiries([
            ...apiInq,
            ...localInq.filter((x) => !existingIds.has(String(x.id))),
          ]);
        }
      })
      .catch((err) => reportSyncError("Inquiries", err));

    // Pending backend endpoint: GET /coupons (returns [] on 404 inside api.ts)
    fetchCouponsAPI()
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          const mapped: Coupon[] = data
            .map((c) => ({
              code: asString(c.code).trim().toUpperCase(),
              discountPercent: asNumber(
                c.discount_percent ?? c.discountPercent,
                0
              ),
              minOrder: asNumber(c.min_order ?? c.minOrder, 0),
              active: c.active !== false,
              expiry: asString(c.expiry, "2026-12-31"),
            }))
            .filter((c) => Boolean(c.code));
          if (mapped.length > 0) {
            saveCoupons(mapped);
          }
        }
      })
      .catch(() => {});

    // Pending backend endpoint: GET /hero-slides (returns [] on 404 inside api.ts)
    fetchHeroSlidesAPI()
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          const mapped: HeroSlide[] = data.map((s) => ({
            id: String(s.id ?? ""),
            eyebrow: asString(s.eyebrow, "FEATURED"),
            title: asString(s.title),
            subtitle: asString(s.subtitle),
            ctaLabel: asString(s.cta_label ?? s.ctaLabel, "SHOP NOW"),
            productId: asString(s.product_id ?? s.productId),
            image: asString(s.image),
            priceNote: asString(
              s.price_note ?? s.priceNote,
              "Available Nationwide in BD"
            ),
          }));
          setSlides(mapped);
          saveHeroSlides(mapped);
        }
      })
      .catch(() => {});

    // Pending backend endpoint: GET /store-settings (returns null on 404 inside api.ts)
    fetchStoreSettingsAPI()
      .then((data) => {
        if (data && typeof data === "object") {
          const mapped: StoreSettings = {
            ...latestSettingsRef.current,
            storePhone:
              typeof data.store_phone === "string" && data.store_phone.trim()
                ? data.store_phone
                : latestSettingsRef.current.storePhone,
            storeEmail:
              typeof data.store_email === "string" && data.store_email.trim()
                ? data.store_email
                : latestSettingsRef.current.storeEmail,
            dhakaDelivery: asNumber(
              data.dhaka_delivery,
              latestSettingsRef.current.dhakaDelivery
            ),
            outsideDhakaDelivery: asNumber(
              data.outside_dhaka_delivery,
              latestSettingsRef.current.outsideDhakaDelivery
            ),
          };
          setSettingsDraft(mapped);
          saveSettings(mapped);
        }
      })
      .catch(() => {});
  }, [isAdmin]);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3200);
  };

  const handleAdminSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginErr("");
    try {
      const res = await loginUser({
        email: adminEmail,
        password: adminPassword,
      });
      if (res.user.role !== "admin") {
        await logout();
        setLoginErr("This account does not have Administrator privileges.");
        return;
      }
      await refreshUser();
    } catch (err) {
      setLoginErr(
        err instanceof Error ? err.message : "Invalid admin credentials."
      );
    }
  };

  // Prefer backend API orders when available, fallback to local store orders
  const displayOrders = apiOrders.length > 0 ? apiOrders : orders;

  // Dynamic KPIs
  const totalSales = useMemo(
    () =>
      displayOrders
        .filter((o) => o.status !== "Cancelled" && o.status !== "Returned")
        .reduce((s, o) => s + o.total, 0),
    [displayOrders]
  );
  const todayStr = new Date().toISOString().split("T")[0];
  const todayOrders = displayOrders.filter((o) =>
    (o.createdAt || "").startsWith(todayStr)
  ).length;
  const pendingOrders = displayOrders.filter(
    (o) => o.status === "Pending"
  ).length;
  const lowStockProducts = products.filter((p) => p.stock < 10);

  const filteredOrders = useMemo(() => {
    return displayOrders.filter((o) => {
      if (orderFilter !== "All" && o.status !== orderFilter) return false;
      if (orderSearch.trim()) {
        const q = orderSearch.toLowerCase();
        return (
          o.id.toLowerCase().includes(q) ||
          o.customerName.toLowerCase().includes(q) ||
          o.customerPhone.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [displayOrders, orderFilter, orderSearch]);

  // Product CRUD (Connected to Backend API + network-only local fallback)
  const handleAddProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pName.trim() || !pPrice) return;
    const priceNum = Number(pPrice);
    const stockNum = Number(pStock);
    if (!Number.isFinite(priceNum) || priceNum <= 0) {
      showToast("Price must be a positive number.");
      return;
    }
    if (!Number.isFinite(stockNum) || stockNum < 0) {
      showToast("Stock must be 0 or higher.");
      return;
    }

    const parsedSizeMl = parseInt(pSize, 10) || 100;
    const slug = `${pBrand}-${pName}`
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");

    let createdId = `${slug}-${Date.now().toString().slice(-4)}`;
    let syncedWithBackend = false;

    try {
      const apiRes = await addAdminProduct({
        name: pName.trim(),
        brand_name: pBrand.trim() || "Aura",
        category_name: pCategory,
        gender: pGender,
        price: priceNum,
        size_ml: parsedSizeMl,
        description:
          pDesc.trim() ||
          `${pName.trim()} by ${pBrand}. 100% authentic fragrance available across Bangladesh.`,
        image_url:
          pImage.trim() ||
          "https://img.magnific.com/premium-photo/photo-luxury-golden-color-perfume-bottle-with-candle-light-blur-background_987842-79.jpg?semt=ais_hybrid&w=740&q=80",
        stock: Math.floor(stockNum),
      });
      if (apiRes?.id) {
        createdId = String(apiRes.id);
        syncedWithBackend = true;
      }
    } catch (err) {
      if (err instanceof ApiError) {
        showToast(`Failed (${err.status}): ${err.message}`);
        return;
      }
    }

    const newProd: Product = {
      id: createdId,
      name: pName.trim(),
      brand: pBrand.trim() || "Aura",
      category: pCategory,
      gender: pGender,
      alcoholType: pAlcohol,
      concentration:
        pAlcohol === "Non-Alcoholic"
          ? "Concentrated Perfume Oil (Attar)"
          : "Eau de Parfum (EDP)",
      origin: "Dubai, UAE",
      longevity: "8 - 12 Hours",
      projection: "Moderate to Strong",
      season: "All Season",
      sku: `AFW-${Date.now().toString().slice(-5)}`,
      stock: Math.floor(stockNum),
      rating: 5.0,
      reviewCount: 0,
      badge: "New",
      active: true,
      image:
        pImage.trim() ||
        "https://img.magnific.com/premium-photo/photo-luxury-golden-color-perfume-bottle-with-candle-light-blur-background_987842-79.jpg?semt=ais_hybrid&w=740&q=80",
      shortDescription:
        pDesc.trim() ||
        `Authentic ${pName.trim()} curated by Aura Fragrance World.`,
      description:
        pDesc.trim() ||
        `${pName.trim()} by ${pBrand}. 100% authentic fragrance available across Bangladesh.`,
      usageTips: "Apply lightly on clothes and pulse points.",
      notes: {
        top: ["Bergamot", "Spices"],
        middle: ["Amber", "Rose"],
        base: ["Oud", "Musk", "Vanilla"],
      },
      sizes: [
        {
          size: pSize.trim() || "100ml",
          price: priceNum,
          stock: Math.floor(stockNum),
        },
      ],
      variants: [
        {
          size: pSize.trim() || "100ml",
          price: priceNum,
          stock: Math.floor(stockNum),
        },
      ],
      reviews: [],
    };

    const next = [newProd, ...products];
    setProducts(next);
    saveCatalogProducts(next);
    setPName("");
    setPPrice("");
    setPImage("");
    setPDesc("");
    showToast(
      syncedWithBackend
        ? `Added "${newProd.name}" to database & live storefront!`
        : `Added "${newProd.name}" locally (backend offline).`
    );
  };

  const handleToggleProductActive = (id: string) => {
    const next = products.map((p) =>
      p.id === id ? { ...p, active: p.active === false ? true : false } : p
    );
    setProducts(next);
    saveCatalogProducts(next);
    showToast("Product visibility updated locally.");
  };

  const handleDeleteProduct = async (id: string) => {
    if (isNumericId(id)) {
      try {
        await deleteAdminProduct(id);
      } catch (err) {
        if (err instanceof ApiError) {
          showToast(`Cannot delete (${err.status}): ${err.message}`);
          return;
        }
      }
    }
    const next = products.filter((p) => p.id !== id);
    setProducts(next);
    saveCatalogProducts(next);
    showToast("Product deleted from catalog.");
  };

  const handleAdjustStock = async (id: string, delta: number) => {
    const target = products.find((p) => p.id === id);
    if (!target) return;
    const updatedStock = Math.max(0, target.stock + delta);

    if (isNumericId(id)) {
      try {
        await updateAdminProduct(id, { stock: updatedStock });
      } catch (err) {
        if (err instanceof ApiError) {
          showToast(`Stock update failed (${err.status}): ${err.message}`);
          return;
        }
      }
    }

    const next = products.map((p) => {
      if (p.id !== id) return p;
      const updatedSizes = p.sizes.map((s) => ({
        ...s,
        stock: Math.max(0, s.stock + delta),
      }));
      return {
        ...p,
        stock: updatedStock,
        sizes: updatedSizes,
        variants: updatedSizes,
      };
    });
    setProducts(next);
    saveCatalogProducts(next);
  };

  // Order Status Update (Connected to Backend API + network-only fallback)
  const handleOrderStatusChange = async (
    orderId: string,
    newStatus: OrderRecord["status"]
  ) => {
    if (isNumericId(orderId)) {
      try {
        const res = await updateAdminOrderStatusAPI(orderId, newStatus);
        const confirmedStatus = (res.status || newStatus) as OrderRecord["status"];
        setApiOrders((prev) =>
          prev.map((o) =>
            o.id === orderId ? { ...o, status: confirmedStatus } : o
          )
        );
        showToast(
          `Order #${orderId} updated to ${confirmedStatus} (Database synced).`
        );
        return;
      } catch (err) {
        if (err instanceof ApiError) {
          showToast(`Status update failed (${err.status}): ${err.message}`);
          return;
        }
      }
    }
    updateOrderStatus(orderId, newStatus);
    showToast(`Order ${orderId} updated to ${newStatus} (local).`);
  };

  // Customer Block/Unblock (Connected to Backend API + network-only fallback)
  const handleToggleCustomerBlock = async (customer: User) => {
    if (typeof customer.id === "number" || isNumericId(customer.id)) {
      try {
        const res = await toggleCustomerBlockAPI(customer.id);
        setCustomers((prev) =>
          prev.map((c) =>
            String(c.id) === String(customer.id)
              ? { ...c, blocked: res.blocked ?? !c.blocked }
              : c
          )
        );
        showToast(
          `Updated account status for ${customer.email} (Database synced).`
        );
        return;
      } catch (err) {
        if (err instanceof ApiError) {
          showToast(`Block update failed (${err.status}): ${err.message}`);
          return;
        }
      }
    }
    setCustomers(toggleCustomerBlockStatus(customer.email));
    showToast(`Updated account status for ${customer.email} (local).`);
  };

  // Coupon CRUD (Pending backend endpoints -> 404 falls back locally)
  const handleAddCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cCode.trim()) return;
    const normalizedCode = cCode.trim().toUpperCase();
    const discountPercent = Number(cPercent) || 10;
    const minOrder = Number(cMin) || 500;
    let synced = false;

    try {
      await createCouponAPI({
        code: normalizedCode,
        discount_percent: discountPercent,
        min_order: minOrder,
        active: true,
        expiry: "2026-12-31",
      });
      synced = true;
    } catch (err) {
      if (err instanceof ApiError && err.status !== 404) {
        showToast(`Coupon error (${err.status}): ${err.message}`);
        return;
      }
    }

    const item: Coupon = {
      code: normalizedCode,
      discountPercent,
      minOrder,
      active: true,
      expiry: "2026-12-31",
    };
    const filtered = coupons.filter((c) => c.code !== normalizedCode);
    saveCoupons([item, ...filtered]);
    setCCode("");
    showToast(
      synced
        ? `Coupon ${item.code} saved to database!`
        : `Coupon ${item.code} saved locally (backend endpoint pending).`
    );
  };

  const handleDeleteCoupon = async (code: string) => {
    let synced = false;
    try {
      await deleteCouponAPI(code);
      synced = true;
    } catch (err) {
      if (err instanceof ApiError && err.status !== 404) {
        showToast(`Delete failed (${err.status}): ${err.message}`);
        return;
      }
    }
    saveCoupons(coupons.filter((x) => x.code !== code));
    showToast(
      synced
        ? `Coupon ${code} deleted from database.`
        : `Coupon ${code} removed locally (backend endpoint pending).`
    );
  };

  // Banner CRUD (Pending backend endpoints -> 404 falls back locally)
  const handleAddSlide = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bTitle.trim()) return;
    const eyebrow = bEyebrow.trim() || "FEATURED";
    const title = bTitle.trim();
    const subtitle =
      bSub.trim() || "Discover our newest authentic fragrance arrival.";
    const image =
      bImg.trim() ||
      products.find((p) => p.id === bProdId)?.image ||
      slides[0]?.image ||
      "";
    let slideId = `slide-${Date.now()}`;
    let synced = false;

    try {
      const apiRes = await createHeroSlideAPI({
        eyebrow,
        title,
        subtitle,
        cta_label: "SHOP NOW",
        product_id: bProdId,
        image,
        price_note: "Available Nationwide in BD",
      });
      if (apiRes?.id !== undefined) {
        slideId = String(apiRes.id);
        synced = true;
      }
    } catch (err) {
      if (err instanceof ApiError && err.status !== 404) {
        showToast(`Slide error (${err.status}): ${err.message}`);
        return;
      }
    }

    const next: HeroSlide[] = [
      {
        id: slideId,
        eyebrow,
        title,
        subtitle,
        ctaLabel: "SHOP NOW",
        productId: bProdId,
        image,
        priceNote: "Available Nationwide in BD",
      },
      ...slides,
    ];
    setSlides(next);
    saveHeroSlides(next);
    setBTitle("");
    setBSub("");
    setBImg("");
    showToast(
      synced
        ? "Homepage slide saved to database!"
        : "Homepage slide saved locally (backend endpoint pending)."
    );
  };

  const handleDeleteSlide = async (slideId: string) => {
    let synced = false;
    if (isNumericId(slideId)) {
      try {
        await deleteHeroSlideAPI(slideId);
        synced = true;
      } catch (err) {
        if (err instanceof ApiError && err.status !== 404) {
          showToast(`Delete failed (${err.status}): ${err.message}`);
          return;
        }
      }
    }
    const next = slides.filter((x) => x.id !== slideId);
    setSlides(next);
    saveHeroSlides(next);
    showToast(
      synced
        ? "Slide deleted from database."
        : "Slide removed locally (backend endpoint pending)."
    );
  };

  // Store Settings (Pending backend endpoint -> 404 falls back locally)
  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    let synced = false;
    try {
      await updateStoreSettingsAPI({
        store_phone: settingsDraft.storePhone,
        store_email: settingsDraft.storeEmail,
        dhaka_delivery: Number(settingsDraft.dhakaDelivery) || 0,
        outside_dhaka_delivery: Number(settingsDraft.outsideDhakaDelivery) || 0,
      });
      synced = true;
    } catch (err) {
      if (err instanceof ApiError && err.status !== 404) {
        showToast(`Settings error (${err.status}): ${err.message}`);
        return;
      }
    }
    saveSettings(settingsDraft);
    showToast(
      synced
        ? "Store settings saved to database!"
        : "Store settings saved locally (backend endpoint pending)."
    );
  };

  // Export CSV Report (RFC 4180 quote-escaped)
  const handleExportCSV = () => {
    const rows = [
      [
        "Order ID",
        "Date",
        "Customer",
        "Phone",
        "Area",
        "Payment",
        "Status",
        "Total (BDT)",
      ],
      ...displayOrders.map((o) => [
        o.id,
        o.createdAt ? o.createdAt.split("T")[0] : "N/A",
        o.customerName,
        o.customerPhone,
        o.area,
        o.paymentMethod,
        o.status,
        String(o.total),
      ]),
    ];
    const csv = rows
      .map((r) =>
        r.map((v) => `"${String(v ?? "").replace(/"/g, '""')}"`).join(",")
      )
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `aura-sales-report-${todayStr}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Clean Print / Save PDF utility (HTML-escaped)
  const handlePrintOrders = (list: OrderRecord[]) => {
    const win = window.open("", "_blank", "width=900,height=700");
    if (!win) {
      alert("Pop-up blocked! Please allow pop-ups to print.");
      return;
    }

    const rowsHtml = list
      .map(
        (o) => `
        <tr>
          <td><strong>${escapeHtml(o.id)}</strong></td>
          <td>${escapeHtml(o.createdAt ? o.createdAt.split("T")[0] : "N/A")}</td>
          <td>${escapeHtml(o.customerName)}</td>
          <td>${escapeHtml(o.customerPhone)}</td>
          <td>${escapeHtml(o.area || "N/A")}</td>
          <td>${escapeHtml(o.paymentMethod)}</td>
          <td>${escapeHtml(o.status)}</td>
          <td style="text-align:right;"><strong>৳${escapeHtml(o.total)}</strong></td>
        </tr>
      `
      )
      .join("");

    win.document.write(`
      <html>
        <head>
          <title>Aura Fragrance World — Order History</title>
          <style>
            body { font-family: Arial, sans-serif; padding: 24px; color: #2A181B; }
            h1 { color: #4A0E17; margin-bottom: 4px; }
            p { font-size: 12px; color: #6E5659; margin-top: 0; }
            table { width: 100%; border-collapse: collapse; margin-top: 16px; font-size: 12px; }
            th, td { border: 1px solid #E6D5CC; padding: 8px 10px; text-align: left; }
            th { background-color: #F8F1EC; color: #4A0E17; }
          </style>
        </head>
        <body>
          <h1>Aura Fragrance World</h1>
          <p>Order History Report • Generated: ${escapeHtml(new Date().toLocaleDateString())}</p>
          <table>
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Date</th>
                <th>Customer Name</th>
                <th>Phone</th>
                <th>Address / Area</th>
                <th>Payment</th>
                <th>Status</th>
                <th style="text-align:right;">Total</th>
              </tr>
            </thead>
            <tbody>
              ${rowsHtml || '<tr><td colspan="8" style="text-align:center;">No orders found</td></tr>'}
            </tbody>
          </table>
        </body>
      </html>
    `);
    win.document.close();
    win.focus();
    setTimeout(() => win.print(), 300);
  };

  // Admin Login Gate
  if (!isAdmin) {
    return (
      <main className="flex-1 bg-[#F8F1EC] flex items-center justify-center px-4 py-16">
        <div className="max-w-md w-full rounded-2xl bg-[#FDFBF9] border border-[#E6D5CC] p-8 shadow-xl">
          <p className="text-[10px] uppercase tracking-[0.28em] text-[#6E5659]">
            Restricted Access
          </p>
          <h1 className="font-serif text-3xl text-[#4A0E17] mt-1">
            Admin Sign In
          </h1>
          <div className="w-10 h-0.5 bg-[#C99A96] my-4" />
          {loginErr && (
            <div className="mb-4 rounded-lg bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs text-red-700">
              {loginErr}
            </div>
          )}
          <form onSubmit={handleAdminSignIn} className="space-y-4">
            <input
              type="email"
              required
              value={adminEmail}
              onChange={(e) => setAdminEmail(e.target.value)}
              placeholder="Admin Email"
              className="w-full rounded-lg border border-[#E6D5CC] bg-white px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#4A0E17]"
            />
            <input
              type="password"
              required
              value={adminPassword}
              onChange={(e) => setAdminPassword(e.target.value)}
              placeholder="Admin Password"
              className="w-full rounded-lg border border-[#E6D5CC] bg-white px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#4A0E17]"
            />
            <button
              type="submit"
              className="w-full rounded-full bg-[#4A0E17] text-[#FDFBF9] py-3 text-xs uppercase tracking-[0.2em] font-semibold hover:bg-[#6B1D2B] cursor-pointer"
            >
              Sign In to Admin Panel
            </button>
          </form>
          <p className="mt-4 text-[11px] text-[#6E5659]">
            Use the admin credentials configured in backend{" "}
            <code className="rounded bg-[#F8F1EC] px-1 py-0.5">.env</code> (
            <code>ADMIN_EMAIL</code> / <code>ADMIN_PASSWORD</code>).
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="flex-1 bg-[#FDFBF9] text-[#2A181B]">
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 rounded-xl bg-[#4A0E17] text-[#FDFBF9] border border-[#D4AF8F] px-5 py-3 text-xs shadow-2xl">
          {toast}
        </div>
      )}

      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 py-8 grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Admin Sidebar */}
        <aside className="lg:col-span-3 xl:col-span-2 space-y-4">
          <div className="rounded-2xl bg-[#4A0E17] text-[#FDFBF9] p-5">
            <p className="text-[10px] uppercase tracking-[0.25em] text-[#D4AF8F]">
              Store Administrator
            </p>
            <h1 className="font-serif text-xl mt-1">Aura Control</h1>
            <p className="text-[11px] text-[#FDFBF9]/70 truncate mt-0.5">
              {user?.email}
            </p>
          </div>

          <nav className="rounded-2xl border border-[#E6D5CC] bg-white p-2 space-y-1 text-xs">
            {(
              [
                { id: "overview", label: "Overview" },
                { id: "products", label: `Products (${products.length})` },
                { id: "orders", label: `Orders (${displayOrders.length})` },
                {
                  id: "inventory",
                  label: `Inventory (${lowStockProducts.length} low)`,
                },
                { id: "customers", label: `Customers (${customers.length})` },
                { id: "coupons", label: `Coupons (${coupons.length})` },
                { id: "banners", label: "Hero Slideshow" },
                {
                  id: "inbox",
                  label: `Inbox (${inquiries.filter((i) => !i.resolved).length})`,
                },
                { id: "reports", label: "Reports & CSV" },
                { id: "settings", label: "Store Settings" },
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`w-full text-left px-3.5 py-2.5 rounded-xl font-semibold uppercase tracking-wider transition cursor-pointer ${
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
              className="w-full text-left px-3.5 py-2.5 rounded-xl font-semibold uppercase tracking-wider text-red-700 hover:bg-red-50 cursor-pointer"
            >
              Sign Out
            </button>
          </nav>
        </aside>

        {/* Main Admin Workspace */}
        <section className="lg:col-span-9 xl:col-span-10 space-y-6">
          {syncNotice && (
            <div className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-xs text-amber-900 flex items-center justify-between gap-3">
              <span>API Sync Warning: {syncNotice}</span>
              <button
                type="button"
                onClick={() => setSyncNotice(null)}
                className="underline font-semibold cursor-pointer"
              >
                Dismiss
              </button>
            </div>
          )}

          {/* OVERVIEW */}
          {tab === "overview" && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                {[
                  { label: "Total Sales (BDT)", value: formatBDT(totalSales) },
                  { label: "Today's Orders", value: String(todayOrders) },
                  { label: "Pending Orders", value: String(pendingOrders) },
                  {
                    label: "Registered Customers",
                    value: String(customers.length),
                  },
                ].map((kpi) => (
                  <div
                    key={kpi.label}
                    className="rounded-2xl border border-[#E6D5CC] bg-[#F8F1EC] p-5"
                  >
                    <p className="text-[10px] uppercase tracking-[0.2em] text-[#6E5659]">
                      {kpi.label}
                    </p>
                    <p className="font-serif text-3xl text-[#4A0E17] mt-1">
                      {kpi.value}
                    </p>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Dynamic Order Breakdown */}
                <div className="rounded-2xl border border-[#E6D5CC] bg-white p-6">
                  <h2 className="font-serif text-xl text-[#4A0E17] mb-4">
                    Live Order Status Breakdown
                  </h2>
                  {displayOrders.length === 0 ? (
                    <p className="text-xs text-[#6E5659]">
                      No orders placed yet. Orders from checkout will appear here
                      live.
                    </p>
                  ) : (
                    <div className="space-y-3 text-xs">
                      {BACKEND_ORDER_STATUSES.map((st) => {
                        const cnt = displayOrders.filter(
                          (o) => o.status === st
                        ).length;
                        const pct = Math.round(
                          (cnt / displayOrders.length) * 100
                        );
                        return (
                          <div key={st}>
                            <div className="flex justify-between mb-1">
                              <span className="font-medium">{st}</span>
                              <span>
                                {cnt} ({pct}%)
                              </span>
                            </div>
                            <div className="h-2 rounded-full bg-[#F8F1EC] overflow-hidden">
                              <div
                                className="h-full bg-[#4A0E17]"
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Low Stock Alerts */}
                <div className="rounded-2xl border border-[#E6D5CC] bg-white p-6">
                  <h2 className="font-serif text-xl text-[#4A0E17] mb-4">
                    Low-Stock Alerts (&lt; 10 units)
                  </h2>
                  {lowStockProducts.length === 0 ? (
                    <p className="text-xs text-[#6E5659]">
                      All catalog perfumes are comfortably stocked.
                    </p>
                  ) : (
                    <ul className="space-y-2 text-xs">
                      {lowStockProducts.map((p) => (
                        <li
                          key={p.id}
                          className="flex items-center justify-between rounded-lg bg-[#F8F1EC] px-3.5 py-2.5"
                        >
                          <span className="font-semibold">{p.name}</span>
                          <span className="text-red-700 font-bold">
                            {p.stock} left
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            </>
          )}

          {/* PRODUCTS CRUD */}
          {tab === "products" && (
            <div className="space-y-6">
              <form
                onSubmit={handleAddProduct}
                className="rounded-2xl border border-[#E6D5CC] bg-white p-6 space-y-4"
              >
                <h2 className="font-serif text-2xl text-[#4A0E17]">
                  Add New Perfume to Live Catalog
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
                  <input
                    required
                    value={pName}
                    onChange={(e) => setPName(e.target.value)}
                    placeholder="Perfume Name"
                    className="rounded-lg border border-[#E6D5CC] px-3 py-2"
                  />
                  <input
                    required
                    value={pBrand}
                    onChange={(e) => setPBrand(e.target.value)}
                    placeholder="Brand (e.g. Lattafa)"
                    className="rounded-lg border border-[#E6D5CC] px-3 py-2"
                  />
                  <select
                    value={pCategory}
                    onChange={(e) => setPCategory(e.target.value)}
                    className="rounded-lg border border-[#E6D5CC] px-3 py-2"
                  >
                    <option value="Men">Men</option>
                    <option value="Women">Women</option>
                    <option value="Halal / Non-Alcoholic">
                      Halal / Non-Alcoholic
                    </option>
                  </select>
                  <select
                    value={pAlcohol}
                    onChange={(e) =>
                      setPAlcohol(
                        e.target.value as "Alcohol-Based" | "Non-Alcoholic"
                      )
                    }
                    className="rounded-lg border border-[#E6D5CC] px-3 py-2"
                  >
                    <option value="Alcohol-Based">Alcohol-Based</option>
                    <option value="Non-Alcoholic">Halal / Non-Alcoholic</option>
                  </select>
                  <input
                    required
                    type="number"
                    min="1"
                    value={pPrice}
                    onChange={(e) => setPPrice(e.target.value)}
                    placeholder="Price (BDT)"
                    className="rounded-lg border border-[#E6D5CC] px-3 py-2"
                  />
                  <input
                    value={pSize}
                    onChange={(e) => setPSize(e.target.value)}
                    placeholder="Size (e.g. 100ml or 6ml)"
                    className="rounded-lg border border-[#E6D5CC] px-3 py-2"
                  />
                  <input
                    type="number"
                    min="0"
                    value={pStock}
                    onChange={(e) => setPStock(e.target.value)}
                    placeholder="Stock Qty"
                    className="rounded-lg border border-[#E6D5CC] px-3 py-2"
                  />
                  <select
                    value={pGender}
                    onChange={(e) =>
                      setPGender(e.target.value as "Men" | "Women" | "Unisex")
                    }
                    className="rounded-lg border border-[#E6D5CC] px-3 py-2"
                  >
                    <option value="Unisex">Unisex</option>
                    <option value="Men">Men</option>
                    <option value="Women">Women</option>
                  </select>
                </div>
                <input
                  value={pImage}
                  onChange={(e) => setPImage(e.target.value)}
                  placeholder="Product Image URL (https://...)"
                  className="w-full rounded-lg border border-[#E6D5CC] px-3 py-2 text-xs"
                />
                <textarea
                  rows={2}
                  value={pDesc}
                  onChange={(e) => setPDesc(e.target.value)}
                  placeholder="Fragrance description..."
                  className="w-full rounded-lg border border-[#E6D5CC] px-3 py-2 text-xs"
                />
                <button
                  type="submit"
                  className="rounded-full bg-[#4A0E17] text-[#FDFBF9] px-6 py-2.5 text-xs uppercase tracking-widest font-semibold cursor-pointer"
                >
                  + Publish Perfume
                </button>
              </form>

              <div className="rounded-2xl border border-[#E6D5CC] bg-white p-6 overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-[#E6D5CC] text-[#6E5659] uppercase">
                    <tr>
                      <th className="py-2.5 pr-4">Perfume</th>
                      <th className="py-2.5 pr-4">Category</th>
                      <th className="py-2.5 pr-4">Price</th>
                      <th className="py-2.5 pr-4">Stock</th>
                      <th className="py-2.5 pr-4">Status</th>
                      <th className="py-2.5">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E6D5CC]/60">
                    {products.map((p) => (
                      <tr key={p.id}>
                        <td className="py-3 pr-4 flex items-center gap-3">
                          <img
                            src={p.image}
                            alt={p.name}
                            className="h-10 w-10 rounded object-cover border border-[#E6D5CC]"
                          />
                          <div>
                            <p className="font-semibold">{p.name}</p>
                            <p className="text-[11px] text-[#6E5659]">
                              {p.brand}
                            </p>
                          </div>
                        </td>
                        <td className="py-3 pr-4">
                          {p.category} · {p.alcoholType}
                        </td>
                        <td className="py-3 pr-4 font-semibold text-[#4A0E17]">
                          {formatBDT(
                            p.sizes[0]?.discountPrice ?? p.sizes[0]?.price ?? 0
                          )}
                        </td>
                        <td className="py-3 pr-4">{p.stock}</td>
                        <td className="py-3 pr-4">
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                              p.active !== false
                                ? "bg-[#F8F1EC] text-[#4A0E17]"
                                : "bg-stone-200 text-stone-600"
                            }`}
                          >
                            {p.active !== false ? "Active" : "Hidden"}
                          </span>
                        </td>
                        <td className="py-3 space-x-2">
                          <button
                            type="button"
                            onClick={() => handleToggleProductActive(p.id)}
                            className="underline text-[#4A0E17] cursor-pointer"
                          >
                            {p.active !== false ? "Hide" : "Activate"}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteProduct(p.id)}
                            className="underline text-red-700 cursor-pointer"
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ORDERS */}
          {tab === "orders" && (
            <div className="rounded-2xl border border-[#E6D5CC] bg-white p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-serif text-2xl text-[#4A0E17]">
                  Order Management
                </h2>
                <div className="flex flex-wrap gap-2 text-xs">
                  <input
                    value={orderSearch}
                    onChange={(e) => setOrderSearch(e.target.value)}
                    placeholder="Search Order ID or Customer..."
                    className="rounded-lg border border-[#E6D5CC] px-3 py-1.5"
                  />
                  <select
                    value={orderFilter}
                    onChange={(e) => setOrderFilter(e.target.value)}
                    className="rounded-lg border border-[#E6D5CC] px-3 py-1.5"
                  >
                    {["All", ...ALL_LOCAL_ORDER_STATUSES].map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {filteredOrders.length === 0 ? (
                <p className="text-sm text-[#6E5659] py-8 text-center">
                  No orders found.
                </p>
              ) : (
                <div className="space-y-3">
                  {filteredOrders.map((o) => {
                    const statusOptions = isNumericId(o.id)
                      ? BACKEND_ORDER_STATUSES
                      : ALL_LOCAL_ORDER_STATUSES;
                    return (
                      <div
                        key={o.id}
                        className="rounded-xl border border-[#E6D5CC] bg-[#FDFBF9] p-4 flex flex-wrap items-center justify-between gap-4 text-xs"
                      >
                        <div>
                          <p className="font-bold text-sm text-[#4A0E17]">
                            {o.id}
                          </p>
                          <p>
                            {o.customerName} ({o.customerPhone}) · {o.area}
                          </p>
                          <p className="text-[#6E5659]">
                            {o.items.length > 0
                              ? `${o.items.length} item(s)`
                              : "Summary view"}{" "}
                            · {o.paymentMethod} ·{" "}
                            <strong className="text-[#2A181B]">
                              {formatBDT(o.total)}
                            </strong>
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <select
                            value={o.status}
                            onChange={(e) =>
                              handleOrderStatusChange(
                                o.id,
                                e.target.value as OrderRecord["status"]
                              )
                            }
                            className="rounded-lg border border-[#4A0E17] bg-white px-3 py-1.5 font-semibold text-[#4A0E17]"
                          >
                            {statusOptions.map((st) => (
                              <option key={st} value={st}>
                                {st}
                              </option>
                            ))}
                          </select>
                          <button
                            type="button"
                            onClick={() => handlePrintOrders([o])}
                            className="rounded-lg border border-[#E6D5CC] px-3 py-1.5 hover:bg-[#F8F1EC] cursor-pointer"
                          >
                            Print Slip
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* INVENTORY */}
          {tab === "inventory" && (
            <div className="rounded-2xl border border-[#E6D5CC] bg-white p-6 space-y-4">
              <h2 className="font-serif text-2xl text-[#4A0E17]">
                Inventory Stock Control
              </h2>
              <div className="divide-y divide-[#E6D5CC]/60 text-xs">
                {products.map((p) => (
                  <div
                    key={p.id}
                    className="py-3 flex flex-wrap items-center justify-between gap-3"
                  >
                    <div>
                      <p className="font-semibold text-sm">{p.name}</p>
                      <p className="text-[#6E5659]">SKU: {p.sku}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span
                        className={`font-bold ${
                          p.stock < 10 ? "text-red-700" : "text-[#4A0E17]"
                        }`}
                      >
                        {p.stock} in stock
                      </span>
                      <button
                        type="button"
                        onClick={() => handleAdjustStock(p.id, -1)}
                        className="rounded border border-[#E6D5CC] px-2.5 py-1 hover:bg-[#F8F1EC] cursor-pointer"
                      >
                        -1
                      </button>
                      <button
                        type="button"
                        onClick={() => handleAdjustStock(p.id, 5)}
                        className="rounded bg-[#4A0E17] text-[#FDFBF9] px-2.5 py-1 cursor-pointer"
                      >
                        +5 Restock
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* CUSTOMERS */}
          {tab === "customers" && (
            <div className="rounded-2xl border border-[#E6D5CC] bg-white p-6 space-y-4">
              <h2 className="font-serif text-2xl text-[#4A0E17]">
                Registered Customers
              </h2>
              {customers.length === 0 ? (
                <p className="text-sm text-[#6E5659]">
                  No registered customers found yet. Customers who sign up will
                  appear here automatically.
                </p>
              ) : (
                <div className="divide-y divide-[#E6D5CC]/60 text-xs">
                  {customers.map((c) => (
                    <div
                      key={String(c.id ?? c.email)}
                      className="py-3 flex items-center justify-between gap-4"
                    >
                      <div>
                        <p className="font-semibold text-sm">{c.full_name}</p>
                        <p className="text-[#6E5659]">
                          {c.email} · Role: {c.role ?? "customer"}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleToggleCustomerBlock(c)}
                        className={`rounded-full px-4 py-1.5 font-semibold cursor-pointer ${
                          c.blocked
                            ? "bg-red-100 text-red-700"
                            : "bg-[#F8F1EC] text-[#4A0E17]"
                        }`}
                      >
                        {c.blocked ? "Unblock" : "Block"}
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* COUPONS */}
          {tab === "coupons" && (
            <div className="rounded-2xl border border-[#E6D5CC] bg-white p-6 space-y-5">
              <h2 className="font-serif text-2xl text-[#4A0E17]">
                Coupons &amp; Discounts
              </h2>
              <form
                onSubmit={handleAddCoupon}
                className="flex flex-wrap gap-3 text-xs"
              >
                <input
                  required
                  value={cCode}
                  onChange={(e) => setCCode(e.target.value)}
                  placeholder="Code (e.g. EID25)"
                  className="rounded-lg border border-[#E6D5CC] px-3 py-2"
                />
                <input
                  type="number"
                  value={cPercent}
                  onChange={(e) => setCPercent(e.target.value)}
                  placeholder="Discount %"
                  className="w-28 rounded-lg border border-[#E6D5CC] px-3 py-2"
                />
                <input
                  type="number"
                  value={cMin}
                  onChange={(e) => setCMin(e.target.value)}
                  placeholder="Min Spend BDT"
                  className="w-36 rounded-lg border border-[#E6D5CC] px-3 py-2"
                />
                <button
                  type="submit"
                  className="rounded-full bg-[#4A0E17] text-[#FDFBF9] px-5 py-2 font-semibold uppercase tracking-wider cursor-pointer"
                >
                  Create Coupon
                </button>
              </form>
              <div className="space-y-2 text-xs">
                {coupons.map((c) => (
                  <div
                    key={c.code}
                    className="flex items-center justify-between rounded-xl border border-[#E6D5CC] p-3.5"
                  >
                    <div>
                      <p className="font-bold text-sm text-[#4A0E17]">
                        {c.code}
                      </p>
                      <p className="text-[#6E5659]">
                        {c.discountPercent}% OFF · Min order{" "}
                        {formatBDT(c.minOrder)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteCoupon(c.code)}
                      className="text-red-700 underline cursor-pointer"
                    >
                      Delete
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* HERO SLIDESHOW BANNERS */}
          {tab === "banners" && (
            <div className="rounded-2xl border border-[#E6D5CC] bg-white p-6 space-y-5">
              <h2 className="font-serif text-2xl text-[#4A0E17]">
                Homepage Slideshow Manager
              </h2>
              <form
                onSubmit={handleAddSlide}
                className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs"
              >
                <input
                  required
                  value={bTitle}
                  onChange={(e) => setBTitle(e.target.value)}
                  placeholder="Slide Headline"
                  className="rounded-lg border border-[#E6D5CC] px-3 py-2"
                />
                <input
                  value={bEyebrow}
                  onChange={(e) => setBEyebrow(e.target.value)}
                  placeholder="Eyebrow Tag (e.g. LATEST ARRIVAL)"
                  className="rounded-lg border border-[#E6D5CC] px-3 py-2"
                />
                <select
                  value={bProdId}
                  onChange={(e) => setBProdId(e.target.value)}
                  className="rounded-lg border border-[#E6D5CC] px-3 py-2"
                >
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>
                      Link to: {p.name}
                    </option>
                  ))}
                </select>
                <input
                  value={bImg}
                  onChange={(e) => setBImg(e.target.value)}
                  placeholder="Optional Custom Image URL"
                  className="rounded-lg border border-[#E6D5CC] px-3 py-2"
                />
                <input
                  value={bSub}
                  onChange={(e) => setBSub(e.target.value)}
                  placeholder="Short description..."
                  className="sm:col-span-2 rounded-lg border border-[#E6D5CC] px-3 py-2"
                />
                <button
                  type="submit"
                  className="w-fit rounded-full bg-[#4A0E17] text-[#FDFBF9] px-6 py-2 font-semibold uppercase tracking-wider cursor-pointer"
                >
                  Add Slide
                </button>
              </form>

              <div className="space-y-3">
                {slides.map((s) => (
                  <div
                    key={s.id}
                    className="flex items-center justify-between gap-4 rounded-xl border border-[#E6D5CC] p-3 text-xs"
                  >
                    <div className="flex items-center gap-3">
                      <img
                        src={s.image}
                        alt={s.title}
                        className="h-12 w-12 rounded object-cover border border-[#E6D5CC]"
                      />
                      <div>
                        <p className="font-bold text-sm">{s.title}</p>
                        <p className="text-[#6E5659]">{s.eyebrow}</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteSlide(s.id)}
                      className="text-red-700 underline cursor-pointer"
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* CONTACT INBOX */}
          {tab === "inbox" && (
            <div className="rounded-2xl border border-[#E6D5CC] bg-white p-6 space-y-4">
              <h2 className="font-serif text-2xl text-[#4A0E17]">
                Contact Us Inquiries Inbox
              </h2>
              {inquiries.length === 0 ? (
                <p className="text-sm text-[#6E5659]">
                  No contact messages yet. Submissions from /contact appear here
                  live.
                </p>
              ) : (
                <div className="space-y-3 text-xs">
                  {inquiries.map((inq) => (
                    <div
                      key={String(inq.id)}
                      className="rounded-xl border border-[#E6D5CC] bg-[#FDFBF9] p-4 space-y-1.5"
                    >
                      <div className="flex justify-between">
                        <p className="font-bold text-sm text-[#4A0E17]">
                          {inq.subject}
                        </p>
                        <span className="text-[#6E5659]">{inq.date}</span>
                      </div>
                      <p className="text-[#6E5659]">
                        From: {inq.name} ({inq.email}
                        {inq.phone ? ` · ${inq.phone}` : ""})
                      </p>
                      <p className="text-sm pt-1">{inq.message}</p>
                      <div className="pt-2 flex gap-3">
                        <button
                          type="button"
                          onClick={() => {
                            const next = inquiries.map((x) =>
                              x.id === inq.id
                                ? { ...x, resolved: !x.resolved }
                                : x
                            );
                            setInquiries(next);
                            localStorage.setItem(
                              "afw_admin_inquiries",
                              JSON.stringify(next)
                            );
                          }}
                          className="font-semibold text-[#4A0E17] underline cursor-pointer"
                        >
                          {inq.resolved ? "Resolved ✓" : "Mark Resolved"}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* REPORTS & CSV EXPORT */}
          {tab === "reports" && (
            <div className="rounded-2xl border border-[#E6D5CC] bg-white p-6 space-y-4">
              <h2 className="font-serif text-2xl text-[#4A0E17]">
                Sales Reports &amp; Export
              </h2>
              <p className="text-sm text-[#6E5659]">
                Total Recorded Revenue:{" "}
                <strong className="text-[#4A0E17]">
                  {formatBDT(totalSales)}
                </strong>{" "}
                across <strong>{displayOrders.length}</strong> orders.
              </p>
              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={handleExportCSV}
                  className="rounded-full bg-[#4A0E17] text-[#FDFBF9] px-6 py-2.5 text-xs uppercase tracking-widest font-semibold cursor-pointer"
                >
                  Download Orders CSV
                </button>
                <button
                  type="button"
                  onClick={() => handlePrintOrders(displayOrders)}
                  className="rounded-full border border-[#4A0E17] text-[#4A0E17] px-6 py-2.5 text-xs uppercase tracking-widest font-semibold cursor-pointer"
                >
                  Print / Save PDF Report
                </button>
              </div>
            </div>
          )}

          {/* STORE SETTINGS */}
          {tab === "settings" && (
            <form
              onSubmit={handleSaveSettings}
              className="rounded-2xl border border-[#E6D5CC] bg-white p-6 space-y-4 max-w-2xl text-sm"
            >
              <h2 className="font-serif text-2xl text-[#4A0E17]">
                Store Settings
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-[#6E5659] mb-1">
                    Store Phone
                  </label>
                  <input
                    value={settingsDraft.storePhone}
                    onChange={(e) =>
                      setSettingsDraft({
                        ...settingsDraft,
                        storePhone: e.target.value,
                      })
                    }
                    className="w-full rounded-lg border border-[#E6D5CC] px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#6E5659] mb-1">
                    Store Email
                  </label>
                  <input
                    value={settingsDraft.storeEmail}
                    onChange={(e) =>
                      setSettingsDraft({
                        ...settingsDraft,
                        storeEmail: e.target.value,
                      })
                    }
                    className="w-full rounded-lg border border-[#E6D5CC] px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#6E5659] mb-1">
                    Inside Dhaka Delivery (BDT)
                  </label>
                  <input
                    type="number"
                    value={settingsDraft.dhakaDelivery}
                    onChange={(e) =>
                      setSettingsDraft({
                        ...settingsDraft,
                        dhakaDelivery: Number(e.target.value),
                      })
                    }
                    className="w-full rounded-lg border border-[#E6D5CC] px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#6E5659] mb-1">
                    Outside Dhaka Delivery (BDT)
                  </label>
                  <input
                    type="number"
                    value={settingsDraft.outsideDhakaDelivery}
                    onChange={(e) =>
                      setSettingsDraft({
                        ...settingsDraft,
                        outsideDhakaDelivery: Number(e.target.value),
                      })
                    }
                    className="w-full rounded-lg border border-[#E6D5CC] px-3 py-2"
                  />
                </div>
              </div>
              <button
                type="submit"
                className="rounded-full bg-[#4A0E17] text-[#FDFBF9] px-6 py-2.5 text-xs uppercase tracking-widest font-semibold cursor-pointer"
              >
                Save Store Settings
              </button>
            </form>
          )}
        </section>
      </div>
    </main>
  );
}
