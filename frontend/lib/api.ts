const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000"
).replace(/\/+$/, "");

// Integration/testing-এ ভুল করে অফলাইন ডেমো ডেটায় যেন ফলব্যাক না হয়,
// তাই এটি ডিফল্টভাবে false রাখা হয়েছে। দরকার হলে .env.local-এ
// NEXT_PUBLIC_OFFLINE_FALLBACK=true সেট করুন।
const OFFLINE_FALLBACK_ENABLED =
  process.env.NEXT_PUBLIC_OFFLINE_FALLBACK === "true";

// ================= STORAGE KEYS =================
const TOKEN_KEY = "afw_access_token";
const LOCAL_USER_KEY = "afw_local_session_user";
const LOCAL_USERS_DB = "afw_local_users_db";
const ADMIN_AUTH_FLAG = "afw_admin_authenticated";

/**
 * @deprecated হার্ডকোডেড অ্যাডমিন পাসওয়ার্ড সরানো হয়েছে।
 * ব্যাকএন্ডের .env ফাইলে ADMIN_EMAIL ও ADMIN_PASSWORD সেট করুন।
 * পুরোনো .tsx ফাইলের import যাতে না ভাঙে সেজন্য export রাখা হলো।
 */
export const ADMIN_DEMO_EMAIL = process.env.NEXT_PUBLIC_DEMO_ADMIN_EMAIL || "";
/** @deprecated কখনোই ফ্রন্টএন্ড কোডে অ্যাডমিন পাসওয়ার্ড রাখবেন না। */
export const ADMIN_DEMO_PASS = "";

// ================= TYPES =================
export interface User {
  id: number | string;
  full_name: string;
  email: string;
  phone?: string | null;
  address?: string | null;
  role: "customer" | "admin";
  blocked?: boolean;
  created_at?: string;
}

export interface CategoryItem {
  id: number;
  name: string;
}

export interface BrandItem {
  id: number;
  name: string;
}

export type PerfumeGender = "Men" | "Women" | "Unisex";

export interface BackendPerfume {
  id: number;
  name: string;
  brand: string | null;
  category: string | null;
  gender: PerfumeGender | string;
  price: number;
  size_ml: number;
  description?: string | null;
  image_url?: string | null;
  stock: number;
}

export interface ProductQueryParams {
  category?: string;
  brand?: string;
  gender?: string;
  skip?: number;
  limit?: number;
}

export interface PaginationParams {
  skip?: number;
  limit?: number;
}

export interface PerfumeCreatePayload {
  name: string;
  brand_name: string;
  category_name: string;
  gender: PerfumeGender;
  price: number;
  size_ml?: number;
  description?: string | null;
  image_url?: string | null;
  stock: number;
}

export interface PerfumeUpdatePayload {
  name?: string;
  price?: number;
  stock?: number;
  description?: string | null;
  image_url?: string | null;
}

export interface CartItemResponse {
  cart_item_id: number;
  perfume_id: number;
  name: string;
  price: number;
  quantity: number;
  subtotal: number;
  image_url?: string | null;
}

export interface CartResponse {
  items: CartItemResponse[];
  total_price: number;
}

export interface CouponValidateResponse {
  code: string;
  discount: number;
  final_total: number;
}

export type OrderStatus =
  | "Pending"
  | "Confirmed"
  | "Shipped"
  | "Delivered"
  | "Cancelled";

export interface CheckoutPayload {
  shipping_address: string;
  coupon_code?: string | null;
}

export interface CheckoutResponse {
  message: string;
  order_id: number;
  subtotal: number;
  discount: number;
  coupon_code: string | null;
  total_amount: number;
}

export interface OrderSummary {
  order_id: number;
  total_amount: number;
  discount_amount: number;
  coupon_code: string | null;
  status: OrderStatus | string;
  shipping_address: string;
  created_at: string;
}

export interface OrderItemDetail {
  order_item_id: number;
  perfume_id: number;
  name: string | null;
  image_url?: string | null;
  quantity: number;
  price_at_purchase: number;
  line_total: number;
}

