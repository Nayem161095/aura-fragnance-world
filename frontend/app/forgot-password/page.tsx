"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";

export default function ForgotPasswordPage() {
  const router = useRouter();
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setMessage("");
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/send-otp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim() }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || "Failed to send OTP.");
      setMessage(`A 6-digit verification code has been sent to ${email.trim()}. Please check your Gmail inbox.`);
      setStep(2);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Could not connect to server.");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/verify-otp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), otp: otp.trim() }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || "Invalid OTP code.");
      setMessage("OTP verified! Now set your new password.");
      setStep(3);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Verification failed.");
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (newPassword !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/reset-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), new_password: newPassword, otp: otp.trim() }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || "Failed to reset password.");
      setMessage("Password reset successful! Redirecting to login...");
      setTimeout(() => router.push("/login"), 1500);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Reset failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#fcf8f5] flex items-center justify-center px-4 py-16">
      <div className="w-full max-w-md bg-white border border-[#e5d8d0] p-8 shadow-sm">
        <p className="text-xs tracking-[0.2em] uppercase text-[#8c6d62] mb-2">
          AURA FRAGRANCE WORLD &nbsp; ACCOUNT RECOVERY
        </p>
        <h1 className="text-3xl font-serif text-[#2a1815] mb-6">Reset your password</h1>

        <div className="flex items-center gap-4 text-xs tracking-wider uppercase mb-6 pb-4 border-b border-[#efe5df]">
          <span className={step === 1 ? "font-bold text-[#6b1d2f]" : "text-gray-400"}>1. Email</span>
          <span className={step === 2 ? "font-bold text-[#6b1d2f]" : "text-gray-400"}>2. Verify Code</span>
          <span className={step === 3 ? "font-bold text-[#6b1d2f]" : "text-gray-400"}>3. New Password</span>
        </div>

        {message && (
          <div className="mb-4 p-3 bg-[#fdf3f0] border border-[#e2c6bc] text-xs text-[#5c2c24]">
            {message}
          </div>
        )}
        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 text-xs text-red-700">
            {error}
          </div>
        )}

        {step === 1 && (
          <form onSubmit={handleSendOtp} className="space-y-4">
            <div>
              <label className="block text-xs uppercase tracking-wider text-gray-600 mb-2">
                Registered Email Address
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full border border-[#d6c5bc] px-4 py-2.5 text-sm focus:outline-none focus:border-[#6b1d2f]"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#6b1d2f] text-white py-3 text-xs uppercase tracking-widest hover:bg-[#521423] transition"
            >
              {loading ? "Sending OTP..." : "Send Verification Code"}
            </button>
          </form>
        )}

        {step === 2 && (
          <form onSubmit={handleVerifyOtp} className="space-y-4">
            <div>
              <label className="block text-xs uppercase tracking-wider text-gray-600 mb-2">
                6-Digit Verification Code
              </label>
              <input
                type="text"
                required
                maxLength={6}
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                placeholder="Enter 6-digit code"
                className="w-full border border-[#d6c5bc] px-4 py-2.5 text-sm tracking-widest focus:outline-none focus:border-[#6b1d2f]"
              />
            </div>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="w-1/3 border border-[#d6c5bc] py-3 text-xs uppercase tracking-widest text-gray-600"
              >
                Back
              </button>
              <button
                type="submit"
                disabled={loading}
                className="w-2/3 bg-[#6b1d2f] text-white py-3 text-xs uppercase tracking-widest hover:bg-[#521423] transition"
              >
                {loading ? "Verifying..." : "Verify Code"}
              </button>
            </div>
          </form>
        )}

        {step === 3 && (
          <form onSubmit={handleResetPassword} className="space-y-4">
            <div>
              <label className="block text-xs uppercase tracking-wider text-gray-600 mb-2">
                New Password
              </label>
              <input
                type="password"
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Enter new password"
                className="w-full border border-[#d6c5bc] px-4 py-2.5 text-sm focus:outline-none focus:border-[#6b1d2f]"
              />
            </div>
            <div>
              <label className="block text-xs uppercase tracking-wider text-gray-600 mb-2">
                Confirm New Password
              </label>
              <input
                type="password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Confirm new password"
                className="w-full border border-[#d6c5bc] px-4 py-2.5 text-sm focus:outline-none focus:border-[#6b1d2f]"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#6b1d2f] text-white py-3 text-xs uppercase tracking-widest hover:bg-[#521423] transition"
            >
              {loading ? "Updating..." : "Update Password"}
            </button>
          </form>
        )}

        <p className="mt-6 text-center text-xs text-gray-500">
          Remembered your password?{" "}
          <Link href="/login" className="text-[#6b1d2f] underline">
            Back to Sign In
          </Link>
        </p>
      </div>
    </div>
  );
}
