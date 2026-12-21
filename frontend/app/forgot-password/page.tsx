"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ApiError,
  resetPasswordAPI,
  sendOtpAPI,
  verifyOtpAPI,
} from "@/lib/api";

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
  const redirectTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (redirectTimerRef.current) {
        clearTimeout(redirectTimerRef.current);
      }
    };
  }, []);

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    setError("");
    setMessage("");
    setLoading(true);
    try {
      const cleanEmail = email.trim().toLowerCase();
      await sendOtpAPI(cleanEmail);
      setMessage(
        `A 6-digit verification code has been sent to ${cleanEmail}. Please check your Gmail inbox.`
      );
      setStep(2);
    } catch (err: unknown) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError("Could not connect to server.");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    setError("");
    const cleanOtp = otp.replace(/\D/g, "");
    if (cleanOtp.length !== 6) {
      setError("Please enter a valid 6-digit verification code.");
      return;
    }

    setLoading(true);
    try {
      await verifyOtpAPI(email, cleanOtp);
      setOtp(cleanOtp);
      setMessage("OTP verified! Now set your new password.");
      setStep(3);
    } catch (err: unknown) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError("Verification failed.");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    setError("");

    if (newPassword.length < 8) {
      setError("New password must be at least 8 characters long.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);
    try {
      await resetPasswordAPI({
        email,
        new_password: newPassword,
        otp: otp.replace(/\D/g, ""),
      });
      setMessage("Password reset successful! Redirecting to login...");
      redirectTimerRef.current = setTimeout(() => {
        router.push("/login");
      }, 1500);
    } catch (err: unknown) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError("Reset failed.");
      }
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
        <h1 className="text-3xl font-serif text-[#2a1815] mb-6">
          Reset your password
        </h1>

        <div className="flex items-center gap-4 text-xs tracking-wider uppercase mb-6 pb-4 border-b border-[#efe5df]">
          <span
            className={
              step === 1 ? "font-bold text-[#6b1d2f]" : "text-gray-400"
            }
          >
            1. Email
          </span>
          <span
            className={
              step === 2 ? "font-bold text-[#6b1d2f]" : "text-gray-400"
            }
          >
            2. Verify Code
          </span>
          <span
            className={
              step === 3 ? "font-bold text-[#6b1d2f]" : "text-gray-400"
            }
          >
            3. New Password
          </span>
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
              className="w-full bg-[#6b1d2f] text-white py-3 text-xs uppercase tracking-widest hover:bg-[#521423] transition cursor-pointer disabled:opacity-60"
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
                inputMode="numeric"
                maxLength={6}
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                placeholder="Enter 6-digit code"
                className="w-full border border-[#d6c5bc] px-4 py-2.5 text-sm tracking-widest focus:outline-none focus:border-[#6b1d2f]"
              />
            </div>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="w-1/3 border border-[#d6c5bc] py-3 text-xs uppercase tracking-widest text-gray-600 cursor-pointer"
              >
                Back
              </button>
              <button
                type="submit"
                disabled={loading}
                className="w-2/3 bg-[#6b1d2f] text-white py-3 text-xs uppercase tracking-widest hover:bg-[#521423] transition cursor-pointer disabled:opacity-60"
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
                New Password (min 8 chars)
              </label>
              <input
                type="password"
                required
                minLength={8}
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
                minLength={8}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Confirm new password"
                className="w-full border border-[#d6c5bc] px-4 py-2.5 text-sm focus:outline-none focus:border-[#6b1d2f]"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#6b1d2f] text-white py-3 text-xs uppercase tracking-widest hover:bg-[#521423] transition cursor-pointer disabled:opacity-60"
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
