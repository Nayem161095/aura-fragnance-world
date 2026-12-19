"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode,
} from "react";
import { Product } from "@/lib/products";

export interface CartItem {
  key: string;
  productId: string;
  name: string;
  brand: string;
  image: string;
  size: string;
  price: number;
  quantity: number;
  maxStock: number;
  selected: boolean;
}

export interface Coupon {
  code: string;
  discountPercent: number;
  minOrder: number;
  active: boolean;
  expiry: string;
}

export interface StoreSettings {
  storeName: string;
  storeEmail: string;
  storePhone: string;
  storeAddress: string;
  dhakaDelivery: number;
  outsideDhakaDelivery: number;
  freeShippingThreshold: number;
  minOrderAmount: number;
  codEnabled: boolean;
  sslcommerzEnabled: boolean;
}

export interface OrderRecord {
  id: string;
  createdAt: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  address: string;
  area: "Inside Dhaka" | "Outside Dhaka";
  paymentMethod: "COD" | "bKash" | "Nagad" | "Rocket" | "SSLCOMMERZ Card";
  status:
    | "Pending"
    | "Confirmed"
    | "Packed"
    | "Shipped"
    | "Delivered"
    | "Cancelled"
    | "Returned";
  items: CartItem[];
  subtotal: number;
  discount: number;
  deliveryCharge: number;
  total: number;
  couponCode?: string;
  cancelReason?: string;
  returnRequested?: boolean;
}

export interface SavedAddress {
  id: string;
  label: string;
  fullName: string;
  phone: string;
  division: string;
  area: "Inside Dhaka" | "Outside Dhaka";
  fullAddress: string;
  isDefault: boolean;
}

const DEFAULT_COUPONS: Coupon[] = [
  {
    code: "AURA20",
    discountPercent: 20,
    minOrder: 1000,
    active: true,
    expiry: "2026-12-31",
  },
  {
    code: "WELCOME10",
    discountPercent: 10,
    minOrder: 500,
    active: true,
    expiry: "2026-12-31",
  },
];

export const DEFAULT_SETTINGS: StoreSettings = {
  storeName: "Aura Fragrance World",
  storeEmail: "hmrahatali501@gmail.com",
  storePhone: "+880 1744-497035",
  storeAddress: "Dhanmondi-32, Dhaka, Bangladesh",
  dhakaDelivery: 70,
  outsideDhakaDelivery: 100,
  freeShippingThreshold: 5000,
  minOrderAmount: 300,
  codEnabled: true,
  sslcommerzEnabled: true,
};

interface StoreContextType {
  cart: CartItem[];
  orderLater: CartItem[];
  wishlist: string[];
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  openCart: () => void;
  addToCart: (
    product: Product,
    sizeLabel?: string,
    unitPrice?: number,
    qty?: number
  ) => void;
  updateQuantity: (key: string, qty: number) => void;
  removeFromCart: (key: string) => void;
  toggleSelectItem: (key: string) => void;
  toggleSelectAll: (selected: boolean) => void;
  cancelSelectedItems: () => void;
  moveSelectedToOrderLater: () => void;
  moveItemToOrderLater: (key: string) => void;
  moveToActiveCart: (key: string) => void;
  removeFromOrderLater: (key: string) => void;
  clearSelectedAfterOrder: () => void;
  toggleWishlist: (productId: string) => void;
  isWishlisted: (productId: string) => boolean;
  appliedCoupon: Coupon | null;
  applyCouponCode: (code: string, subtotal: number) => { ok: boolean; message: string };
  removeCoupon: () => void;
  coupons: Coupon[];
  saveCoupons: (list: Coupon[]) => void;
  settings: StoreSettings;
  saveSettings: (next: StoreSettings) => void;
  orders: OrderRecord[];
  placeOrder: (order: Omit<OrderRecord, "id" | "createdAt" | "status">) => OrderRecord;
  updateOrderStatus: (
    orderId: string,
    status: OrderRecord["status"],
    extra?: Partial<OrderRecord>
  ) => void;
  addresses: SavedAddress[];
  saveAddresses: (list: SavedAddress[]) => void;
  cartCount: number;
}

