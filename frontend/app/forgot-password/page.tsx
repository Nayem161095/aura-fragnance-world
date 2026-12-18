"use client";

import { useState, FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function ForgotPasswordPage() {
  const router = useRouter();
  const [step, setStep] = useState<1 | 2 | 3>(1);

  const [email, setEmail] = useState("");
  const [generatedOtp, setGeneratedOtp] = useState("");
  const [otpInput, setOtpInput] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [done, setDone] = useState(false);

  // Step 1: Verify email & generate 6-digit reset code
  const handleRequestOtp = (e: FormEvent) => {
    e.preventDefault();
    setError("");
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !cleanEmail.includes("@")) {
      setError("Please enter a valid email address.");
      return;
    }

    const code = String(Math.floor(100000 + Math.random() * 900000));
    setGeneratedOtp(code);
    setInfo(
      `A 6-digit verification code has been prepared for ${cleanEmail}. (Demo Code: ${code})`
    );
    setStep(2);
  };

  // Step 2: Verify 6-digit code
  const handleVerifyOtp = (e: FormEvent) => {
    e.preventDefault();
    setError("");
    if (otpInput.trim() !== generatedOtp) {
      setError("Invalid verification code. Please check the 6-digit code and try again.");
      return;
    }
    setInfo("");
    setStep(3);
  };

  // Step 3: Save new password (updates local account DB if present)
  const handleResetPassword = (e: FormEvent) => {
    e.preventDefault();
    setError("");

    if (newPassword.length < 8) {
      setError("New password must be at least 8 characters long.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {
      const cleanEmail = email.trim().toLowerCase();
      const raw = localStorage.getItem("afw_local_users_db");
      if (raw) {
        const users = JSON.parse(raw);
        const updated = users.map((u: { email: string; password: string }) =>
          u.email.toLowerCase() === cleanEmail ? { ...u, password: newPassword } : u
        );
        localStorage.setItem("afw_local_users_db", JSON.stringify(updated));
      }
    } catch {}

    setDone(true);
    setTimeout(() => router.push("/login"), 2200);
  };

  return (
    <main className="flex-1 bg-[#F8F1EC] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-lg rounded-2xl overflow-hidden bg-[#FDFBF9] border border-[#E6D5CC] shadow-[0_24px_70px_rgba(74,14,23,0.16)]">
        {/* Burgundy Luxury Header */}
        <div className="bg-[#4A0E17] text-[#FDFBF9] px-7 py-6 border-b border-[#D4AF8F]/40">
          <p className="text-[10px] uppercase tracking-[0.26em] text-[#D4AF8F]">
            Aura Fragrance World · Account Recovery
          </p>
          <h1 className="font-serif text-3xl mt-1">Reset your password</h1>

          {/* 3-Step Indicator */}
          <div className="mt-5 flex items-center gap-2 text-[10px] uppercase tracking-[0.16em]">
            {[
              { n: 1, label: "Email" },
              { n: 2, label: "Verify Code" },
              { n: 3, label: "New Password" },
            ].map((s, idx) => (
              <div key={s.n} className="flex items-center gap-2">
                <span
                  className={`inline-flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-bold ${
                    step >= s.n
                      ? "bg-[#D4AF8F] text-[#24060B]"
                      : "bg-[#33080F] text-[#FDFBF9]/50 border border-[#FDFBF9]/20"
                  }`}
                >
                  {s.n}
                </span>
                <span
                  className={
                    step >= s.n ? "text-[#FDFBF9] font-medium" : "text-[#FDFBF9]/50"
                  }
                >
                  {s.label}
                </span>
                {idx < 2 && <span className="text-[#D4AF8F]/40 mx-1">—</span>}
              </div>
            ))}
          </div>
        </div>

        {/* Body */}
        <div className="p-7 sm:p-8">
          {done ? (
            <div className="py-8 text-center space-y-4 animate-fade-in">
              <div className="h-12 w-12 rounded-full bg-[#4A0E17] text-[#D4AF8F] mx-auto flex items-center justify-center text-xl">
                ✓
              </div>
              <h2 className="font-serif text-2xl text-[#4A0E17]">
                Password Updated Successfully
              </h2>
              <p className="text-sm text-[#6E5659]">
                Your password has been reset. Redirecting you to Sign In...
              </p>
              <Link
                href="/login"
                className="inline-block rounded-full bg-[#4A0E17] text-[#FDFBF9] px-7 py-2.5 text-xs uppercase tracking-[0.18em] font-semibold hover:bg-[#6B1D2B] transition"
              >
                Go to Sign In
              </Link>
            </div>
          ) : (
            <>
              {error && (
                <div
                  role="alert"
                  className="animate-fade-in mb-4 rounded-lg bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs text-red-700"
                >
                  {error}
                </div>
              )}

              {info && (
                <div className="animate-fade-in mb-4 rounded-lg bg-[#F8F1EC] border border-[#C99A96] px-3.5 py-2.5 text-xs text-[#4A0E17]">
                  {info}
                </div>
              )}

              {/* STEP 1: ENTER EMAIL */}
              {step === 1 && (
                <form onSubmit={handleRequestOtp} className="space-y-5">
                  <p className="text-sm text-[#6E5659] leading-relaxed">
                    Enter the email address linked to your Aura Fragrance World
                    account and we&apos;ll generate a 6-digit verification code.
                  </p>
                  <div>
                    <label
                      htmlFor="fp-email"
                      className="block text-xs uppercase tracking-[0.15em] text-[#6E5659] font-medium mb-1"
                    >
                      Email Address
                    </label>
                    <input
                      id="fp-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full bg-transparent border-b border-[#C99A96]/60 py-2 text-[#2A181B] placeholder:text-[#6E5659]/50 focus:outline-none focus:border-[#4A0E17] transition"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full bg-[#4A0E17] text-[#FDFBF9] border border-[#D4AF8F]/40 py-3 rounded-full text-xs uppercase tracking-[0.18em] font-semibold hover:bg-[#6B1D2B] transition cursor-pointer"
                  >
                    Send Verification Code
                  </button>
                </form>
              )}

              {/* STEP 2: ENTER OTP */}
              {step === 2 && (
                <form onSubmit={handleVerifyOtp} className="space-y-5">
                  <p className="text-sm text-[#6E5659] leading-relaxed">
                    Enter the 6-digit code sent to{" "}
                    <strong className="text-[#4A0E17]">{email}</strong>.
                  </p>
                  <div>
                    <label
                      htmlFor="fp-otp"
                      className="block text-xs uppercase tracking-[0.15em] text-[#6E5659] font-medium mb-1"
                    >
                      6-Digit Verification Code
                    </label>
                    <input
                      id="fp-otp"
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      required
                      value={otpInput}
                      onChange={(e) => setOtpInput(e.target.value)}
                      placeholder="Enter 6-digit code"
                      className="w-full bg-transparent border-b border-[#C99A96]/60 py-2 text-lg tracking-[0.35em] text-[#2A181B] placeholder:tracking-normal placeholder:text-sm focus:outline-none focus:border-[#4A0E17] transition"
                    />
                  </div>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setError("");
                        setStep(1);
                      }}
                      className="rounded-full border border-[#E6D5CC] px-5 py-3 text-xs uppercase tracking-wider text-[#6E5659] hover:border-[#4A0E17] hover:text-[#4A0E17] transition cursor-pointer"
                    >
                      Back
                    </button>
                    <button
                      type="submit"
                      className="flex-1 bg-[#4A0E17] text-[#FDFBF9] border border-[#D4AF8F]/40 py-3 rounded-full text-xs uppercase tracking-[0.18em] font-semibold hover:bg-[#6B1D2B] transition cursor-pointer"
                    >
                      Verify Code
                    </button>
                  </div>
                </form>
              )}

              {/* STEP 3: SET NEW PASSWORD */}
              {step === 3 && (
                <form onSubmit={handleResetPassword} className="space-y-5">
                  <div>
                    <label
                      htmlFor="fp-new-pass"
                      className="block text-xs uppercase tracking-[0.15em] text-[#6E5659] font-medium mb-1"
                    >
                      New Password
                    </label>
                    <div className="relative">
                      <input
                        id="fp-new-pass"
                        type={showPassword ? "text" : "password"}
                        required
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        placeholder="Minimum 8 characters"
                        className="w-full bg-transparent border-b border-[#C99A96]/60 py-2 pr-14 text-[#2A181B] placeholder:text-[#6E5659]/50 focus:outline-none focus:border-[#4A0E17] transition"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((v) => !v)}
                        className="absolute right-0 top-2 text-xs font-medium text-[#6E5659] hover:text-[#4A0E17] cursor-pointer"
                      >
                        {showPassword ? "Hide" : "Show"}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="fp-confirm-pass"
                      className="block text-xs uppercase tracking-[0.15em] text-[#6E5659] font-medium mb-1"
                    >
                      Confirm New Password
                    </label>
                    <input
                      id="fp-confirm-pass"
                      type={showPassword ? "text" : "password"}
                      required
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Re-enter new password"
                      className="w-full bg-transparent border-b border-[#C99A96]/60 py-2 text-[#2A181B] placeholder:text-[#6E5659]/50 focus:outline-none focus:border-[#4A0E17] transition"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-[#4A0E17] text-[#FDFBF9] border border-[#D4AF8F]/40 py-3 rounded-full text-xs uppercase tracking-[0.18em] font-semibold hover:bg-[#6B1D2B] transition cursor-pointer"
                  >
                    Update Password
                  </button>
                </form>
              )}

              <div className="mt-6 pt-4 border-t border-[#E6D5CC] text-center text-xs text-[#6E5659]">
                Remembered your password?{" "}
                <Link
                  href="/login"
                  className="font-semibold text-[#4A0E17] underline decoration-[#C99A96] underline-offset-4 hover:text-[#6B1D2B]"
                >
                  Back to Sign In
                </Link>
              </div>
            </>
          )}
        </div>
      </div>
    </main>
  );
}