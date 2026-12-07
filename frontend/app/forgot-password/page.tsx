"use client";

import { useState, useRef, FormEvent, KeyboardEvent } from "react";
import Link from "next/link";

export default function ForgotPasswordPage() {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState<string[]>(["", "", "", "", "", ""]);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const otpRefs = useRef<Array<HTMLInputElement | null>>([]);

  // ৬ ঘরের আলাদা OTP বক্স হ্যান্ডলিং (টাইপ করলে পরের ঘরে অটো যাবে)
  function handleOtpChange(index: number, value: string) {
    const digit = value.replace(/\D/g, "").slice(-1);
    const updated = [...otp];
    updated[index] = digit;
    setOtp(updated);
    if (digit && index < 5) {
      otpRefs.current[index + 1]?.focus();
    }
  }

  function handleOtpKeyDown(index: number, e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      otpRefs.current[index - 1]?.focus();
    }
  }

  // পাসওয়ার্ড স্ট্রেংথ ইন্ডিকেটর
  const passwordStrength =
    newPassword.length === 0
      ? 0
      : newPassword.length < 6
        ? 1
        : newPassword.length < 10
          ? 2
          : 3;

  function handleSendCode(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");

    if (!email.trim() || !email.includes("@")) {
      setError("Please enter a valid registered email address.");
      return;
    }

    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      setStep(2);
    }, 450);
  }

  function handleResetPassword(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");

    if (otp.join("").length < 6) {
      setError("Please enter all 6 digits of your verification code.");
      return;
    }
    if (newPassword.length < 8) {
      setError("New password must be at least 8 characters long.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      setStep(3);
    }, 450);
  }

  return (
    <main className="flex-1 bg-[#3E2A1F] flex items-center justify-center px-4 py-10 md:py-14">
      <div className="w-full max-w-4xl rounded-2xl overflow-hidden bg-[#FFF6E8] border border-[#D9A870]/55 shadow-[0_24px_80px_rgba(0,0,0,0.45)] grid grid-cols-1 md:grid-cols-12">
        {/* LEFT EDITORIAL BRAND PANEL (Desert Sand Espresso) */}
        <aside className="md:col-span-5 bg-[#3E2A1F] text-[#FFF6E8] p-8 md:p-10 flex flex-col justify-between border-b md:border-b-0 md:border-r border-[#D9A870]/40">
          <div>
            <p className="text-[11px] uppercase tracking-[0.26em] text-[#D9A870] mb-3">
              Aura Fragrance World
            </p>
            <h2 className="font-serif text-3xl md:text-4xl leading-tight mb-4">
              Account <br />
              <em className="text-[#F4D9B6] font-normal">Recovery.</em>
            </h2>
            <p className="text-xs md:text-sm text-[#F4D9B6]/80 leading-relaxed">
              Regain secure access to your saved perfumes, profile details, and
              order tracking in three simple steps.
            </p>
          </div>

          {/* 3-Step Visual Progress Tracker */}
          <ol className="mt-8 space-y-3 text-xs">
            {[
              { num: 1, label: "Verify Email Address" },
              { num: 2, label: "Enter 6-Digit Code & New Password" },
              { num: 3, label: "Return to Sign In" },
            ].map((item) => {
              const active = step === item.num;
              const done = step > item.num;
              return (
                <li key={item.num} className="flex items-center gap-3">
                  <span
                    className={`w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-bold border transition ${
                      done
                        ? "bg-[#D9A870] text-[#3E2A1F] border-[#D9A870]"
                        : active
                          ? "bg-[#6B4426] text-[#FFF6E8] border-[#D9A870]"
                          : "border-[#A0673A]/60 text-[#F4D9B6]/60"
                    }`}
                  >
                    {done ? "✓" : item.num}
                  </span>
                  <span
                    className={
                      active || done
                        ? "text-[#FFF6E8] font-medium"
                        : "text-[#F4D9B6]/55"
                    }
                  >
                    {item.label}
                  </span>
                </li>
              );
            })}
          </ol>
        </aside>

        {/* RIGHT FORM PANEL */}
        <section className="md:col-span-7 p-8 md:p-11 flex flex-col justify-center">
          {/* STEP 1: EMAIL INPUT */}
          {step === 1 && (
            <div className="animate-fade-slide-up">
              <h1 className="font-serif text-3xl font-semibold text-[#3E2A1F] mb-1">
                Forgot password?
              </h1>
              <div className="w-10 h-0.5 bg-[#D9A870] mb-4" />
              <p className="text-sm text-[#6B4426] mb-6">
                Enter your email address below and we&apos;ll send a 6-digit
                verification code to reset your password.
              </p>

              {error && (
                <div
                  role="alert"
                  className="animate-fade-in mb-4 rounded-lg bg-red-50 border border-red-200 px-3.5 py-2.5 text-sm text-red-700"
                >
                  {error}
                </div>
              )}

              <form onSubmit={handleSendCode} className="space-y-5">
                <div>
                  <label
                    htmlFor="recovery-email"
                    className="block text-xs uppercase tracking-[0.15em] text-[#A0673A] font-medium mb-1"
                  >
                    Registered Email Address
                  </label>
                  <input
                    id="recovery-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    disabled={isSubmitting}
                    placeholder="you@example.com"
                    className="w-full bg-transparent border-b border-[#A0673A]/45 py-2 text-[#3E2A1F] placeholder:text-[#6B4426]/45 focus:outline-none focus:border-[#3E2A1F] transition"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full bg-[#3E2A1F] text-[#FFF6E8] border border-[#D9A870]/45 py-3 rounded-full text-xs uppercase tracking-[0.16em] font-semibold hover:bg-[#6B4426] transition disabled:opacity-60 cursor-pointer"
                >
                  {isSubmitting ? "Sending Code..." : "Send Verification Code"}
                </button>
              </form>
            </div>
          )}

          {/* STEP 2: 6-DIGIT OTP + NEW PASSWORD */}
          {step === 2 && (
            <div className="animate-fade-slide-up">
              <h1 className="font-serif text-3xl font-semibold text-[#3E2A1F] mb-1">
                Verify &amp; Reset
              </h1>
              <div className="w-10 h-0.5 bg-[#D9A870] mb-4" />
              <p className="text-xs text-[#6B4426] bg-[#F4D9B6]/60 border border-[#D9A870] rounded-lg px-3.5 py-2.5 mb-5">
                UI Preview: Once backend email reset APIs are connected, a
                6-digit code will be emailed to <strong>{email}</strong>.
              </p>

              {error && (
                <div
                  role="alert"
                  className="animate-fade-in mb-4 rounded-lg bg-red-50 border border-red-200 px-3.5 py-2.5 text-sm text-red-700"
                >
                  {error}
                </div>
              )}

              <form onSubmit={handleResetPassword} className="space-y-4">
                <div>
                  <span className="block text-xs uppercase tracking-[0.15em] text-[#A0673A] font-medium mb-2">
                    6-Digit Verification Code
                  </span>
                  <div className="grid grid-cols-6 gap-2">
                    {otp.map((digit, i) => (
                      <input
                        key={i}
                        ref={(el) => {
                          otpRefs.current[i] = el;
                        }}
                        type="text"
                        inputMode="numeric"
                        maxLength={1}
                        value={digit}
                        onChange={(e) => handleOtpChange(i, e.target.value)}
                        onKeyDown={(e) => handleOtpKeyDown(i, e)}
                        aria-label={`Digit ${i + 1}`}
                        className="h-12 text-center text-lg font-bold bg-[#F4D9B6]/40 border border-[#A0673A]/50 rounded-lg text-[#3E2A1F] focus:outline-none focus:border-[#3E2A1F] focus:bg-[#FFF6E8] transition"
                      />
                    ))}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="new-pass"
                    className="block text-xs uppercase tracking-[0.15em] text-[#A0673A] font-medium mb-1"
                  >
                    New Password
                  </label>
                  <div className="relative">
                    <input
                      id="new-pass"
                      type={showPassword ? "text" : "password"}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="At least 8 characters"
                      className="w-full bg-transparent border-b border-[#A0673A]/45 py-2 pr-14 text-[#3E2A1F] placeholder:text-[#6B4426]/45 focus:outline-none focus:border-[#3E2A1F]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      className="absolute right-0 top-2 text-xs font-medium text-[#A0673A] hover:text-[#3E2A1F] cursor-pointer"
                    >
                      {showPassword ? "Hide" : "Show"}
                    </button>
                  </div>

                  {/* Password Strength Meter */}
                  {newPassword.length > 0 && (
                    <div className="flex gap-1.5 mt-2">
                      {[1, 2, 3].map((lvl) => (
                        <div
                          key={lvl}
                          className={`h-1 flex-1 rounded-full transition ${
                            passwordStrength >= lvl
                              ? lvl === 1
                                ? "bg-red-500"
                                : lvl === 2
                                  ? "bg-[#D9A870]"
                                  : "bg-emerald-600"
                              : "bg-[#F4D9B6]"
                          }`}
                        />
                      ))}
                    </div>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="confirm-pass"
                    className="block text-xs uppercase tracking-[0.15em] text-[#A0673A] font-medium mb-1"
                  >
                    Confirm New Password
                  </label>
                  <input
                    id="confirm-pass"
                    type={showPassword ? "text" : "password"}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter new password"
                    className="w-full bg-transparent border-b border-[#A0673A]/45 py-2 text-[#3E2A1F] placeholder:text-[#6B4426]/45 focus:outline-none focus:border-[#3E2A1F]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full mt-2 bg-[#3E2A1F] text-[#FFF6E8] border border-[#D9A870]/45 py-3 rounded-full text-xs uppercase tracking-[0.16em] font-semibold hover:bg-[#6B4426] transition disabled:opacity-60 cursor-pointer"
                >
                  {isSubmitting ? "Updating Password..." : "Update Password"}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setError("");
                    setStep(1);
                  }}
                  className="w-full text-center text-xs text-[#6B4426] hover:text-[#3E2A1F] underline underline-offset-4 cursor-pointer"
                >
                  Change email address
                </button>
              </form>
            </div>
          )}

          {/* STEP 3: DONE */}
          {step === 3 && (
            <div className="text-center py-6 animate-fade-slide-up">
              <div className="w-12 h-12 mx-auto mb-4 rounded-full bg-[#3E2A1F] text-[#D9A870] flex items-center justify-center text-xl font-bold">
                ✓
              </div>
              <h1 className="font-serif text-3xl font-semibold text-[#3E2A1F] mb-2">
                Password Ready
              </h1>
              <p className="text-sm text-[#6B4426] mb-6 leading-relaxed">
                Frontend reset validation passed. Once FastAPI&apos;s password
                reset endpoint is connected, your new password will be saved
                automatically.
              </p>
              <Link
                href="/login"
                className="inline-block w-full bg-[#3E2A1F] text-[#FFF6E8] py-3 rounded-full text-xs uppercase tracking-[0.16em] font-semibold hover:bg-[#6B4426] transition"
              >
                Back to Sign In
              </Link>
            </div>
          )}

          {step !== 3 && (
            <p className="mt-6 text-sm text-[#6B4426]">
              Remembered your password?{" "}
              <Link
                href="/login"
                className="font-semibold text-[#3E2A1F] underline decoration-[#D9A870] underline-offset-4 hover:text-[#A0673A] transition"
              >
                Back to Sign in
              </Link>
            </p>
          )}
        </section>
      </div>
    </main>
  );
}