export interface OrderDetail extends OrderSummary {
  items: OrderItemDetail[];
}

export interface AdminOrderSummary extends OrderSummary {
  customer_name: string | null;
}

export interface AdminOrderDetail extends OrderDetail {
  customer: {
    id: number | null;
    full_name: string | null;
    email: string | null;
    phone: string | null;
  };
}

export interface ContactPayload {
  name: string;
  email: string;
  subject?: string;
  message: string;
}

export interface ContactInquiry {
  id: number;
  name: string;
  email: string;
  subject?: string | null;
  message: string;
  created_at: string;
}

export interface StoreSettingsResponse {
  store_phone?: string | null;
  store_email?: string | null;
  dhaka_delivery?: number | string | null;
  outside_dhaka_delivery?: number | string | null;
  [key: string]: unknown;
}

export interface MessageResponse {
  message: string;
}

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

// ================= INTERNAL HELPERS =================
function isBrowser(): boolean {
  return typeof window !== "undefined";
}

function getLocalUsers(): Array<User & { password: string }> {
  if (!isBrowser()) return [];
  try {
    return JSON.parse(window.localStorage.getItem(LOCAL_USERS_DB) || "[]");
  } catch {
    return [];
  }
}

function saveLocalUsers(users: Array<User & { password: string }>): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.setItem(LOCAL_USERS_DB, JSON.stringify(users));
  } catch {
    // storage quota বা disabled হলে নীরবে স্কিপ
  }
}

function clearSessionStorage(): void {
  if (!isBrowser()) return;
  window.localStorage.removeItem(TOKEN_KEY);
  window.localStorage.removeItem(LOCAL_USER_KEY);
  window.localStorage.removeItem(ADMIN_AUTH_FLAG);
}

export function getToken(): string | null {
  if (!isBrowser()) return null;
  return window.localStorage.getItem(TOKEN_KEY);
}

function getAuthHeaders(includeJsonContentType = true): Record<string, string> {
  const token = getToken();
  return {
    ...(includeJsonContentType ? { "Content-Type": "application/json" } : {}),
    ...(token && !token.startsWith("local-")
      ? { Authorization: `Bearer ${token}` }
      : {}),
  };
}

function buildQuery(params?: object): string {
  if (!params) return "";
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== "") {
      search.append(key, String(value));
    }
  }
  const qs = search.toString();
  return qs ? `?${qs}` : "";
}

function isNetworkFailure(err: unknown): boolean {
  return !(err instanceof ApiError) && err instanceof TypeError;
}

async function parseApiError(res: Response, fallback: string): Promise<string> {
  const raw = await res.text().catch(() => "");
  if (!raw) return `${fallback} (HTTP ${res.status})`;

  try {
    const data = JSON.parse(raw) as {
      detail?: string | Array<{ loc?: Array<string | number>; msg?: string }>;
      error?: string;
    };

    if (typeof data.detail === "string" && data.detail.trim()) {
      return data.detail;
    }

    // FastAPI / Pydantic v2 validation errors (422)
    if (Array.isArray(data.detail) && data.detail.length > 0) {
      const formatted = data.detail
        .map((item) => {
          const field = item.loc
            ? item.loc.filter((part) => part !== "body").join(".")
            : "";
          return field && item.msg ? `${field}: ${item.msg}` : item.msg;
        })
        .filter(Boolean)
        .join("; ");
      if (formatted) return formatted;
    }

    // slowapi rate limit error (429)
    if (typeof data.error === "string" && data.error.trim()) {
      return data.error;
    }
  } catch {
    // JSON না হলে নিচের plain text ব্যবহার হবে
  }

  return raw.length < 300 ? raw : `${fallback} (HTTP ${res.status})`;
}

