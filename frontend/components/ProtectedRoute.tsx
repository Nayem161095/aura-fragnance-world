"use client";

import { useEffect, ReactNode } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";

interface ProtectedRouteProps {
  children: ReactNode;
  allowedRoles?: Array<"customer" | "admin">;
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
      <main className="flex-1 bg-[#FDFBF9] flex items-center justify-center px-4 py-20">
        <p className="text-sm text-[#6E5659]">Checking session...</p>
      </main>
    );
  }

  if (!user) return null;

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return (
      <main className="flex-1 bg-[#F8F1EC] flex items-center justify-center px-4 py-16">
        <section className="animate-fade-slide-up max-w-md w-full bg-[#FDFBF9] border border-[#E6D5CC] rounded-2xl p-8 text-center shadow-sm">
          <h1 className="font-serif text-2xl font-semibold text-[#4A0E17] mb-2">
            Access Denied
          </h1>
          <p className="text-sm text-[#6E5659] mb-6">
            You do not have permission to view this page.
          </p>
          <Link
            href={user.role === "admin" ? "/admin" : "/dashboard"}
            className="inline-block bg-[#4A0E17] text-[#FDFBF9] px-6 py-2.5 rounded-full text-xs uppercase tracking-widest font-semibold hover:bg-[#6B1D2B] transition"
          >
            Go to Dashboard
          </Link>
        </section>
      </main>
    );
  }

  return <>{children}</>;
}
