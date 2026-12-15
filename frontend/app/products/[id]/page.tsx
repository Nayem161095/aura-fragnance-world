'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import {
  Product,
  ProductReview,
  formatBDT,
  getAllProducts,
  getProductById,
} from '@/lib/products';
import { useStore } from '@/context/StoreContext';

function BottleVisual({
  product,
  compact = false,
}: {
  product: Product;
  compact?: boolean;
}) {
  if (product.image) {
    return (
      <img
        src={product.image}
        alt={product.name}
        className={
          compact
            ? 'h-16 w-16 rounded-lg object-cover border border-[#D9A870]/40'
            : 'max-h-[340px] w-auto object-contain rounded-xl'
        }
      />
    );
  }

  const isAttar = product.alcoholType === 'Non-Alcoholic';

  if (compact) {
    return (
      <div className="h-16 w-16 shrink-0 rounded-lg bg-[#3E2A1F] border border-[#D9A870]/40 flex flex-col items-center justify-center p-1 text-center">
        <span className="text-[8px] uppercase tracking-widest text-[#D9A870] truncate w-full">
          {product.brand}
        </span>
        <span className="text-[10px] font-serif text-[#FFF6E8] leading-tight mt-0.5">
          {isAttar ? 'Attar' : 'EDP'}
        </span>
      </div>
    );
  }

  return (
    <div className="relative flex flex-col items-center justify-center py-6 px-4 w-full">
      <svg
        viewBox="0 0 240 280"
        className="w-56 h-64 drop-shadow-md"
        aria-label={product.name}
      >
        <defs>
          <linearGradient id="bottleBody" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#6B4426" />
            <stop offset="55%" stopColor="#3E2A1F" />
            <stop offset="100%" stopColor="#261710" />
          </linearGradient>
          <linearGradient id="goldCap" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#A0673A" />
            <stop offset="50%" stopColor="#F4D9B6" />
            <stop offset="100%" stopColor="#D9A870" />
          </linearGradient>
        </defs>

        {isAttar ? (
          <>
            {/* Attar Roll-on Cap */}
            <rect x="92" y="28" width="56" height="44" rx="8" fill="url(#goldCap)" />
            <rect x="98" y="72" width="44" height="10" rx="2" fill="#3E2A1F" />
            {/* Attar Flacon */}
            <rect
              x="76"
              y="82"
              width="88"
              height="168"
              rx="16"
              fill="url(#bottleBody)"
              stroke="#D9A870"
              strokeWidth="2.5"
            />
            {/* Label */}
            <rect
              x="86"
              y="112"
              width="68"
              height="96"
              rx="6"
              fill="#FFF6E8"
              stroke="#D9A870"
              strokeWidth="1.5"
            />
          </>
        ) : (
          <>
            {/* Spray Cap */}
            <rect x="96" y="24" width="48" height="42" rx="6" fill="url(#goldCap)" />
            <rect x="106" y="66" width="28" height="16" rx="2" fill="#A0673A" />
            {/* EDP Glass Bottle */}
            <rect
              x="54"
              y="82"
              width="132"
              height="168"
              rx="18"
              fill="url(#bottleBody)"
              stroke="#D9A870"
              strokeWidth="2.5"
            />
            {/* Label */}
            <rect
              x="70"
              y="114"
              width="100"
              height="96"
              rx="6"
              fill="#FFF6E8"
              stroke="#D9A870"
              strokeWidth="1.5"
            />
          </>
        )}

        <text
          x="120"
          y="142"
          textAnchor="middle"
          fill="#A0673A"
          fontSize="9"
          fontWeight="700"
          letterSpacing="1.8"
        >
          {product.brand.toUpperCase()}
        </text>
        <text
          x="120"
          y="165"
          textAnchor="middle"
          fill="#3E2A1F"
          fontSize="11"
          fontFamily="Georgia, serif"
          fontWeight="700"
        >
          {product.name.split(' ').slice(0, 2).join(' ')}
        </text>
        <text
          x="120"
          y="184"
          textAnchor="middle"
          fill="#6B4426"
          fontSize="8.5"
        >
          {isAttar ? '100% Alcohol Free' : 'Eau de Parfum'}
        </text>
        <line
          x1="92"
          y1="194"
          x2="148"
          y2="194"
          stroke="#D9A870"
          strokeWidth="1"
        />
      </svg>
      <p className="text-[11px] uppercase tracking-[0.2em] text-[#6B4426] mt-2">
        100% Authentic · Sealed Packaging
      </p>
    </div>
  );
}

