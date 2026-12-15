const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";

export const LOCAL_ADMIN_EMAIL = "admin@aurafragrance.com";
export const LOCAL_ADMIN_PASS = "AuraAdmin@2026";
export const ADMIN_SESSION_KEY = "afw_admin_authenticated";

export interface User {
  id: number;
  name: string;
  email: string;
  phone?: string | null;
  address?: string | null;
  role: string;
}

export async function registerUser(payload: {
  full_name: string;
  email: string;
  password: string;
}) {
  const res = await fetch(`${API_BASE_URL}/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name: payload.full_name,
      email: payload.email,
      password: payload.password,
      role: "customer",
    }),
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.detail || "Registration failed");
  }
  return data;
}

export async function loginUser(payload: { email: string; password: string }) {
  const email = payload.email.trim();

  try {
    const formBody = new URLSearchParams();
    formBody.append("username", email);
    formBody.append("password", payload.password);

    const res = await fetch(`${API_BASE_URL}/login`, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: formBody.toString(),
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.detail || "Invalid email or password");
    }

    if (typeof window !== "undefined" && data.access_token) {
      localStorage.setItem("access_token", data.access_token);
      if (data.role === "admin") {
        sessionStorage.setItem(ADMIN_SESSION_KEY, "true");
      }
    }

    return {
      ...data,
      user: {
        id: data.id ?? 0,
        name: data.name,
        email,
        role: data.role,
      },
    };
  } catch (err) {
    // Backend offline fallback for local Admin testing
    if (
      email.toLowerCase() === LOCAL_ADMIN_EMAIL.toLowerCase() &&
      payload.password === LOCAL_ADMIN_PASS
    ) {
      if (typeof window !== "undefined") {
        sessionStorage.setItem(ADMIN_SESSION_KEY, "true");
      }
      return {
        access_token: "local-admin-session",
        token_type: "bearer",
        role: "admin",
        name: "Aura Admin",
        user: {
          id: 0,
          name: "Aura Admin",
          email: LOCAL_ADMIN_EMAIL,
          role: "admin",
        },
      };
    }

    if (err instanceof Error) {
      throw err;
    }
    throw new Error("Unable to connect to authentication server.");
  }
}

export async function getCurrentUser(): Promise<User | null> {
  if (typeof window === "undefined") return null;

  const token = localStorage.getItem("access_token");
  if (token) {
    try {
      const res = await fetch(`${API_BASE_URL}/profile`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        return await res.json();
      }
      localStorage.removeItem("access_token");
    } catch {
      // Fall through to local admin session check
    }
  }

  if (sessionStorage.getItem(ADMIN_SESSION_KEY) === "true") {
    return {
      id: 0,
      name: "Aura Admin",
      email: LOCAL_ADMIN_EMAIL,
      role: "admin",
    };
  }

  return null;
}

export async function fetchAdminCustomers(): Promise<User[]> {
  if (typeof window === "undefined") return [];
  const token = localStorage.getItem("access_token");
  if (!token) return [];

  try {
    const res = await fetch(`${API_BASE_URL}/admin/customers`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) return [];
    return await res.json();
  } catch {
    return [];
  }
}

export async function logoutUser(): Promise<void> {
  if (typeof window !== "undefined") {
    localStorage.removeItem("access_token");
    sessionStorage.removeItem(ADMIN_SESSION_KEY);
  }
}