async function apiRequest<T>(
  path: string,
  options: RequestInit & { fallbackError?: string } = {}
): Promise<T> {
  const { fallbackError = "Request failed", headers, body, ...rest } = options;
  const hasJsonBody = typeof body === "string";

  const res = await fetch(`${API_BASE_URL}${path}`, {
    ...rest,
    body,
    headers: {
      ...getAuthHeaders(hasJsonBody),
      ...(headers as Record<string, string> | undefined),
    },
  });

  if (!res.ok) {
    const message = await parseApiError(res, fallbackError);
    throw new ApiError(message, res.status);
  }

  if (res.status === 204) {
    return undefined as T;
  }

  return (await res.json()) as T;
}

function normalizePerfume(p: BackendPerfume): BackendPerfume {
  return {
    ...p,
    price: Number(p.price),
    size_ml: Number(p.size_ml),
    stock: Number(p.stock),
  };
}

function toNumericId(value: number | string, label: string): number {
  const id = Number(value);
  if (!Number.isInteger(id) || id <= 0) {
    throw new ApiError(`Invalid ${label} ID: ${value}`, 400);
  }
  return id;
}

// ================= 1. AUTHENTICATION, OTP & PROFILE =================

export async function loginUser(credentials: {
  email: string;
  password: string;
}): Promise<{ access_token: string; user: User }> {
  const email = credentials.email.trim().toLowerCase();
  const password = credentials.password;

  try {
    const form = new URLSearchParams();
    form.append("username", email);
    form.append("password", password);

    const res = await fetch(`${API_BASE_URL}/login`, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: form.toString(),
    });

    if (!res.ok) {
      const msg = await parseApiError(res, "Invalid email or password.");
      throw new ApiError(msg, res.status);
    }

    const data = (await res.json()) as {
      access_token: string;
      token_type: string;
      role: "customer" | "admin";
      full_name: string;
    };

    if (!data.access_token) {
      throw new ApiError("Server did not return an access token.", 500);
    }

    if (isBrowser()) {
      window.localStorage.setItem(TOKEN_KEY, data.access_token);
      window.localStorage.removeItem(LOCAL_USER_KEY);
      if (data.role === "admin") {
        window.localStorage.setItem(ADMIN_AUTH_FLAG, "true");
      } else {
        window.localStorage.removeItem(ADMIN_AUTH_FLAG);
      }
    }

    const profile = await getCurrentUser();
    if (!profile) {
      clearSessionStorage();
      throw new ApiError("Login succeeded, but failed to load user profile.", 500);
    }

    return { access_token: data.access_token, user: profile };
  } catch (err) {
    if (!OFFLINE_FALLBACK_ENABLED || !isNetworkFailure(err)) {
      throw err;
    }
  }

  // Optional opt-in offline customer demo fallback (admin fallback deliberately removed)
  const localUsers = getLocalUsers();
  const matched = localUsers.find(
    (u) => u.email.toLowerCase() === email && u.password === password
  );
  if (matched) {
    if (matched.blocked) {
      throw new ApiError(
        "Your account has been suspended by the store administrator.",
        403
      );
    }
    const { password: _pw, ...safeUser } = matched;
    if (isBrowser()) {
      window.localStorage.setItem(LOCAL_USER_KEY, JSON.stringify(safeUser));
    }
    return { access_token: "local-customer-token", user: safeUser };
  }

  throw new ApiError(
    "Backend server is unreachable. Start FastAPI and try again.",
    503
  );
}

export async function registerUser(payload: {
  full_name: string;
  email: string;
  password: string;
  phone?: string;
  address?: string;
}): Promise<{ message: string; user?: User }> {
  const email = payload.email.trim().toLowerCase();
  const body: Record<string, string> = {
    full_name: payload.full_name.trim(),
    email,
    password: payload.password,
  };
  if (payload.phone?.trim()) body.phone = payload.phone.trim();
  if (payload.address?.trim()) body.address = payload.address.trim();

  try {
    const data = await apiRequest<User>("/register", {
      method: "POST",
      body: JSON.stringify(body),
      fallbackError: "Registration failed.",
    });
    return { message: "Account created successfully!", user: data };
  } catch (err) {
    if (!OFFLINE_FALLBACK_ENABLED || !isNetworkFailure(err)) {
      throw err;
    }
  }

  // Optional opt-in offline fallback (customer role strictly enforced)
  const users = getLocalUsers();
  if (users.some((u) => u.email.toLowerCase() === email)) {
    throw new ApiError("An account with this email already exists.", 400);
  }

  const newUser: User & { password: string } = {
    id: `cust-${Date.now()}`,
    full_name: payload.full_name.trim(),
    email,
    phone: payload.phone?.trim() || "",
    address: payload.address?.trim() || "",
    role: "customer",
    blocked: false,
    created_at: new Date().toISOString().split("T")[0],
    password: payload.password,
  };
  saveLocalUsers([newUser, ...users]);
  const { password: _pw, ...safeUser } = newUser;
  return { message: "Account created successfully!", user: safeUser };
}

