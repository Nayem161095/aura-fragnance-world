"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  Product,
  ProductReview,
  formatBDT,
  getAllProducts,
  getProductById,
} from "@/lib/products";
import { useStore } from "@/context/StoreContext";
import { useAuth } from "@/context/AuthContext";

export default function ProductDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { user } = useAuth();
  const { addToCart, toggleWishlist, isWishlisted, settings } = useStore();

  const productId = Array.isArray(params?.id) ? params.id[0] : (params?.id as string);

  const [product, setProduct] = useState<Product | undefined>(undefined);
  const [allProducts, setAllProducts] = useState<Product[]>([]);
  const [selectedSizeIndex, setSelectedSizeIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState<"description" | "reviews">("description");
  const [zoomed, setZoomed] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const [reviews, setReviews] = useState<ProductReview[]>([]);
  const [reviewerName, setReviewerName] = useState("");
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");

  const tabsRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!productId) return;
    const loaded = getAllProducts();
    setAllProducts(loaded);
    const found = getProductById(productId);
    setProduct(found);
    setSelectedSizeIndex(0);
    setQuantity(1);

    if (found) {
      try {
        const saved = localStorage.getItem(`afw_reviews_${found.id}`);
        if (saved) {
          setReviews(JSON.parse(saved).filter((r: ProductReview) => !r.hidden));
        } else {
          setReviews(found.reviews || []);
        }
      } catch {
        setReviews(found.reviews || []);
      }
    }
  }, [productId]);

  const selectedSize = useMemo(() => {
    if (!product || !product.sizes.length) return null;
    return product.sizes[selectedSizeIndex] ?? product.sizes[0];
  }, [product, selectedSizeIndex]);

  const relatedProducts = useMemo(() => {
    if (!product) return [];
    const primary = allProducts.filter(
      (p) =>
        p.id !== product.id &&
        (p.brand === product.brand ||
          p.category === product.category ||
          p.alcoholType === product.alcoholType)
    );
    const rest = allProducts.filter(
      (p) => p.id !== product.id && !primary.some((x) => x.id === p.id)
    );
    return [...primary, ...rest].slice(0, 4);
  }, [product, allProducts]);

  const avgRating = useMemo(() => {
    if (!reviews.length) return product?.rating ?? 0;
    return Number(
      (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1)
    );
  }, [reviews, product]);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2800);
  };

  if (!product || !selectedSize) {
    return (
      <main className="flex-1 bg-[#FDFBF9] flex items-center justify-center px-6 py-24">
        <div className="max-w-md w-full rounded-2xl border border-[#E6D5CC] bg-[#F8F1EC] p-8 text-center">
          <h1 className="font-serif text-2xl text-[#4A0E17] mb-2">
            Fragrance Not Found
          </h1>
          <p className="text-sm text-[#6E5659] mb-6">
            The perfume you requested could not be found.
          </p>
          <Link
            href="/"
            className="inline-block rounded-full bg-[#4A0E17] text-[#FDFBF9] px-6 py-2.5 text-xs uppercase tracking-widest"
          >
            Back to Storefront
          </Link>
        </div>
      </main>
    );
  }

  const activePrice = selectedSize.discountPrice ?? selectedSize.price;
  const hasDiscount =
    typeof selectedSize.discountPrice === "number" &&
    selectedSize.discountPrice < selectedSize.price;
  const sizeBadge =
    product.sizes.length > 1
      ? `${product.sizes[0].size.split(" ")[0].toUpperCase()} - ${product.sizes[
          product.sizes.length - 1
        ].size
          .split(" ")[0]
          .toUpperCase()}`
      : product.sizes[0].size.toUpperCase();
  const saved = isWishlisted(product.id);

  const handleAdd = (buyNow = false) => {
    addToCart(product, selectedSize.size, activePrice, quantity);
    if (buyNow) {
      router.push(user ? "/checkout" : "/login?next=/checkout");
    } else {
      showToast(`Added ${quantity} × ${product.name} (${selectedSize.size}) to bag.`);
    }
  };

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewerName.trim() || !reviewComment.trim()) return;
    const next: ProductReview = {
      id: `rev-${Date.now()}`,
      author: reviewerName.trim(),
      rating: reviewRating,
      date: new Date().toISOString().split("T")[0],
      comment: reviewComment.trim(),
      verified: Boolean(user),
    };
    const updated = [next, ...reviews];
    setReviews(updated);
    try {
      localStorage.setItem(`afw_reviews_${product.id}`, JSON.stringify(updated));
    } catch {}
    setReviewerName("");
    setReviewRating(5);
    setReviewComment("");
    showToast("Thank you! Your review has been published.");
  };

  return (
    <main className="flex-1 bg-[#FDFBF9] text-[#2A181B] pb-20">
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 rounded-xl bg-[#4A0E17] text-[#FDFBF9] border border-[#D4AF8F] px-5 py-3 text-xs font-medium shadow-2xl">
          {toast}
        </div>
      )}

      <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-6">
        {/* Breadcrumb */}
        <nav className="text-xs text-[#6E5659] mb-5 flex flex-wrap items-center gap-2">
          <Link href="/" className="hover:text-[#4A0E17]">
            Home
          </Link>
          <span>/</span>
          <Link
            href={`/?category=${encodeURIComponent(
              product.alcoholType === "Non-Alcoholic" ? "Halal" : product.gender
            )}#catalog`}
            className="hover:text-[#4A0E17]"
          >
            {product.category}
          </Link>
          <span>/</span>
          <Link
            href={`/?brand=${encodeURIComponent(product.brand)}#catalog`}
            className="hover:text-[#4A0E17]"
          >
            {product.brand}
          </Link>
          <span>/</span>
          <span className="text-[#4A0E17] font-medium">{product.name}</span>
        </nav>

        {/* TOP 2-COLUMN PRODUCT BOX (Matches Demo Layout in Burgundy & Blush Ivory) */}
        <section className="rounded-2xl border border-[#E6D5CC] bg-white shadow-sm overflow-hidden">
          <div className="grid grid-cols-1 md:grid-cols-12">
            {/* Left Image with Zoom Support (PD-01) */}
            <div className="md:col-span-5 border-b md:border-b-0 md:border-r border-[#E6D5CC] bg-[#FAF5F0] p-6 relative flex items-center justify-center min-h-[360px] overflow-hidden">
              <span className="absolute top-4 right-4 z-10 rounded-sm bg-[#4A0E17] text-[#FDFBF9] px-3 py-1 text-xs font-semibold tracking-wider">
                {sizeBadge}
              </span>
              {product.alcoholType === "Non-Alcoholic" && (
                <span className="absolute top-4 left-4 z-10 rounded-sm bg-[#F8F1EC] border border-[#C99A96] text-[#4A0E17] px-2.5 py-1 text-[10px] uppercase tracking-wider font-bold">
                  100% Halal · Alcohol-Free
                </span>
              )}
              <img
                src={product.image}
                alt={product.name}
                onClick={() => setZoomed((z) => !z)}
                title="Click to zoom"
                className={`max-h-[320px] w-auto object-contain transition duration-300 cursor-zoom-in ${
                  zoomed ? "scale-125 cursor-zoom-out" : "hover:scale-105"
                }`}
              />
            </div>

            {/* Right Product Details & Controls */}
            <div className="md:col-span-7 p-6 sm:p-8 flex flex-col justify-between">
              <div>
                <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-[#2A181B]">
                  {product.name}
                </h1>

                {/* Rating & Write a review */}
                <div className="mt-3 pb-4 border-b border-[#E6D5CC] flex flex-wrap items-center gap-3 text-sm">
                  <div className="text-[#B8866B] tracking-wider">
                    {"★".repeat(Math.round(avgRating))}
                    {"☆".repeat(5 - Math.round(avgRating))}
                  </div>
                  <span className="text-[#6E5659]">
                    {reviews.length} {reviews.length === 1 ? "review" : "reviews"}
                  </span>
                  <span className="text-[#E6D5CC]">|</span>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveTab("reviews");
                      tabsRef.current?.scrollIntoView({ behavior: "smooth" });
                    }}
                    className="text-[#4A0E17] hover:underline font-medium cursor-pointer"
                  >
                    Write a review
                  </button>
                </div>

                {/* Brand & Availability */}
                <div className="mt-4 space-y-1.5 text-sm text-[#6E5659]">
                  <p>
                    Brand:{" "}
                    <Link
                      href={`/?brand=${encodeURIComponent(product.brand)}#catalog`}
                      className="font-semibold text-[#2A181B] hover:text-[#4A0E17] hover:underline"
                    >
                      {product.brand}
                    </Link>
                  </p>
                  <p>
                    Availability:{" "}
                    <span className="font-semibold text-[#4A0E17]">
                      {selectedSize.stock > 5
                        ? `In Stock (${selectedSize.stock} available)`
                        : selectedSize.stock > 0
                          ? `Low Stock (${selectedSize.stock} left)`
                          : "Out of Stock"}
                    </span>
                  </p>
                  <p>
                    Category:{" "}
                    <span className="text-[#2A181B] font-medium">
                      {product.alcoholType} · {product.gender}
                    </span>
                  </p>
                </div>

                {/* Price */}
                <div className="mt-5 flex items-baseline gap-3">
                  <span className="text-base font-medium text-[#6E5659]">Price:</span>
                  <span className="text-3xl font-bold text-[#4A0E17]">
                    {formatBDT(activePrice)}.00
                  </span>
                  {hasDiscount && (
                    <span className="text-base line-through text-[#6E5659]/60">
                      {formatBDT(selectedSize.price)}.00
                    </span>
                  )}
                </div>

                {/* * Net Amount Dropdown */}
                <div className="mt-5 max-w-xs">
                  <label
                    htmlFor="net-amount"
                    className="block text-sm font-medium text-[#2A181B] mb-1.5"
                  >
                    <span className="text-[#4A0E17] mr-1">*</span>Net Amount:
                  </label>
                  <select
                    id="net-amount"
                    value={selectedSizeIndex}
                    onChange={(e) => setSelectedSizeIndex(Number(e.target.value))}
                    className="w-full rounded-lg border border-[#E6D5CC] bg-[#FDFBF9] px-3.5 py-2.5 text-sm text-[#2A181B] focus:outline-none focus:border-[#4A0E17]"
                  >
                    {product.sizes.map((s, idx) => (
                      <option key={s.size} value={idx}>
                        {s.size} — {formatBDT(s.discountPrice ?? s.price)}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Quantity + Buttons */}
                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-[#6E5659]">Quantity:</span>
                    <div className="inline-flex items-center rounded-lg border border-[#E6D5CC] bg-[#FDFBF9]">
                      <button
                        type="button"
                        onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                        className="px-3 py-2 text-sm font-bold hover:bg-[#F8F1EC] cursor-pointer"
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
                        className="w-12 text-center bg-transparent text-sm font-semibold focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setQuantity((q) => Math.min(selectedSize.stock || 99, q + 1))
                        }
                        className="px-3 py-2 text-sm font-bold hover:bg-[#F8F1EC] cursor-pointer"
                      >
                        +
                      </button>
                    </div>
                  </div>

                  <button
                    type="button"
                    disabled={selectedSize.stock <= 0}
                    onClick={() => handleAdd(false)}
                    className="rounded-sm bg-[#2A181B] text-[#FDFBF9] px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.18em] hover:bg-[#4A0E17] disabled:opacity-50 transition cursor-pointer"
                  >
                    Add to Cart
                  </button>

                  <button
                    type="button"
                    disabled={selectedSize.stock <= 0}
                    onClick={() => handleAdd(true)}
                    className="rounded-sm bg-[#4A0E17] text-[#FDFBF9] px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.18em] hover:bg-[#6B1D2B] disabled:opacity-50 transition cursor-pointer"
                  >
                    Order Now
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      toggleWishlist(product.id);
                      showToast(!saved ? "Saved to wishlist." : "Removed from wishlist.");
                    }}
                    aria-label="Toggle wishlist"
                    className={`rounded-sm border px-3.5 py-2 text-base transition cursor-pointer ${
                      saved
                        ? "border-[#4A0E17] bg-[#F8F1EC] text-[#4A0E17]"
                        : "border-[#E6D5CC] text-[#6E5659] hover:border-[#4A0E17]"
                    }`}
                  >
                    {saved ? "♥" : "♡"}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* DELIVERY INFO BOX (Matches Demo Screenshot) */}
        <section className="mt-6 rounded-2xl border border-[#E6D5CC] bg-[#F8F1EC] px-6 py-5 space-y-1.5 text-sm">
          <h2 className="font-serif text-lg font-semibold text-[#4A0E17]">
            Delivery info:
          </h2>
          <p className="font-semibold text-[#2A181B]">
            Estimated Time of Delivery: 2 - 5 Days
          </p>
          <p className="font-medium text-[#2A181B]">
            Home Delivery All over Bangladesh: {formatBDT(settings.dhakaDelivery)} (Inside
            Dhaka) / {formatBDT(settings.outsideDhakaDelivery)} (Outside Dhaka)
          </p>
          <p className="text-[#6E5659] text-xs">
            Minimum order amount is {formatBDT(settings.minOrderAmount)} · Delivery charge
            is fixed even for multiple quantities or products · Free shipping over{" "}
            {formatBDT(settings.freeShippingThreshold)}.
          </p>
        </section>

        {/* DESCRIPTION / REVIEWS TABS */}
        <section
          ref={tabsRef}
          className="mt-8 rounded-2xl border border-[#E6D5CC] bg-white overflow-hidden shadow-sm"
        >
          <div className="flex border-b border-[#E6D5CC] bg-[#F8F1EC]">
            <button
              type="button"
              onClick={() => setActiveTab("description")}
              className={`px-7 py-3.5 text-xs uppercase tracking-[0.16em] font-semibold transition cursor-pointer ${
                activeTab === "description"
                  ? "bg-[#4A0E17] text-[#FDFBF9]"
                  : "bg-[#2A181B] text-[#FDFBF9]/80 hover:bg-[#4A0E17]/80"
              }`}
            >
              Description
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("reviews")}
              className={`px-7 py-3.5 text-xs uppercase tracking-[0.16em] font-semibold transition cursor-pointer ${
                activeTab === "reviews"
                  ? "bg-[#4A0E17] text-[#FDFBF9]"
                  : "bg-[#2A181B] text-[#FDFBF9]/80 hover:bg-[#4A0E17]/80"
              }`}
            >
              Reviews ({reviews.length})
            </button>
          </div>

          <div className="p-6 sm:p-8">
            {activeTab === "description" ? (
              <div className="space-y-6">
                <p className="text-sm leading-7 text-[#2A181B]">
                  <strong>{product.name}</strong> by <strong>{product.brand}</strong>.{" "}
                  {product.description}
                </p>

                {/* Fragrance Pyramid */}
                <div className="rounded-xl border border-[#E6D5CC] bg-[#FDFBF9] p-5">
                  <h3 className="font-serif text-base font-semibold text-[#4A0E17] mb-3">
                    Fragrance Notes Pyramid
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
                    <div>
                      <p className="text-[10px] uppercase tracking-[0.2em] text-[#6E5659] font-semibold">
                        Top Notes
                      </p>
                      <p className="mt-1">{product.notes.top.join(", ")}</p>
                    </div>
                    <div>
                      <p className="text-[10px] uppercase tracking-[0.2em] text-[#6E5659] font-semibold">
                        Heart / Middle Notes
                      </p>
                      <p className="mt-1">{product.notes.middle.join(", ")}</p>
                    </div>
                    <div>
                      <p className="text-[10px] uppercase tracking-[0.2em] text-[#6E5659] font-semibold">
                        Base Notes
                      </p>
                      <p className="mt-1">{product.notes.base.join(", ")}</p>
                    </div>
                  </div>
                </div>

                {/* Specification (Matches Demo ">" arrows) */}
                <div>
                  <h3 className="font-serif text-xl font-semibold text-[#4A0E17] mb-3">
                    Specification
                  </h3>
                  <ul className="space-y-2 text-sm text-[#2A181B]">
                    <li>
                      <span className="text-[#4A0E17] font-bold mr-2">›</span>
                      <strong>Type:</strong> {product.concentration}
                    </li>
                    <li>
                      <span className="text-[#4A0E17] font-bold mr-2">›</span>
                      <strong>Capacity:</strong>{" "}
                      {product.sizes.map((s) => s.size).join(" / ")}
                    </li>
                    <li>
                      <span className="text-[#4A0E17] font-bold mr-2">›</span>
                      <strong>
                        {product.alcoholType === "Non-Alcoholic"
                          ? "100% Alcohol Free (Halal Attar)"
                          : "Alcohol-Based Fine Fragrance"}
                      </strong>
                    </li>
                    <li>
                      <span className="text-[#4A0E17] font-bold mr-2">›</span>
                      <strong>Longevity &amp; Projection:</strong> {product.longevity} ·{" "}
                      {product.projection}
                    </li>
                    <li>
                      <span className="text-[#4A0E17] font-bold mr-2">›</span>
                      <strong>{product.origin}</strong>
                    </li>
                    <li>
                      <span className="text-[#4A0E17] font-bold mr-2">›</span>
                      <strong>SKU:</strong> {product.sku}
                    </li>
                  </ul>
                </div>

                <p className="text-sm text-[#6E5659] pt-2">
                  See more Collection of{" "}
                  <Link
                    href={`/?brand=${encodeURIComponent(product.brand)}#catalog`}
                    className="text-[#4A0E17] font-semibold hover:underline"
                  >
                    {product.brand}
                  </Link>
                  .
                </p>
              </div>
            ) : (
              <div className="space-y-6">
                {reviews.length === 0 ? (
                  <p className="text-sm text-[#6E5659]">
                    No reviews yet. Be the first to review this fragrance!
                  </p>
                ) : (
                  <div className="space-y-4">
                    {reviews.map((rev) => (
                      <div
                        key={rev.id}
                        className="rounded-xl border border-[#E6D5CC] bg-[#FDFBF9] p-4"
                      >
                        <div className="flex items-center justify-between text-xs">
                          <div className="flex items-center gap-2">
                            <span className="font-semibold text-sm text-[#2A181B]">
                              {rev.author}
                            </span>
                            {rev.verified && (
                              <span className="rounded bg-[#F8F1EC] border border-[#C99A96] px-2 py-0.5 text-[10px] font-semibold text-[#4A0E17]">
                                Verified Buyer
                              </span>
                            )}
                          </div>
                          <span className="text-[#6E5659]">{rev.date}</span>
                        </div>
                        <p className="text-[#B8866B] text-sm mt-1">
                          {"★".repeat(rev.rating)}
                          {"☆".repeat(5 - rev.rating)}
                        </p>
                        <p className="text-sm mt-1.5">{rev.comment}</p>
                      </div>
                    ))}
                  </div>
                )}

                <form
                  onSubmit={handleReviewSubmit}
                  className="rounded-xl border border-[#E6D5CC] bg-[#F8F1EC]/60 p-5 space-y-4"
                >
                  <h3 className="font-serif text-lg font-semibold text-[#4A0E17]">
                    Write a Review
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <input
                      type="text"
                      required
                      value={reviewerName}
                      onChange={(e) => setReviewerName(e.target.value)}
                      placeholder="Your full name"
                      className="rounded-lg border border-[#E6D5CC] bg-white px-3.5 py-2 text-sm focus:outline-none focus:border-[#4A0E17]"
                    />
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs text-[#6E5659] mr-2">Rating:</span>
                      {[1, 2, 3, 4, 5].map((st) => (
                        <button
                          key={st}
                          type="button"
                          onClick={() => setReviewRating(st)}
                          className={`text-2xl cursor-pointer ${
                            st <= reviewRating ? "text-[#B8866B]" : "text-[#E6D5CC]"
                          }`}
                        >
                          ★
                        </button>
                      ))}
                    </div>
                  </div>
                  <textarea
                    rows={3}
                    required
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                    placeholder="Share your experience with this fragrance..."
                    className="w-full rounded-lg border border-[#E6D5CC] bg-white px-3.5 py-2 text-sm focus:outline-none focus:border-[#4A0E17]"
                  />
                  <button
                    type="submit"
                    className="rounded-sm bg-[#4A0E17] text-[#FDFBF9] px-6 py-2.5 text-xs uppercase tracking-widest font-semibold hover:bg-[#6B1D2B] cursor-pointer"
                  >
                    Submit Review
                  </button>
                </form>
              </div>
            )}
          </div>
        </section>

        {/* RELATED PRODUCTS (Matches Demo) */}
        <section className="mt-10">
          <div className="inline-block bg-[#2A181B] text-[#FDFBF9] px-5 py-2 text-xs uppercase tracking-[0.18em] font-semibold mb-5">
            Related Products
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {relatedProducts.map((rel) => {
              const minP = Math.min(
                ...rel.sizes.map((s) => s.discountPrice ?? s.price)
              );
              return (
                <Link
                  key={rel.id}
                  href={`/products/${rel.id}`}
                  className="group rounded-xl bg-white border border-[#E6D5CC] hover:border-[#4A0E17] overflow-hidden transition flex flex-col"
                >
                  <div className="aspect-square bg-[#FAF5F0] p-4 flex items-center justify-center">
                    <img
                      src={rel.image}
                      alt={rel.name}
                      className="max-h-full max-w-full object-contain group-hover:scale-105 transition duration-500"
                    />
                  </div>
                  <div className="p-4 text-center">
                    <p className="text-[10px] uppercase tracking-widest text-[#6E5659]">
                      {rel.brand}
                    </p>
                    <p className="font-serif text-sm font-semibold text-[#2A181B] group-hover:text-[#4A0E17] mt-1 line-clamp-1">
                      {rel.name}
                    </p>
                    <p className="text-sm font-bold text-[#4A0E17] mt-1">
                      From {formatBDT(minP)}
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      </div>
    </main>
  );
}
