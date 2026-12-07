"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  ReactNode,
} from "react";
import { Product } from "@/lib/products";

export interface CartItem {
  product: Product;
  size: "30ml" | "50ml" | "100ml";
  unitPrice: number;
  quantity: number;
}

interface ToastMessage {
  id: number;
  text: string;
}

interface StoreContextType {
  cart: CartItem[];
  wishlist: string[];
  cartCount: number;
  subtotal: number;
  addToCart: (
    product: Product,
    size?: "30ml" | "50ml" | "100ml",
    quantity?: number
  ) => void;
  updateQuantity: (productId: string, size: string, delta: number) => void;
  removeFromCart: (productId: string, size: string) => void;
  clearCart: () => void;
  toggleWishlist: (productId: string, productName?: string) => void;
  isInWishlist: (productId: string) => boolean;
  showToast: (text: string) => void;
}

const StoreContext = createContext<StoreContextType | undefined>(undefined);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [hydrated, setHydrated] = useState(false);

  // Load saved cart & wishlist on client mount
  useEffect(() => {
    try {
      const savedCart = localStorage.getItem("aura_cart");
      const savedWish = localStorage.getItem("aura_wishlist");
      if (savedCart) setCart(JSON.parse(savedCart));
      if (savedWish) setWishlist(JSON.parse(savedWish));
    } catch {
      // Ignore malformed local storage
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    localStorage.setItem("aura_cart", JSON.stringify(cart));
  }, [cart, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    localStorage.setItem("aura_wishlist", JSON.stringify(wishlist));
  }, [wishlist, hydrated]);

  const showToast = useCallback((text: string) => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, text }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 2800);
  }, []);

  const addToCart = useCallback(
    (
      product: Product,
      size: "30ml" | "50ml" | "100ml" = "100ml",
      quantity = 1
    ) => {
      const matchedSize =
        product.sizes.find((s) => s.label === size) || product.sizes[0];
      const unitPrice = matchedSize.discountPrice ?? matchedSize.price;

      setCart((prev) => {
        const existing = prev.find(
          (item) =>
            item.product.id === product.id && item.size === matchedSize.label
        );
        if (existing) {
          return prev.map((item) =>
            item.product.id === product.id && item.size === matchedSize.label
              ? { ...item, quantity: item.quantity + quantity }
              : item
          );
        }
        return [
          ...prev,
          { product, size: matchedSize.label, unitPrice, quantity },
        ];
      });

      showToast(`Added ${product.name} (${matchedSize.label}) to cart`);
    },
    [showToast]
  );

  const updateQuantity = useCallback(
    (productId: string, size: string, delta: number) => {
      setCart((prev) =>
        prev
          .map((item) =>
            item.product.id === productId && item.size === size
              ? { ...item, quantity: item.quantity + delta }
              : item
          )
          .filter((item) => item.quantity > 0)
      );
    },
    []
  );

  const removeFromCart = useCallback(
    (productId: string, size: string) => {
      setCart((prev) =>
        prev.filter(
          (item) => !(item.product.id === productId && item.size === size)
        )
      );
      showToast("Removed item from cart");
    },
    [showToast]
  );

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const toggleWishlist = useCallback(
    (productId: string, productName?: string) => {
      setWishlist((prev) => {
        const exists = prev.includes(productId);
        showToast(
          exists
            ? `Removed ${productName || "item"} from wishlist`
            : `Saved ${productName || "item"} to wishlist`
        );
        return exists
          ? prev.filter((id) => id !== productId)
          : [...prev, productId];
      });
    },
    [showToast]
  );

  const isInWishlist = useCallback(
    (productId: string) => wishlist.includes(productId),
    [wishlist]
  );

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = cart.reduce(
    (sum, item) => sum + item.unitPrice * item.quantity,
    0
  );

  return (
    <StoreContext.Provider
      value={{
        cart,
        wishlist,
        cartCount,
        subtotal,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        toggleWishlist,
        isInWishlist,
        showToast,
      }}
    >
      {children}

      {/* Luxury Toast Notification Stack */}
      <div
        aria-live="polite"
        className="fixed bottom-5 right-5 z-50 flex flex-col gap-2 pointer-events-none"
      >
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className="animate-slide-in-right bg-dark text-cream border border-gold/50 px-5 py-3 rounded-lg shadow-xl text-xs tracking-wide font-medium"
          >
            {toast.text}
          </div>
        ))}
      </div>
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error("useStore must be used inside StoreProvider");
  }
  return ctx;
}