export async function sendOtpAPI(email: string): Promise<MessageResponse> {
  return apiRequest<MessageResponse>("/send-otp", {
    method: "POST",
    body: JSON.stringify({ email: email.trim().toLowerCase() }),
    fallbackError: "Failed to send OTP email.",
  });
}

export async function verifyOtpAPI(
  email: string,
  otp: string
): Promise<{ message: string; verified: boolean }> {
  return apiRequest<{ message: string; verified: boolean }>("/verify-otp", {
    method: "POST",
    body: JSON.stringify({
      email: email.trim().toLowerCase(),
      otp: otp.trim(),
    }),
    fallbackError: "Invalid or expired OTP code.",
  });
}

export async function resetPasswordAPI(payload: {
  email: string;
  new_password: string;
  otp: string;
}): Promise<MessageResponse> {
  return apiRequest<MessageResponse>("/reset-password", {
    method: "POST",
    body: JSON.stringify({
      email: payload.email.trim().toLowerCase(),
      new_password: payload.new_password,
      otp: payload.otp.trim(),
    }),
    fallbackError: "Failed to reset password.",
  });
}

export async function changePasswordAPI(payload: {
  current_password: string;
  new_password: string;
}): Promise<MessageResponse> {
  return apiRequest<MessageResponse>("/change-password", {
    method: "PUT",
    body: JSON.stringify(payload),
    fallbackError: "Failed to change password.",
  });
}

export async function getCurrentUser(): Promise<User | null> {
  if (!isBrowser()) return null;

  const token = getToken();
  if (token && !token.startsWith("local-")) {
    try {
      return await apiRequest<User>("/profile", {
        method: "GET",
        fallbackError: "Failed to fetch profile.",
      });
    } catch (err) {
      if (err instanceof ApiError && (err.status === 401 || err.status === 403)) {
        clearSessionStorage();
        return null;
      }
      if (!OFFLINE_FALLBACK_ENABLED) return null;
    }
  }

  if (OFFLINE_FALLBACK_ENABLED) {
    try {
      const raw = window.localStorage.getItem(LOCAL_USER_KEY);
      if (raw) return JSON.parse(raw) as User;
    } catch {
      return null;
    }
  }

  return null;
}

export async function updateUserProfile(updates: {
  full_name?: string;
  phone?: string;
  address?: string;
}): Promise<User | null> {
  const token = getToken();
  if (token && !token.startsWith("local-")) {
    return apiRequest<User>("/profile", {
      method: "PUT",
      body: JSON.stringify(updates),
      fallbackError: "Failed to update profile.",
    });
  }

  if (!OFFLINE_FALLBACK_ENABLED) {
    throw new ApiError("Please log in to update your profile.", 401);
  }

  const current = await getCurrentUser();
  if (!current) return null;
  const updated: User = { ...current, ...updates };
  if (isBrowser()) {
    window.localStorage.setItem(LOCAL_USER_KEY, JSON.stringify(updated));
  }
  const nextUsers = getLocalUsers().map((u) =>
    u.email === updated.email ? { ...u, ...updates } : u
  );
  saveLocalUsers(nextUsers);
  return updated;
}

export async function logoutUser(): Promise<void> {
  clearSessionStorage();
}

// ================= 2. PUBLIC STOREFRONT & CONTACT =================

