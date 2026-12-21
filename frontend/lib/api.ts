const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";

export interface User {
  id: number | string;
  full_name: string;
  email: string;
  phone?: string;
  address?: string;
  role: "customer" | "admin";
  blocked?: boolean;
  created_at?: string;
}

const TOKEN_KEY = "afw_access_token";
const LOCAL_USER_KEY = "afw_local_session_user";
const LOCAL_USERS_DB = "afw_local_users_db";

export const ADMIN_DEMO_EMAIL = "admin@aurafragrance.com";
export const ADMIN_DEMO_PASS = "AuraAdmin@2026";

function getLocalUsers(): Array<User & { password: string }> {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(window.localStorage.getItem(LOCAL_USERS_DB) || "[]");
  } catch {
    return [];
  }
}

function saveLocalUsers(users: Array<User & { password: string }>) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(LOCAL_USERS_DB, JSON.stringify(users));
  } catch {}
}

export function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(TOKEN_KEY);
}

function getAuthHeaders(): Record<string, string> {
  const token = getToken();
  return {
    "Content-Type": "application/json",
    ...(token && !token.startsWith("local-")
      ? { Authorization: `Bearer ${token}` }
      : {}),
  };
}

export async function loginUser(credentials: {
  email: string;
  password: string;
}): Promise<{ access_token: string; user: User }> {
  const email = credentials.email.trim().toLowerCase();
  const password = credentials.password;

  // 1. Try FastAPI backend first
  try {
    const form = new URLSearchParams();
    form.append("username", email);
    form.append("password", password);

    const res = await fetch(`${API_BASE_URL}/login`, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: form.toString(),
    });

    if (res.ok) {
      const data = await res.json();
      const token = data.access_token;
      if (token) {
        window.localStorage.setItem(TOKEN_KEY, token);
      }
      const profile = await getCurrentUser();
      if (profile) {
        return { access_token: token, user: profile };
      }
    } else if (res.status === 401 || res.status === 400) {
      // Allow built-in admin fallback if backend doesn't have admin seeded yet
      if (!(email === ADMIN_DEMO_EMAIL && password === ADMIN_DEMO_PASS)) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.detail || "Invalid email or password.");
      }
    }
  } catch (err) {
    if (
      err instanceof Error &&
      err.message !== "Failed to fetch" &&
      !err.message.toLowerCase().includes("network")
    ) {
      throw err;
    }
  }

  // 2. Offline / Demo Admin fallback
  if (email === ADMIN_DEMO_EMAIL && password === ADMIN_DEMO_PASS) {
    const adminUser: User = {
      id: "admin-1",
      full_name: "Aura Store Admin",
      email: ADMIN_DEMO_EMAIL,
      phone: "+880 1700-000000",
      address: "Banani, Dhaka, Bangladesh",
      role: "admin",
      created_at: new Date().toISOString().split("T")[0],
    };
    window.localStorage.setItem(LOCAL_USER_KEY, JSON.stringify(adminUser));
    window.localStorage.setItem("afw_admin_authenticated", "true");
    return { access_token: "local-admin-token", user: adminUser };
  }

  // 3. Offline Customer fallback
  const localUsers = getLocalUsers();
  const matched = localUsers.find(
    (u) => u.email.toLowerCase() === email && u.password === password
  );
  if (matched) {
    if (matched.blocked) {
      throw new Error(
        "Your account has been suspended by the store administrator."
      );
    }
    const { password: _pw, ...safeUser } = matched;
    window.localStorage.setItem(LOCAL_USER_KEY, JSON.stringify(safeUser));
    return { access_token: "local-customer-token", user: safeUser };
  }

  throw new Error(
    "Invalid email or password. (Admin: admin@aurafragrance.com / AuraAdmin@2026)"
  );
}