export default function ProductDetailPage() {
  const params = useParams();
  const router = useRouter();
  const store = useStore() as any;

  const productId = Array.isArray(params?.id) ? params.id[0] : (params?.id as string);

  const [product, setProduct] = useState<Product | undefined>(() =>
    productId ? getProductById(productId) : undefined
  );
  const [allProducts, setAllProducts] = useState<Product[]>(() => getAllProducts());

  const [selectedSizeIndex, setSelectedSizeIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState<'description' | 'reviews'>('description');
  const [wishlisted, setWishlisted] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  // Reviews state (persisted in localStorage per product)
  const [reviews, setReviews] = useState<ProductReview[]>([]);
  const [reviewerName, setReviewerName] = useState('');
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');

  const tabsRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!productId) return;
    const loadedAll = getAllProducts();
    setAllProducts(loadedAll);
    const found = loadedAll.find((p) => p.id === productId);
    setProduct(found);
    setSelectedSizeIndex(0);
    setQuantity(1);

    if (found) {
      try {
        const savedReviews = window.localStorage.getItem(`afw_reviews_${found.id}`);
        if (savedReviews) {
          setReviews(JSON.parse(savedReviews));
        } else {
          setReviews(found.reviews || []);
        }
      } catch {
        setReviews(found.reviews || []);
      }

      if (typeof store?.isWishlisted === 'function') {
        setWishlisted(Boolean(store.isWishlisted(found.id)));
      } else if (Array.isArray(store?.wishlist)) {
        setWishlisted(store.wishlist.includes(found.id));
      }
    }
  }, [productId]);

  const selectedSize = useMemo(() => {
    if (!product || !product.sizes.length) return null;
    return product.sizes[selectedSizeIndex] ?? product.sizes[0];
  }, [product, selectedSizeIndex]);

  const relatedProducts = useMemo(() => {
    if (!product) return [];
    const sameBrandOrCat = allProducts.filter(
      (p) =>
        p.id !== product.id &&
        (p.brand === product.brand ||
          p.category === product.category ||
          p.alcoholType === product.alcoholType)
    );
    const fallback = allProducts.filter(
      (p) => p.id !== product.id && !sameBrandOrCat.some((s) => s.id === p.id)
    );
    return [...sameBrandOrCat, ...fallback].slice(0, 4);
  }, [product, allProducts]);

  const averageRating = useMemo(() => {
    if (!reviews.length) return product?.rating ?? 0;
    const total = reviews.reduce((sum, r) => sum + r.rating, 0);
    return Number((total / reviews.length).toFixed(1));
  }, [reviews, product]);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2800);
  };

  const handleAddToCart = (redirectToOrder = false) => {
    if (!product || !selectedSize) return;
    const unitPrice = selectedSize.discountPrice ?? selectedSize.price;

    try {
      if (typeof store?.addToCart === 'function') {
        for (let i = 0; i < quantity; i++) {
          if (store.addToCart.length >= 2) {
            store.addToCart(product, selectedSize.size, unitPrice);
          } else {
            store.addToCart({
              id: `${product.id}-${selectedSize.size}`,
              productId: product.id,
              name: product.name,
              brand: product.brand,
              size: selectedSize.size,
              price: unitPrice,
              quantity: 1,
            });
          }
        }
      }
    } catch {
      // Fallback cart persistence if StoreContext signature differs
      try {
        const key = 'afw_cart_backup';
        const existing = JSON.parse(window.localStorage.getItem(key) || '[]');
        existing.push({
          productId: product.id,
          name: product.name,
          size: selectedSize.size,
          price: unitPrice,
          quantity,
        });
        window.localStorage.setItem(key, JSON.stringify(existing));
      } catch {}
    }

    if (redirectToOrder) {
      if (typeof store?.setCartOpen === 'function') {
        store.setCartOpen(true);
      } else if (typeof store?.openCart === 'function') {
        store.openCart();
      } else {
        router.push('/dashboard');
      }
      showToast(`Added ${quantity} × ${product.name} (${selectedSize.size}) to your order.`);
    } else {
      showToast(`Added ${quantity} × ${product.name} (${selectedSize.size}) to cart.`);
    }
  };

  const handleToggleWishlist = () => {
    if (!product) return;
    setWishlisted((prev) => !prev);
    if (typeof store?.toggleWishlist === 'function') {
      try {
        store.toggleWishlist(product.id);
      } catch {}
    }
    showToast(!wishlisted ? 'Saved to your wishlist.' : 'Removed from wishlist.');
  };

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!product || !reviewerName.trim() || !reviewComment.trim()) return;

    const newReview: ProductReview = {
      id: `rev-${Date.now()}`,
      author: reviewerName.trim(),
      rating: reviewRating,
      date: new Date().toISOString().split('T')[0],
      comment: reviewComment.trim(),
      verified: true,
    };

    const updated = [newReview, ...reviews];
    setReviews(updated);
    try {
      window.localStorage.setItem(`afw_reviews_${product.id}`, JSON.stringify(updated));
    } catch {}

    setReviewerName('');
    setReviewRating(5);
    setReviewComment('');
    showToast('Thank you! Your review has been published.');
  };

  if (!product || !selectedSize) {
    return (
      <main className="min-h-screen bg-[#FFF6E8] text-[#3E2A1F] flex flex-col items-center justify-center px-6 py-24">
        <div className="max-w-md w-full rounded-2xl border border-[#D9A870]/60 bg-[#F4D9B6]/35 p-8 text-center">
          <h1 className="font-serif text-2xl font-semibold mb-2">Perfume Not Found</h1>
          <p className="text-sm text-[#6B4426] mb-6">
            The fragrance you are looking for may have been removed or moved.
          </p>
          <Link
            href="/"
            className="inline-block rounded-full bg-[#3E2A1F] text-[#FFF6E8] px-6 py-2.5 text-xs uppercase tracking-widest hover:bg-[#6B4426] transition"
          >
            Back to Storefront
          </Link>
        </div>
      </main>
    );
  }

  const activePrice = selectedSize.discountPrice ?? selectedSize.price;
  const hasDiscount =
    typeof selectedSize.discountPrice === 'number' &&
    selectedSize.discountPrice < selectedSize.price;
  const sizeRangeBadge =
    product.sizes.length > 1
      ? `${product.sizes[0].size.split(' ')[0].toUpperCase()} - ${product.sizes[
          product.sizes.length - 1
        ].size
          .split(' ')[0]
          .toUpperCase()}`
      : product.sizes[0].size.toUpperCase();

  return (
    <main className="min-h-screen bg-[#FFF6E8] text-[#3E2A1F] pb-20">
      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 rounded-xl bg-[#3E2A1F] text-[#FFF6E8] border border-[#D9A870] px-5 py-3 text-sm shadow-xl">
          {toast}
        </div>
      )}

      <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-6">
        {/* Breadcrumb */}
        <nav className="text-xs text-[#6B4426] mb-5 flex flex-wrap items-center gap-2">
          <Link href="/" className="hover:text-[#3E2A1F] underline-offset-2 hover:underline">
            Home
          </Link>
          <span>/</span>
          <span>{product.category}</span>
          <span>/</span>
          <Link
            href={`/?brand=${encodeURIComponent(product.brand)}`}
            className="hover:text-[#3E2A1F] underline-offset-2 hover:underline"
          >
            {product.brand}
          </Link>
          <span>/</span>
          <span className="text-[#3E2A1F] font-medium">{product.name}</span>
        </nav>

        {/* TOP 2-COLUMN PRODUCT SHOWCASE (Matches Demo Layout) */}
        <section className="rounded-2xl border border-[#D9A870]/60 bg-white/80 shadow-sm overflow-hidden">
          <div className="grid grid-cols-1 md:grid-cols-12">
            {/* Left Image Frame */}
            <div className="md:col-span-5 border-b md:border-b-0 md:border-r border-[#D9A870]/40 bg-[#FFF6E8]/70 p-6 relative flex items-center justify-center min-h-[340px]">
              <span className="absolute top-4 right-4 rounded-md bg-[#3E2A1F] text-[#FFF6E8] px-3 py-1 text-xs font-semibold tracking-wider">
                {sizeRangeBadge}
              </span>
              {product.badge && (
                <span className="absolute top-4 left-4 rounded-md bg-[#D9A870] text-[#3E2A1F] px-3 py-1 text-xs font-semibold">
                  {product.badge}
                </span>
              )}
              <BottleVisual product={product} />
            </div>

            {/* Right Product Details & Purchase Controls */}
            <div className="md:col-span-7 p-6 sm:p-8 flex flex-col justify-between">
              <div>
                <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-[#3E2A1F] leading-snug">
                  {product.name}
                </h1>

                {/* Rating & Write a review */}
                <div className="mt-3 pb-4 border-b border-[#D9A870]/35 flex flex-wrap items-center gap-3 text-sm">
                  <div className="flex items-center gap-0.5 text-[#A0673A]" aria-label="Rating">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <span key={star} className="text-base">
                        {star <= Math.round(averageRating) ? '★' : '☆'}
                      </span>
                    ))}
                  </div>
                  <span className="text-[#6B4426]">
                    {reviews.length} {reviews.length === 1 ? 'review' : 'reviews'}
                  </span>
                  <span className="text-[#D9A870]">|</span>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveTab('reviews');
                      tabsRef.current?.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className="text-[#A0673A] hover:text-[#3E2A1F] underline underline-offset-2 font-medium"
                  >
                    Write a review
                  </button>
                </div>

                {/* Brand & Availability */}
                <div className="mt-4 space-y-1.5 text-sm text-[#6B4426]">
                  <p>
                    Brand:{' '}
                    <Link
                      href={`/?brand=${encodeURIComponent(product.brand)}`}
                      className="font-semibold text-[#3E2A1F] hover:text-[#A0673A] underline-offset-2 hover:underline"
                    >
                      {product.brand}
                    </Link>
                  </p>
                  <p>
                    Availability:{' '}
                    <span className="font-semibold text-[#3E2A1F]">
                      {selectedSize.stock > 0
                        ? `In Stock (${selectedSize.stock} available)`
                        : 'Out of Stock'}
                    </span>
                  </p>
                  <p>
                    Type:{' '}
                    <span className="font-medium text-[#3E2A1F]">
                      {product.alcoholType} · {product.gender}
                    </span>
                  </p>
                </div>

                {/* Dynamic Price */}
                <div className="mt-5 flex items-baseline gap-3">
                  <span className="text-base font-medium text-[#6B4426]">Price:</span>
                  <span className="text-3xl font-bold text-[#A0673A]">
                    {formatBDT(activePrice)}.00
                  </span>
                  {hasDiscount && (
                    <span className="text-base line-through text-[#6B4426]/65">
                      {formatBDT(selectedSize.price)}.00
                    </span>
                  )}
                </div>

                {/* Net Amount Dropdown (Just like Demo) */}
                <div className="mt-5 max-w-xs">
                  <label
                    htmlFor="net-amount-select"
                    className="block text-sm font-medium text-[#3E2A1F] mb-1.5"
                  >
                    <span className="text-[#A0673A] mr-1">*</span>Net Amount:
                  </label>
                  <select
                    id="net-amount-select"
                    value={selectedSizeIndex}
                    onChange={(e) => setSelectedSizeIndex(Number(e.target.value))}
                    className="w-full rounded-lg border border-[#D9A870] bg-[#FFF6E8] px-3.5 py-2.5 text-sm text-[#3E2A1F] focus:outline-none focus:ring-2 focus:ring-[#A0673A]"
                  >
                    {product.sizes.map((s, idx) => (
                      <option key={s.size} value={idx}>
                        {s.size} — {formatBDT(s.discountPrice ?? s.price)}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Quantity & Action Buttons */}
                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-[#6B4426]">Quantity:</span>
                    <div className="inline-flex items-center rounded-lg border border-[#D9A870] bg-[#FFF6E8]">
                      <button
                        type="button"
                        onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                        className="px-3 py-2 text-sm font-bold text-[#3E2A1F] hover:bg-[#F4D9B6]/60 rounded-l-lg"
                        aria-label="Decrease quantity"
                      >
                        −
                      </button>
                      <input
                        type="number"
                        min={1}
                        max={selectedSize.stock || 99}
                        value={quantity}
                        onChange={(e) =>
                          setQuantity(Math.max(1, Number(e.target.value) || 1))
                        }
                        className="w-12 text-center bg-transparent text-sm font-semibold text-[#3E2A1F] focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setQuantity((q) => Math.min(selectedSize.stock || 99, q + 1))
                        }
                        className="px-3 py-2 text-sm font-bold text-[#3E2A1F] hover:bg-[#F4D9B6]/60 rounded-r-lg"
                        aria-label="Increase quantity"
                      >
                        +
                      </button>
                    </div>
                  </div>

                  <button
                    type="button"
                    disabled={selectedSize.stock <= 0}
                    onClick={() => handleAddToCart(false)}
                    className="rounded-lg bg-[#3E2A1F] text-[#FFF6E8] px-6 py-2.5 text-xs font-semibold uppercase tracking-widest hover:bg-[#6B4426] disabled:opacity-50 transition"
                  >
                    ADD TO CART
                  </button>

                  <button
                    type="button"
                    disabled={selectedSize.stock <= 0}
                    onClick={() => handleAddToCart(true)}
                    className="rounded-lg bg-[#A0673A] text-[#FFF6E8] px-6 py-2.5 text-xs font-semibold uppercase tracking-widest hover:bg-[#6B4426] disabled:opacity-50 transition"
                  >
                    ORDER NOW
                  </button>

                  <button
                    type="button"
                    onClick={handleToggleWishlist}
                    aria-label="Save to wishlist"
                    className={`rounded-lg border px-3.5 py-2.5 text-base transition ${
                      wishlisted
                        ? 'border-[#A0673A] bg-[#F4D9B6] text-[#A0673A]'
                        : 'border-[#D9A870] bg-[#FFF6E8] text-[#6B4426] hover:bg-[#F4D9B6]/50'
                    }`}
                  >
                    {wishlisted ? '♥' : '♡'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* DELIVERY INFO BAR (Matches Demo) */}
        <section className="mt-6 rounded-2xl border border-[#D9A870]/50 bg-[#F4D9B6]/35 px-6 py-5">
          <h2 className="text-base font-bold text-[#3E2A1F] mb-1.5">Delivery info:</h2>
          <p className="text-sm font-semibold text-[#3E2A1F]">
            Estimated Time of Delivery: 2 - 5 Days
          </p>
          <p className="text-xs text-[#6B4426] mt-1">
            Inside Dhaka: 24–48 Hours (৳70) · Outside Dhaka: 2–5 Days (৳130) · Cash on
            Delivery (COD) &amp; SSLCOMMERZ Online Payment Available.
          </p>
        </section>

        {/* BOTTOM 2-COLUMN SECTION: DESCRIPTION/REVIEWS TABS + RELATED PRODUCTS SIDEBAR */}
        <section ref={tabsRef} className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left 8 Columns: Description & Reviews Tabs */}
          <div className="lg:col-span-8 rounded-2xl border border-[#D9A870]/60 bg-white/85 overflow-hidden shadow-sm">
            {/* Tab Buttons */}
            <div className="flex border-b border-[#D9A870]/50 bg-[#F4D9B6]/30">
              <button
                type="button"
                onClick={() => setActiveTab('description')}
                className={`px-6 py-3.5 text-sm font-semibold transition ${
                  activeTab === 'description'
                    ? 'bg-[#A0673A] text-[#FFF6E8]'
                    : 'bg-[#3E2A1F] text-[#FFF6E8]/85 hover:bg-[#6B4426]'
                }`}
              >
                Description
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('reviews')}
                className={`px-6 py-3.5 text-sm font-semibold transition ${
                  activeTab === 'reviews'
                    ? 'bg-[#A0673A] text-[#FFF6E8]'
                    : 'bg-[#3E2A1F] text-[#FFF6E8]/85 hover:bg-[#6B4426]'
                }`}
              >
                Reviews ({reviews.length})
              </button>
            </div>

            <div className="p-6 sm:p-8">
              {activeTab === 'description' ? (
                <div className="space-y-6">
                  <div>
                    <p className="text-sm leading-7 text-[#3E2A1F]">
                      <strong className="font-semibold">{product.name}</strong> by{' '}
                      <strong className="font-semibold">{product.brand}</strong>.{' '}
                      {product.description}
                    </p>
                    <p className="text-sm leading-7 text-[#6B4426] mt-3">
                      <strong className="text-[#3E2A1F]">How to use:</strong>{' '}
                      {product.usageTips}
                    </p>
                  </div>

                  {/* Fragrance Notes Pyramid */}
                  <div className="rounded-xl border border-[#D9A870]/50 bg-[#FFF6E8] p-5">
                    <h3 className="font-serif text-base font-semibold text-[#3E2A1F] mb-3">
                      Fragrance Notes
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
                      <div>
                        <p className="text-[11px] uppercase tracking-widest text-[#A0673A] font-semibold">
                          Top Notes
                        </p>
                        <p className="mt-1 text-[#3E2A1F]">{product.notes.top.join(', ')}</p>
                      </div>
                      <div>
                        <p className="text-[11px] uppercase tracking-widest text-[#A0673A] font-semibold">
                          Middle Notes
                        </p>
                        <p className="mt-1 text-[#3E2A1F]">
                          {product.notes.middle.join(', ')}
                        </p>
                      </div>
                      <div>
                        <p className="text-[11px] uppercase tracking-widest text-[#A0673A] font-semibold">
                          Base Notes
                        </p>
                        <p className="mt-1 text-[#3E2A1F]">{product.notes.base.join(', ')}</p>
                      </div>
                    </div>
                  </div>

                  {/* Specification List (Matches Demo ">" format) */}
                  <div>
                    <h3 className="font-serif text-xl font-semibold text-[#A0673A] mb-3">
                      Specification
                    </h3>
                    <ul className="space-y-2 text-sm text-[#3E2A1F]">
                      <li className="flex items-start gap-2">
                        <span className="text-[#A0673A] font-bold">›</span>
                        <span>
                          <strong>Type:</strong> {product.concentration}
                        </span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-[#A0673A] font-bold">›</span>
                        <span>
                          <strong>Capacity:</strong>{' '}
                          {product.sizes.map((s) => s.size).join(' / ')}
                        </span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-[#A0673A] font-bold">›</span>
                        <span>
                          <strong>
                            {product.alcoholType === 'Non-Alcoholic'
                              ? '100% Alcohol Free (Halal Attar)'
                              : 'Alcohol-Based Fine Fragrance'}
                          </strong>
                        </span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-[#A0673A] font-bold">›</span>
                        <span>
                          <strong>Longevity &amp; Projection:</strong> {product.longevity} ·{' '}
                          {product.projection}
                        </span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-[#A0673A] font-bold">›</span>
                        <span>
                          <strong>Best Season:</strong> {product.season}
                        </span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-[#A0673A] font-bold">›</span>
                        <span>
                          <strong>{product.origin}</strong>
                        </span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-[#A0673A] font-bold">›</span>
                        <span>
                          <strong>SKU:</strong> {product.sku}
                        </span>
                      </li>
                    </ul>
                  </div>

                  <p className="pt-2 text-sm text-[#6B4426]">
                    See more Collection of{' '}
                    <Link
                      href={`/?brand=${encodeURIComponent(product.brand)}`}
                      className="text-[#A0673A] font-semibold hover:underline"
                    >
                      {product.brand}
                    </Link>
                    .
                  </p>
                </div>
              ) : (
                <div className="space-y-6">
                  {/* Existing Reviews */}
                  {reviews.length === 0 ? (
                    <p className="text-sm text-[#6B4426]">
                      No reviews yet for this perfume. Be the first to write one below!
                    </p>
                  ) : (
                    <div className="space-y-4">
                      {reviews.map((rev) => (
                        <div
                          key={rev.id}
                          className="rounded-xl border border-[#D9A870]/45 bg-[#FFF6E8] p-4"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <span className="font-semibold text-sm text-[#3E2A1F]">
                                {rev.author}
                              </span>
                              {rev.verified && (
                                <span className="rounded bg-[#F4D9B6] px-2 py-0.5 text-[10px] font-semibold text-[#6B4426]">
                                  Verified Buyer
                                </span>
                              )}
                            </div>
                            <span className="text-xs text-[#6B4426]">{rev.date}</span>
                          </div>
                          <div className="text-[#A0673A] text-sm mt-1">
                            {'★'.repeat(rev.rating)}
                            {'☆'.repeat(5 - rev.rating)}
                          </div>
                          <p className="text-sm text-[#3E2A1F] mt-2 leading-relaxed">
                            {rev.comment}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Write a Review Form */}
                  <form
                    onSubmit={handleReviewSubmit}
                    className="rounded-xl border border-[#D9A870]/60 bg-[#F4D9B6]/25 p-5 space-y-4"
                  >
                    <h3 className="font-serif text-lg font-semibold text-[#3E2A1F]">
                      Write a Review
                    </h3>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold uppercase tracking-wider text-[#6B4426] mb-1">
                          Your Name
                        </label>
                        <input
                          type="text"
                          required
                          value={reviewerName}
                          onChange={(e) => setReviewerName(e.target.value)}
                          placeholder="Enter your name"
                          className="w-full rounded-lg border border-[#D9A870] bg-[#FFF6E8] px-3.5 py-2 text-sm text-[#3E2A1F] focus:outline-none focus:ring-2 focus:ring-[#A0673A]"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold uppercase tracking-wider text-[#6B4426] mb-1">
                          Rating
                        </label>
                        <div className="flex items-center gap-1.5 py-1.5">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <button
                              key={star}
                              type="button"
                              onClick={() => setReviewRating(star)}
                              className={`text-2xl leading-none transition ${
                                star <= reviewRating ? 'text-[#A0673A]' : 'text-[#D9A870]/60'
                              }`}
                            >
                              ★
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-[#6B4426] mb-1">
                        Your Review
                      </label>
                      <textarea
                        rows={3}
                        required
                        value={reviewComment}
                        onChange={(e) => setReviewComment(e.target.value)}
                        placeholder="Share your thoughts on longevity, projection, and scent..."
                        className="w-full rounded-lg border border-[#D9A870] bg-[#FFF6E8] px-3.5 py-2 text-sm text-[#3E2A1F] focus:outline-none focus:ring-2 focus:ring-[#A0673A]"
                      />
                    </div>

                    <button
                      type="submit"
                      className="rounded-lg bg-[#3E2A1F] text-[#FFF6E8] px-5 py-2.5 text-xs font-semibold uppercase tracking-widest hover:bg-[#6B4426] transition"
                    >
                      Submit Review
                    </button>
                  </form>
                </div>
              )}
            </div>
          </div>

          {/* Right 4 Columns: Related Products Sidebar (Matches Demo) */}
          <aside className="lg:col-span-4 rounded-2xl border border-[#D9A870]/60 bg-white/85 p-5 shadow-sm">
            <h2 className="font-serif text-lg font-semibold text-[#3E2A1F] pb-3 border-b border-[#D9A870]/40 mb-4">
              Related Fragrances
            </h2>
            <div className="divide-y divide-[#D9A870]/30">
              {relatedProducts.map((rel) => {
                const minPrice = Math.min(
                  ...rel.sizes.map((s) => s.discountPrice ?? s.price)
                );
                return (
                  <Link
                    key={rel.id}
                    href={`/products/${rel.id}`}
                    className="flex items-center gap-3.5 py-3.5 first:pt-0 last:pb-0 group"
                  >
                    <BottleVisual product={rel} compact />
                    <div className="min-w-0 flex-1">
                      <p className="text-[11px] uppercase tracking-wider text-[#A0673A] font-medium">
                        {rel.brand}
                      </p>
                      <p className="text-sm font-semibold text-[#3E2A1F] group-hover:text-[#A0673A] transition truncate">
                        {rel.name}
                      </p>
                      <p className="text-sm font-bold text-[#6B4426] mt-0.5">
                        {formatBDT(minPrice)}
                      </p>
                    </div>
                  </Link>
                );
              })}
            </div>
          </aside>
        </section>
      </div>
    </main>
  );
}