export async function fetchCategoriesAPI(): Promise<CategoryItem[]> {
  return apiRequest<CategoryItem[]>("/categories", {
    method: "GET",
    fallbackError: "Failed to load categories.",
  });
}

export async function fetchBrandsAPI(): Promise<BrandItem[]> {
  return apiRequest<BrandItem[]>("/brands", {
    method: "GET",
    fallbackError: "Failed to load brands.",
  });
}

export async function fetchProductsAPI(
  params?: ProductQueryParams
): Promise<BackendPerfume[]> {
  const data = await apiRequest<BackendPerfume[]>(
    `/products${buildQuery(params)}`,
    {
      method: "GET",
      fallbackError: "Failed to load products.",
    }
  );
  return data.map(normalizePerfume);
}

export async function fetchMenProductsAPI(
  params?: PaginationParams
): Promise<BackendPerfume[]> {
  const data = await apiRequest<BackendPerfume[]>(
    `/products/men${buildQuery(params)}`,
    {
      method: "GET",
      fallbackError: "Failed to load men's fragrances.",
    }
  );
  return data.map(normalizePerfume);
}

export async function fetchWomenProductsAPI(
  params?: PaginationParams
): Promise<BackendPerfume[]> {
  const data = await apiRequest<BackendPerfume[]>(
    `/products/women${buildQuery(params)}`,
    {
      method: "GET",
      fallbackError: "Failed to load women's fragrances.",
    }
  );
  return data.map(normalizePerfume);
}

export async function fetchProductByIdAPI(
  perfumeId: number | string
): Promise<BackendPerfume> {
  const id = toNumericId(perfumeId, "product");
  const data = await apiRequest<BackendPerfume>(`/products/${id}`, {
    method: "GET",
    fallbackError: "Failed to load product details.",
  });
  return normalizePerfume(data);
}

export async function submitContactAPI(
  payload: ContactPayload
): Promise<MessageResponse> {
  return apiRequest<MessageResponse>("/contact", {
    method: "POST",
    body: JSON.stringify({
      name: payload.name.trim(),
      email: payload.email.trim().toLowerCase(),
      subject: payload.subject?.trim() || "General Inquiry",
      message: payload.message.trim(),
    }),
    fallbackError: "Failed to submit inquiry.",
  });
}

// ================= 3. SHOPPING CART, COUPON & ORDERS =================

export async function addToCartAPI(
  perfumeId: number | string,
  quantity = 1
): Promise<MessageResponse> {
  return apiRequest<MessageResponse>("/cart", {
    method: "POST",
    body: JSON.stringify({
      perfume_id: toNumericId(perfumeId, "product"),
      quantity,
    }),
    fallbackError: "Failed to add item to cart.",
  });
}

export async function fetchCartAPI(): Promise<CartResponse> {
  const data = await apiRequest<CartResponse>("/cart", {
    method: "GET",
    fallbackError: "Failed to fetch cart.",
  });
  return {
    items: data.items.map((item) => ({
      ...item,
      price: Number(item.price),
      subtotal: Number(item.subtotal),
    })),
    total_price: Number(data.total_price),
  };
}

export async function removeFromCartAPI(
  cartItemId: number | string
): Promise<MessageResponse> {
  const id = toNumericId(cartItemId, "cart item");
  return apiRequest<MessageResponse>(`/cart/${id}`, {
    method: "DELETE",
    fallbackError: "Failed to remove item from cart.",
  });
}

export async function validateCouponAPI(
  code: string,
  subtotal: number
): Promise<CouponValidateResponse> {
  return apiRequest<CouponValidateResponse>("/coupons/validate", {
    method: "POST",
    body: JSON.stringify({ code: code.trim(), subtotal }),
    fallbackError: "Invalid or expired coupon code.",
  });
}

export async function checkoutOrderAPI(
  payload: CheckoutPayload
): Promise<CheckoutResponse> {
  const body: Record<string, string> = {
    shipping_address: payload.shipping_address.trim(),
  };
  if (payload.coupon_code?.trim()) {
    body.coupon_code = payload.coupon_code.trim();
  }
  return apiRequest<CheckoutResponse>("/orders/checkout", {
    method: "POST",
    body: JSON.stringify(body),
    fallbackError: "Failed to place order.",
  });
}