export async function registerUser(payload: {
  full_name: string;
  email: string;
  password: string;
  phone?: string;
}): Promise<{ message: string; user?: User }> {
  const email = payload.email.trim().toLowerCase();

  try {
    const res = await fetch(`${API_BASE_URL}/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        full_name: payload.full_name,
        email,
        password: payload.password,
        role: "customer",
      }),
    });
    if (res.ok) {
      const data = await res.json();
      return { message: "Account created successfully!", user: data };
    } else if (res.status === 400 || res.status === 409) {
      const errData = await res.json().catch(() => ({}));
      throw new Error(errData.detail || "Email is already registered.");
    }
  } catch (err) {
    if (
      err instanceof Error &&
      err.message !== "Failed to fetch" &&
      !err.message.toLowerCase().includes("network")
    ) {
      throw err;
    }
  }

  // Offline local customer registration fallback (role strictly enforced as "customer")
  const users = getLocalUsers();
  if (users.some((u) => u.email.toLowerCase() === email)) {
    throw new Error("An account with this email already exists.");
  }

  const newUser: User & { password: string } = {
    id: `cust-${Date.now()}`,
    full_name: payload.full_name.trim(),
    email,
    phone: payload.phone || "",
    address: "",
    role: "customer",
    blocked: false,
    created_at: new Date().toISOString().split("T")[0],
    password: payload.password,
  };
  saveLocalUsers([newUser, ...users]);
  const { password: _pw, ...safeUser } = newUser;
  return { message: "Account created successfully!", user: safeUser };
}

export async function getCurrentUser(): Promise<User | null> {
  if (typeof window === "undefined") return null;

  const token = getToken();
  if (token && !token.startsWith("local-")) {
    try {
      const res = await fetch(`${API_BASE_URL}/profile`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        return data as User;
      }
    } catch {}
  }

  try {
    const raw = window.localStorage.getItem(LOCAL_USER_KEY);
    if (raw) return JSON.parse(raw) as User;
  } catch {}

  return null;
}

export async function updateUserProfile(updates: {
  full_name: string;
  phone?: string;
  address?: string;
}): Promise<User | null> {
  const token = getToken();
  if (token && !token.startsWith("local-")) {
    try {
      const res = await fetch(`${API_BASE_URL}/profile`, {
        method: "PUT",
        headers: getAuthHeaders(),
        body: JSON.stringify(updates),
      });
      if (res.ok) return (await res.json()) as User;
    } catch {}
  }

  const current = await getCurrentUser();
  if (!current) return null;
  const updated: User = { ...current, ...updates };
  window.localStorage.setItem(LOCAL_USER_KEY, JSON.stringify(updated));

  const users = getLocalUsers();
  const nextUsers = users.map((u) =>
    u.email === updated.email ? { ...u, ...updates } : u
  );
  saveLocalUsers(nextUsers);
  return updated;
}

export async function logoutUser(): Promise<void> {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(TOKEN_KEY);
  window.localStorage.removeItem(LOCAL_USER_KEY);
  window.localStorage.removeItem("afw_admin_authenticated");
}

// ================= ADMIN APIs =================

export async function fetchAdminCustomers(): Promise<User[]> {
  const localUsers = getLocalUsers().map(({ password: _p, ...u }) => u);
  const token = getToken();
  if (token && !token.startsWith("local-")) {
    try {
      const res = await fetch(`${API_BASE_URL}/admin/customers`, {
        headers: getAuthHeaders(),
      });
      if (res.ok) {
        const apiUsers: User[] = await res.json();
        const emails = new Set(apiUsers.map((u) => u.email));
        return [...apiUsers, ...localUsers.filter((u) => !emails.has(u.email))];
      }
    } catch {}
  }
  return localUsers;
}

export async function fetchAdminOrders() {
  const res = await fetch(`${API_BASE_URL}/admin/orders`, {
    method: "GET",
    headers: getAuthHeaders(),
  });
  if (!res.ok) {
    throw new Error("Failed to fetch admin orders");
  }
  return res.json();
}

export async function updateAdminOrderStatusAPI(
  orderId: number | string,
  status: string
) {
  const res = await fetch(`${API_BASE_URL}/admin/orders/${orderId}/status`, {
    method: "PUT",
    headers: getAuthHeaders(),
    body: JSON.stringify({ status }),
  });
  if (!res.ok) {
    throw new Error("Failed to update order status");
  }
  return res.json();
}

export async function addAdminProduct(productData: Record<string, any>) {
  const res = await fetch(`${API_BASE_URL}/admin/products`, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify(productData),
  });
  if (!res.ok) {
    throw new Error("Failed to add product");
  }
  return res.json();
}

export async function updateAdminProduct(
  perfumeId: number | string,
  productData: Record<string, any>
) {
  const res = await fetch(`${API_BASE_URL}/admin/products/${perfumeId}`, {
    method: "PUT",
    headers: getAuthHeaders(),
    body: JSON.stringify(productData),
  });
  if (!res.ok) {
    throw new Error("Failed to update product");
  }
  return res.json();
}

export async function deleteAdminProduct(perfumeId: number | string) {
  const res = await fetch(`${API_BASE_URL}/admin/products/${perfumeId}`, {
    method: "DELETE",
    headers: getAuthHeaders(),
  });
  if (!res.ok) {
    throw new Error("Failed to delete product");
  }
  return res.json();
}

export async function toggleCustomerBlockAPI(userId: number | string) {
  const res = await fetch(`${API_BASE_URL}/admin/customers/${userId}/block`, {
    method: "PUT",
    headers: getAuthHeaders(),
  });
  if (!res.ok) {
    throw new Error("Failed to toggle customer block status");
  }
  return res.json();
}

export async function fetchAdminInquiries() {
  const res = await fetch(`${API_BASE_URL}/admin/inquiries`, {
    method: "GET",
    headers: getAuthHeaders(),
  });
  if (!res.ok) {
    throw new Error("Failed to fetch inquiries");
  }
  return res.json();
}

// Local-only fallback helper
export function toggleCustomerBlockStatus(email: string): User[] {
  const users = getLocalUsers();
  const updated = users.map((u) =>
    u.email === email ? { ...u, blocked: !u.blocked } : u
  );
  saveLocalUsers(updated);
  return updated.map(({ password: _p, ...u }) => u);
}

// ================= COUPONS, HERO SLIDES & SETTINGS APIs =================

export async function fetchCouponsAPI() {
  const res = await fetch(`${API_BASE_URL}/coupons`, { headers: getAuthHeaders() });
  return res.ok ? res.json() : [];
}

export async function createCouponAPI(data: Record<string, any>) {
  const res = await fetch(`${API_BASE_URL}/admin/coupons`, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Failed to create coupon");
  return res.json();
}

export async function deleteCouponAPI(couponId: number | string) {
  const res = await fetch(`${API_BASE_URL}/admin/coupons/${couponId}`, {
    method: "DELETE",
    headers: getAuthHeaders(),
  });
  if (!res.ok) throw new Error("Failed to delete coupon");
  return res.json();
}

export async function fetchHeroSlidesAPI() {
  const res = await fetch(`${API_BASE_URL}/hero-slides`, { headers: getAuthHeaders() });
  return res.ok ? res.json() : [];
}

export async function createHeroSlideAPI(data: Record<string, any>) {
  const res = await fetch(`${API_BASE_URL}/admin/hero-slides`, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Failed to create hero slide");
  return res.json();
}

export async function deleteHeroSlideAPI(slideId: number | string) {
  const res = await fetch(`${API_BASE_URL}/admin/hero-slides/${slideId}`, {
    method: "DELETE",
    headers: getAuthHeaders(),
  });
  if (!res.ok) throw new Error("Failed to delete hero slide");
  return res.json();
}

export async function fetchStoreSettingsAPI() {
  const res = await fetch(`${API_BASE_URL}/store-settings`, { headers: getAuthHeaders() });
  return res.ok ? res.json() : null;
}

export async function updateStoreSettingsAPI(data: Record<string, any>) {
  const res = await fetch(`${API_BASE_URL}/admin/store-settings`, {
    method: "PUT",
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Failed to update store settings");
  return res.json();
}