const StoreContext = createContext<StoreContextType | undefined>(undefined);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [orderLater, setOrderLater] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [coupons, setCoupons] = useState<Coupon[]>(DEFAULT_COUPONS);
  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(null);
  const [settings, setSettings] = useState<StoreSettings>(DEFAULT_SETTINGS);
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [addresses, setAddresses] = useState<SavedAddress[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const savedCart = localStorage.getItem("afw_cart_v2");
      const savedLater = localStorage.getItem("afw_order_later_v2");
      const savedWish = localStorage.getItem("afw_wishlist_v2");
      const savedCoupons = localStorage.getItem("afw_coupons_v2");
      const savedSettings = localStorage.getItem("afw_settings_v3");
      const savedOrders = localStorage.getItem("afw_orders_v2");
      const savedAddr = localStorage.getItem("afw_addresses_v2");

      if (savedCart) setCart(JSON.parse(savedCart));
      if (savedLater) setOrderLater(JSON.parse(savedLater));
      if (savedWish) setWishlist(JSON.parse(savedWish));
      if (savedCoupons) setCoupons(JSON.parse(savedCoupons));
      if (savedSettings)
        setSettings({ ...DEFAULT_SETTINGS, ...JSON.parse(savedSettings) });
      if (savedOrders) setOrders(JSON.parse(savedOrders));
      if (savedAddr) setAddresses(JSON.parse(savedAddr));
    } catch {}
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem("afw_cart_v2", JSON.stringify(cart));
      localStorage.setItem("afw_order_later_v2", JSON.stringify(orderLater));
      localStorage.setItem("afw_wishlist_v2", JSON.stringify(wishlist));
    } catch {}
  }, [cart, orderLater, wishlist, hydrated]);

  const addToCart = (
    product: Product,
    sizeLabel?: string,
    unitPrice?: number,
    qty = 1
  ) => {
    const matchedSize =
      product.sizes.find((s) => s.size === sizeLabel) || product.sizes[0];
    const finalSize = sizeLabel || matchedSize?.size || "Standard";
    const finalPrice =
      unitPrice ?? matchedSize?.discountPrice ?? matchedSize?.price ?? 0;
    const maxStock = matchedSize?.stock ?? product.stock ?? 50;
    const key = `${product.id}__${finalSize}`;

    setCart((prev) => {
      const existing = prev.find((i) => i.key === key);
      if (existing) {
        return prev.map((i) =>
          i.key === key
            ? { ...i, quantity: Math.min(maxStock, i.quantity + qty), selected: true }
            : i
        );
      }
      return [
        ...prev,
        {
          key,
          productId: product.id,
          name: product.name,
          brand: product.brand,
          image: product.image,
          size: finalSize,
          price: finalPrice,
          quantity: Math.min(maxStock, qty),
          maxStock,
          selected: true,
        },
      ];
    });
  };

  const updateQuantity = (key: string, qty: number) => {
    if (qty <= 0) {
      setCart((prev) => prev.filter((i) => i.key !== key));
      return;
    }
    setCart((prev) =>
      prev.map((i) =>
        i.key === key ? { ...i, quantity: Math.min(i.maxStock || 99, qty) } : i
      )
    );
  };

  const removeFromCart = (key: string) => {
    setCart((prev) => prev.filter((i) => i.key !== key));
  };

  const toggleSelectItem = (key: string) => {
    setCart((prev) =>
      prev.map((i) => (i.key === key ? { ...i, selected: !i.selected } : i))
    );
  };

  const toggleSelectAll = (selected: boolean) => {
    setCart((prev) => prev.map((i) => ({ ...i, selected })));
  };

  const cancelSelectedItems = () => {
    setCart((prev) => prev.filter((i) => !i.selected));
  };

  const moveSelectedToOrderLater = () => {
    const toMove = cart.filter((i) => i.selected);
    if (!toMove.length) return;
    setOrderLater((prev) => {
      const existingKeys = new Set(prev.map((p) => p.key));
      const fresh = toMove.filter((m) => !existingKeys.has(m.key));
      return [...fresh, ...prev];
    });
    setCart((prev) => prev.filter((i) => !i.selected));
  };

  const moveItemToOrderLater = (key: string) => {
    const item = cart.find((i) => i.key === key);
    if (!item) return;
    setOrderLater((prev) =>
      prev.some((p) => p.key === key) ? prev : [item, ...prev]
    );
    setCart((prev) => prev.filter((i) => i.key !== key));
  };

  const moveToActiveCart = (key: string) => {
    const item = orderLater.find((i) => i.key === key);
    if (!item) return;
    setCart((prev) => {
      if (prev.some((p) => p.key === key)) {
        return prev.map((p) =>
          p.key === key
            ? { ...p, quantity: p.quantity + item.quantity, selected: true }
            : p
        );
      }
      return [{ ...item, selected: true }, ...prev];
    });
    setOrderLater((prev) => prev.filter((i) => i.key !== key));
  };

  const removeFromOrderLater = (key: string) => {
    setOrderLater((prev) => prev.filter((i) => i.key !== key));
  };

  const clearSelectedAfterOrder = () => {
    setCart((prev) => prev.filter((i) => !i.selected));
    setAppliedCoupon(null);
  };

  const toggleWishlist = (productId: string) => {
    setWishlist((prev) =>
      prev.includes(productId)
        ? prev.filter((id) => id !== productId)
        : [productId, ...prev]
    );
  };

  const isWishlisted = (productId: string) => wishlist.includes(productId);

  const applyCouponCode = (code: string, subtotal: number) => {
    const clean = code.trim().toUpperCase();
    const found = coupons.find((c) => c.code.toUpperCase() === clean && c.active);
    if (!found) return { ok: false, message: "Invalid or inactive coupon code." };
    if (subtotal < found.minOrder) {
      return {
        ok: false,
        message: `Minimum order ৳${found.minOrder.toLocaleString("en-BD")} required for ${found.code}.`,
      };
    }
    setAppliedCoupon(found);
    return {
      ok: true,
      message: `Coupon ${found.code} applied (${found.discountPercent}% OFF).`,
    };
  };

  const removeCoupon = () => setAppliedCoupon(null);

  const saveCoupons = (list: Coupon[]) => {
    setCoupons(list);
    try {
      localStorage.setItem("afw_coupons_v2", JSON.stringify(list));
    } catch {}
  };

  const saveSettings = (next: StoreSettings) => {
    setSettings(next);
    try {
      localStorage.setItem("afw_settings_v3", JSON.stringify(next));
    } catch {}
  };

  const placeOrder = (
    payload: Omit<OrderRecord, "id" | "createdAt" | "status">
  ): OrderRecord => {
    const newOrder: OrderRecord = {
      ...payload,
      id: `AFW-${Math.floor(100000 + Math.random() * 900000)}`,
      createdAt: new Date().toISOString(),
      status: "Pending",
    };
    const nextOrders = [newOrder, ...orders];
    setOrders(nextOrders);
    try {
      localStorage.setItem("afw_orders_v2", JSON.stringify(nextOrders));
    } catch {}
    clearSelectedAfterOrder();
    return newOrder;
  };

  const updateOrderStatus = (
    orderId: string,
    status: OrderRecord["status"],
    extra?: Partial<OrderRecord>
  ) => {
    const nextOrders = orders.map((o) =>
      o.id === orderId ? { ...o, status, ...extra } : o
    );
    setOrders(nextOrders);
    try {
      localStorage.setItem("afw_orders_v2", JSON.stringify(nextOrders));
    } catch {}
  };

  const saveAddresses = (list: SavedAddress[]) => {
    setAddresses(list);
    try {
      localStorage.setItem("afw_addresses_v2", JSON.stringify(list));
    } catch {}
  };

  const cartCount = cart.reduce((sum, i) => sum + i.quantity, 0);

  return (
    <StoreContext.Provider
      value={{
        cart,
        orderLater,
        wishlist,
        cartOpen,
        setCartOpen,
        openCart: () => setCartOpen(true),
        addToCart,
        updateQuantity,
        removeFromCart,
        toggleSelectItem,
        toggleSelectAll,
        cancelSelectedItems,
        moveSelectedToOrderLater,
        moveItemToOrderLater,
        moveToActiveCart,
        removeFromOrderLater,
        clearSelectedAfterOrder,
        toggleWishlist,
        isWishlisted,
        appliedCoupon,
        applyCouponCode,
        removeCoupon,
        coupons,
        saveCoupons,
        settings,
        saveSettings,
        orders,
        placeOrder,
        updateOrderStatus,
        addresses,
        saveAddresses,
        cartCount,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error("useStore must be used inside a StoreProvider");
  }
  return ctx;
}