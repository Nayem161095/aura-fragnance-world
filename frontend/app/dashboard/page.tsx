"use client";

import ProtectedRoute from "@/components/ProtectedRoute";
import { useAuth } from "@/context/AuthContext";

export default function DashboardPage() {
  const { user } = useAuth();

  return (
    <ProtectedRoute>
      <main className="flex-1 bg-[#FFF6E8] px-6 py-12">
        <section className="animate-fade-slide-up max-w-4xl mx-auto bg-[#F4D9B6]/45 border border-[#D9A870] rounded-2xl p-8 shadow-sm">
          <p className="text-xs uppercase tracking-[0.22em] text-[#A0673A] font-bold mb-2">
            Customer Profile
          </p>
          <h1 className="font-serif text-3xl font-bold text-[#3E2A1F] mb-1">
            Welcome, {user?.name}
          </h1>
          <p className="text-sm text-[#6B4426] mb-6">
            Signed in as {user?.email} ({user?.role})
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="bg-[#FFF6E8] border border-[#D9A870] rounded-xl p-5">
              <h2 className="font-serif text-lg font-bold text-[#3E2A1F] mb-2">
                Profile &amp; Delivery Details
              </h2>
              <p className="text-xs text-[#6B4426]">
                Phone: {user?.phone || "Not added yet"}
              </p>
              <p className="text-xs text-[#6B4426] mt-1">
                Address: {user?.address || "Not added yet"}
              </p>
            </div>
            <div className="bg-[#FFF6E8] border border-[#D9A870] rounded-xl p-5">
              <h2 className="font-serif text-lg font-bold text-[#3E2A1F] mb-2">
                Order History
              </h2>
              <p className="text-xs text-[#6B4426]">
                Your perfume orders will appear here once backend order APIs are
                connected.
              </p>
            </div>
          </div>
        </section>
      </main>
    </ProtectedRoute>
  );
}