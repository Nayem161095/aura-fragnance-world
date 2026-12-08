"use client";

import ProtectedRoute from "@/components/ProtectedRoute";
import { useAuth } from "@/context/AuthContext";

export default function AdminDashboardPage() {
  const { user } = useAuth();

  return (
    <ProtectedRoute allowedRoles={["admin"]}>
      <main className="flex-1 bg-[#FFF6E8] px-6 py-12">
        <section className="animate-fade-slide-up max-w-5xl mx-auto bg-[#F4D9B6]/45 border border-[#D9A870] rounded-2xl p-8 shadow-sm">
          <p className="text-xs uppercase tracking-[0.22em] text-[#A0673A] font-bold mb-2">
            Admin Panel
          </p>
          <h1 className="font-serif text-3xl font-bold text-[#3E2A1F] mb-1">
            Aura Fragrance World — Administration
          </h1>
          <p className="text-sm text-[#6B4426] mb-6">
            Signed in as administrator: {user?.name}
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="bg-[#FFF6E8] border border-[#D9A870] rounded-xl p-5">
              <h2 className="font-serif text-lg font-bold text-[#3E2A1F] mb-1">
                Inventory Management
              </h2>
              <p className="text-xs text-[#6B4426]">
                Add, update, and track perfume products and stock levels.
              </p>
            </div>
            <div className="bg-[#FFF6E8] border border-[#D9A870] rounded-xl p-5">
              <h2 className="font-serif text-lg font-bold text-[#3E2A1F] mb-1">
                Sales Tracking
              </h2>
              <p className="text-xs text-[#6B4426]">
                Monitor customer orders, revenue, and fulfillment status.
              </p>
            </div>
            <div className="bg-[#FFF6E8] border border-[#D9A870] rounded-xl p-5">
              <h2 className="font-serif text-lg font-bold text-[#3E2A1F] mb-1">
                Customer Management
              </h2>
              <p className="text-xs text-[#6B4426]">
                View registered customer accounts and manage admin permissions.
              </p>
            </div>
          </div>
        </section>
      </main>
    </ProtectedRoute>
  );
}