export async function fetchMyOrdersAPI(): Promise<OrderSummary[]> {
  return apiRequest<OrderSummary[]>("/orders/my", {
    method: "GET",
    fallbackError: "Failed to fetch your orders.",
  });
}

export async function fetchOrderDetailAPI(
  orderId: number | string
): Promise<OrderDetail> {
  const id = toNumericId(orderId, "order");
  return apiRequest<OrderDetail>(`/orders/${id}`, {
    method: "GET",
    fallbackError: "Failed to load order details.",
  });
}

export async function cancelOrderAPI(
  orderId: number | string
): Promise<{ message: string; order_id: number; status: string }> {
  const id = toNumericId(orderId, "order");
  return apiRequest<{ message: string; order_id: number; status: string }>(
    `/orders/${id}/cancel`,
    {
      method: "PUT",
      fallbackError: "Failed to cancel order.",
    }
  );
}

// ================= 4. ADMIN PANEL APIs =================

export async function fetchAdminCustomers(
  params?: PaginationParams
): Promise<User[]> {
  try {
    return await apiRequest<User[]>(`/admin/customers${buildQuery(params)}`, {
      method: "GET",
      fallbackError: "Failed to fetch customers.",
    });
  } catch (err) {
    if (!OFFLINE_FALLBACK_ENABLED || !isNetworkFailure(err)) {
      throw err;
    }
    return getLocalUsers().map(({ password: _p, ...u }) => u);
  }
}

export async function fetchAdminOrders(
  params?: PaginationParams
): Promise<AdminOrderSummary[]> {
  return apiRequest<AdminOrderSummary[]>(
    `/admin/orders${buildQuery(params)}`,
    {
      method: "GET",
      fallbackError: "Failed to fetch admin orders.",
    }
  );
}

export async function fetchAdminOrderDetailAPI(
  orderId: number | string
): Promise<AdminOrderDetail> {
  const id = toNumericId(orderId, "order");
  return apiRequest<AdminOrderDetail>(`/admin/orders/${id}`, {
    method: "GET",
    fallbackError: "Failed to fetch order detail.",
  });
}

export async function updateAdminOrderStatusAPI(
  orderId: number | string,
  status: OrderStatus | string
): Promise<{ message: string; order_id: number; status: string }> {
  const id = toNumericId(orderId, "order");
  return apiRequest<{ message: string; order_id: number; status: string }>(
    `/admin/orders/${id}/status`,
    {
      method: "PUT",
      body: JSON.stringify({ status }),
      fallbackError: "Failed to update order status.",
    }
  );
}

export async function addAdminProduct(
  productData: PerfumeCreatePayload
): Promise<{ message: string; id: number; name: string }> {
  return apiRequest<{ message: string; id: number; name: string }>(
    "/admin/products",
    {
      method: "POST",
      body: JSON.stringify(productData),
      fallbackError: "Failed to add product.",
    }
  );
}

export async function updateAdminProduct(
  perfumeId: number | string,
  productData: PerfumeUpdatePayload
): Promise<{ message: string; id: number }> {
  const id = toNumericId(perfumeId, "product");
  return apiRequest<{ message: string; id: number }>(`/admin/products/${id}`, {
    method: "PUT",
    body: JSON.stringify(productData),
    fallbackError: "Failed to update product.",
  });
}

export async function deleteAdminProduct(
  perfumeId: number | string
): Promise<MessageResponse> {
  const id = toNumericId(perfumeId, "product");
  return apiRequest<MessageResponse>(`/admin/products/${id}`, {
    method: "DELETE",
    fallbackError: "Failed to delete product.",
  });
}

export async function toggleCustomerBlockAPI(
  userId: number | string
): Promise<{ message: string; blocked: boolean }> {
  const id = toNumericId(userId, "customer");
  return apiRequest<{ message: string; blocked: boolean }>(
    `/admin/customers/${id}/block`,
    {
      method: "PUT",
      fallbackError: "Failed to toggle customer block status.",
    }
  );
}

