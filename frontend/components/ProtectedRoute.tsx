"use client";

import { useEffect, ReactNode } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";

interface ProtectedRouteProps {
  children: ReactNode;
  allowedRoles?: string[];
}

export default function ProtectedRoute({
  children,
  allowedRoles,
}: ProtectedRouteProps) {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      router.replace("/login");
    }
  }, [user, loading, router]);

  if (loading) {
    return (
      <main className="flex-1 bg-[#FFF6E8] flex items-center justify-center px-4">
        <p className="text-sm text-[#6B4426]">Checking session...</p>
      </main>
    );
  }

  if (!user) {
    return null;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return (
      <main className="flex-1 bg-[#FFF6E8] flex items-center justify-center px-4 py-12">
        <section className="animate-fade-slide-up max-w-md w-full bg-[#F4D9B6]/60 border border-[#D9A870] rounded-2xl p-8 text-center">
          <h1 className="font-serif text-2xl font-bold text-[#3E2A1F] mb-2">
            Access Denied
          </h1>
          <p className="text-sm text-[#6B4426] mb-6">
            You do not have permission to view this page.
          </p>
          <Link
            href="/dashboard"
            className="inline-block bg-[#3E2A1F] text-[#FFF6E8] px-6 py-2.5 rounded-full text-xs uppercase tracking-wider font-semibold hover:bg-[#6B4426] transition"
          >
            Back to My Profile
          </Link>
        </section>
      </main>
    );
  }

  return <>{children}</>;
}