export async function fetchAdminInquiries(
  params?: PaginationParams
): Promise<ContactInquiry[]> {
  return apiRequest<ContactInquiry[]>(
    `/admin/inquiries${buildQuery(params)}`,
    {
      method: "GET",
      fallbackError: "Failed to fetch inquiries.",
    }
  );
}

/**
 * @deprecated শুধু অফলাইন লোকাল ফলব্যাকের জন্য; রিয়েল ইউজারের ক্ষেত্রে
 * toggleCustomerBlockAPI(userId) ব্যবহার করুন।
 */
export function toggleCustomerBlockStatus(email: string): User[] {
  const users = getLocalUsers();
  const updated = users.map((u) =>
    u.email === email ? { ...u, blocked: !u.blocked } : u
  );
  saveLocalUsers(updated);
  return updated.map(({ password: _p, ...u }) => u);
}

// ================= 5. PENDING BACKEND ENDPOINTS (NOT IN main.py YET) =================
// সতর্কতা: নিচের ৮টি এন্ডপয়েন্ট backend/main.py-তে এখনো তৈরি হয়নি (কল করলে 404 আসবে)।
// মুসাফফা এগুলো যুক্ত না করা পর্যন্ত UI ক্র্যাশ এড়াতে নিরাপদ ফলব্যাক রাখা হলো।

export async function fetchCouponsAPI(): Promise<Record<string, unknown>[]> {
  try {
    return await apiRequest<Record<string, unknown>[]>("/coupons", {
      method: "GET",
      fallbackError: "Failed to fetch coupons.",
    });
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) {
      console.warn("[api.ts] GET /coupons is not implemented in backend yet.");
      return [];
    }
    throw err;
  }
}

export async function createCouponAPI(data: Record<string, unknown>) {
  return apiRequest<Record<string, unknown>>("/admin/coupons", {
    method: "POST",
    body: JSON.stringify(data),
    fallbackError: "Failed to create coupon (endpoint missing in backend).",
  });
}

export async function deleteCouponAPI(couponId: number | string) {
  return apiRequest<MessageResponse>(`/admin/coupons/${couponId}`, {
    method: "DELETE",
    fallbackError: "Failed to delete coupon (endpoint missing in backend).",
  });
}

export async function fetchHeroSlidesAPI(): Promise<Record<string, unknown>[]> {
  try {
    return await apiRequest<Record<string, unknown>[]>("/hero-slides", {
      method: "GET",
      fallbackError: "Failed to fetch hero slides.",
    });
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) {
      console.warn("[api.ts] GET /hero-slides is not implemented in backend yet.");
      return [];
    }
    throw err;
  }
}

export async function createHeroSlideAPI(data: Record<string, unknown>) {
  return apiRequest<Record<string, unknown>>("/admin/hero-slides", {
    method: "POST",
    body: JSON.stringify(data),
    fallbackError: "Failed to create hero slide (endpoint missing in backend).",
  });
}

export async function deleteHeroSlideAPI(slideId: number | string) {
  return apiRequest<MessageResponse>(`/admin/hero-slides/${slideId}`, {
    method: "DELETE",
    fallbackError: "Failed to delete hero slide (endpoint missing in backend).",
  });
}

export async function fetchStoreSettingsAPI(): Promise<StoreSettingsResponse | null> {
  try {
    return await apiRequest<StoreSettingsResponse>("/store-settings", {
      method: "GET",
      fallbackError: "Failed to fetch store settings.",
    });
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) {
      console.warn(
        "[api.ts] GET /store-settings is not implemented in backend yet."
      );
      return null;
    }
    throw err;
  }
}

export async function updateStoreSettingsAPI(
  data: StoreSettingsResponse | Record<string, unknown>
): Promise<StoreSettingsResponse> {
  return apiRequest<StoreSettingsResponse>("/admin/store-settings", {
    method: "PUT",
    body: JSON.stringify(data),
    fallbackError:
      "Failed to update store settings (endpoint missing in backend).",
  });
}
