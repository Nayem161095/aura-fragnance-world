"use client";

import { useState, useEffect, useCallback, FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { loginUser, registerUser } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";

interface AuthSliderProps {
  initialMode: "login" | "register";
}

export default function AuthSlider({ initialMode }: AuthSliderProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { refreshUser } = useAuth();

  // Active form mode and continuous sweep direction ("to-left" | "to-right" | null)
  const [mode, setMode] = useState<"login" | "register">(initialMode);
  const [sweepDir, setSweepDir] = useState<"to-left" | "to-right" | null>(null);

  // Login form state
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [showLoginPassword, setShowLoginPassword] = useState(false);

  // Register form state
  const [fullName, setFullName] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showRegPassword, setShowRegPassword] = useState(false);

  // Shared feedback state
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Runs ONE continuous 850ms GPU sweep (desktop + mobile); swaps form at 390ms while covered
  const handleSwitchMode = useCallback(
    (nextMode: "login" | "register") => {
      if (sweepDir !== null || nextMode === mode) return;

      setError("");
      setSuccess("");
      setSweepDir(nextMode === "register" ? "to-left" : "to-right");

      setTimeout(() => {
        setMode(nextMode);
        window.history.replaceState(
          null,
          "",
          nextMode === "login" ? "/login" : "/register"
        );
      }, 390);

      setTimeout(() => {
        setSweepDir(null);
      }, 860);
    },
    [mode, sweepDir]
  );

  useEffect(() => {
    function onAuthSwitch(e: Event) {
      const customEvent = e as CustomEvent<"login" | "register">;
      handleSwitchMode(customEvent.detail);
    }
    window.addEventListener("auth-switch", onAuthSwitch);
    return () => window.removeEventListener("auth-switch", onAuthSwitch);
  }, [handleSwitchMode]);

  async function handleLoginSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!loginEmail.trim() || !loginPassword) {
      setError("Please enter both email and password.");
      return;
    }

    setIsSubmitting(true);
    try {
      const data = await loginUser({
        email: loginEmail.trim(),
        password: loginPassword,
      });
      await refreshUser();

      const nextUrl = searchParams?.get("next");
      if (data?.user?.role === "admin") {
        router.push("/admin");
      } else if (nextUrl) {
        router.push(nextUrl);
      } else {
        router.push("/dashboard");
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to sign in. Please check your credentials."
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleRegisterSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!fullName.trim() || !regEmail.trim() || !regPassword || !confirmPassword) {
      setError("Please fill in all fields.");
      return;
    }

    if (regPassword.length < 8) {
      setError("Password must be at least 8 characters long.");
      return;
    }

    if (regPassword !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setIsSubmitting(true);
    try {
      await registerUser({
        full_name: fullName.trim(),
        email: regEmail.trim(),
        password: regPassword,
      });

      setSuccess("Account created! Switching to Sign In...");
      setTimeout(() => handleSwitchMode("login"), 1000);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to create account. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  // Desktop diagonal blade class
  const bladeClass =
    sweepDir === "to-left"
      ? "blade-sweep-left"
      : sweepDir === "to-right"
        ? "blade-sweep-right"
        : mode === "login"
          ? "blade-rest-right"
          : "blade-rest-left";

  return (
    <main className="flex-1 bg-[#F8F1EC] flex items-center justify-center px-4 py-10 md:py-14">
      <div className="relative w-full max-w-4xl min-h-[580px] rounded-2xl overflow-hidden bg-[#FDFBF9] border border-[#E6D5CC] shadow-[0_24px_70px_rgba(74,14,23,0.18)]">
        {/* Mobile Header with Mode Switcher */}
        <div className="md:hidden bg-[#4A0E17] text-[#FDFBF9] px-6 py-5 border-b border-[#D4AF8F]/40">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-[10px] uppercase tracking-[0.24em] text-[#D4AF8F] mb-1">
                Aura Fragrance World
              </p>
              <h2 className="font-serif text-2xl">
                {mode === "login" ? (
                  <>
                    Welcome <em className="text-[#D4AF8F]">back.</em>
                  </>
                ) : (
                  <>
                    Begin your <em className="text-[#D4AF8F]">signature.</em>
                  </>
                )}
              </h2>
            </div>

            {/* Quick Mobile Pill Switcher */}
            <div className="flex rounded-full bg-[#33080F] p-1 border border-[#D4AF8F]/30 text-[10px] uppercase tracking-wider shrink-0">
              <button
                type="button"
                onClick={() => handleSwitchMode("login")}
                className={`px-3 py-1 rounded-full font-semibold transition cursor-pointer ${
                  mode === "login"
                    ? "bg-[#FDFBF9] text-[#4A0E17]"
                    : "text-[#FDFBF9]/75 hover:text-white"
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => handleSwitchMode("register")}
                className={`px-3 py-1 rounded-full font-semibold transition cursor-pointer ${
                  mode === "register"
                    ? "bg-[#FDFBF9] text-[#4A0E17]"
                    : "text-[#FDFBF9]/75 hover:text-white"
                }`}
              >
                Register
              </button>
            </div>
          </div>
        </div>

        {/* Two-column form layout */}
        <div className="grid grid-cols-1 md:grid-cols-2 min-h-[580px]">
          {/* LEFT PANE: SIGN IN FORM */}
          <section
            aria-hidden={mode !== "login"}
            className={`p-8 md:py-11 md:pl-10 md:pr-14 flex flex-col justify-center transition-all duration-500 ease-out ${
              mode === "login"
                ? "block opacity-100 translate-y-0"
                : "hidden md:flex md:opacity-0 md:translate-y-2 md:pointer-events-none"
            }`}
          >
            <h1 className="font-serif text-3xl font-semibold text-[#4A0E17] mb-1">
              Sign in
            </h1>
            <div className="w-10 h-0.5 bg-[#C99A96] mb-6" />

            {mode === "login" && error && (
              <div
                role="alert"
                className="animate-fade-in mb-4 rounded-lg bg-red-50 border border-red-200 px-3.5 py-2.5 text-sm text-red-700"
              >
                {error}
              </div>
            )}

            <form onSubmit={handleLoginSubmit} className="space-y-5">
              <div>
                <label
                  htmlFor="login-email"
                  className="block text-xs uppercase tracking-[0.15em] text-[#6E5659] font-medium mb-1"
                >
                  Email Address
                </label>
                <input
                  id="login-email"
                  type="email"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  disabled={isSubmitting}
                  placeholder="you@example.com"
                  className="w-full bg-transparent border-b border-[#C99A96]/60 py-2 text-[#2A181B] placeholder:text-[#6E5659]/50 focus:outline-none focus:border-[#4A0E17] transition disabled:opacity-60"
                />
              </div>

              <div>
                <label
                  htmlFor="login-password"
                  className="block text-xs uppercase tracking-[0.15em] text-[#6E5659] font-medium mb-1"
                >
                  Password
                </label>
                <div className="relative">
                  <input
                    id="login-password"
                    type={showLoginPassword ? "text" : "password"}
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    disabled={isSubmitting}
                    placeholder="Enter your password"
                    className="w-full bg-transparent border-b border-[#C99A96]/60 py-2 pr-14 text-[#2A181B] placeholder:text-[#6E5659]/50 focus:outline-none focus:border-[#4A0E17] transition disabled:opacity-60"
                  />
                  <button
                    type="button"
                    onClick={() => setShowLoginPassword((prev) => !prev)}
                    aria-label={
                      showLoginPassword ? "Hide password" : "Show password"
                    }
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-xs font-medium text-[#6E5659] hover:text-[#4A0E17] transition cursor-pointer"
                  >
                    {showLoginPassword ? "Hide" : "Show"}
                  </button>
                </div>

                {/* Cleanly positioned below Password input */}
                <div className="flex justify-end mt-2">
                  <Link
                    href="/forgot-password"
                    className="text-xs font-medium text-[#6E5659] hover:text-[#4A0E17] underline decoration-[#C99A96] underline-offset-4 transition"
                  >
                    Forgot password?
                  </Link>
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full mt-1 bg-[#4A0E17] text-[#FDFBF9] border border-[#D4AF8F]/40 py-3 rounded-full text-sm uppercase tracking-[0.15em] font-semibold hover:bg-[#6B1D2B] active:scale-[0.99] transition disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
              >
                {isSubmitting ? "Signing In..." : "Sign In"}
              </button>
            </form>

            <p className="mt-6 text-sm text-[#6E5659]">
              New to Aura Fragrance World?{" "}
              <button
                type="button"
                onClick={() => handleSwitchMode("register")}
                className="font-semibold text-[#4A0E17] underline decoration-[#C99A96] underline-offset-4 hover:text-[#6B1D2B] transition cursor-pointer"
              >
                Create an account
              </button>
            </p>
          </section>

          {/* RIGHT PANE: CREATE ACCOUNT FORM */}
          <section
            aria-hidden={mode !== "register"}
            className={`p-8 md:py-11 md:pl-14 md:pr-10 flex flex-col justify-center transition-all duration-500 ease-out ${
              mode === "register"
                ? "block opacity-100 translate-y-0"
                : "hidden md:flex md:opacity-0 md:translate-y-2 md:pointer-events-none"
            }`}
          >
            <h1 className="font-serif text-3xl font-semibold text-[#4A0E17] mb-1">
              Create account
            </h1>
            <div className="w-10 h-0.5 bg-[#C99A96] mb-6" />

            {mode === "register" && error && (
              <div
                role="alert"
                className="animate-fade-in mb-4 rounded-lg bg-red-50 border border-red-200 px-3.5 py-2.5 text-sm text-red-700"
              >
                {error}
              </div>
            )}

            {mode === "register" && success && (
              <div
                role="status"
                className="animate-fade-in mb-4 rounded-lg bg-[#F8F1EC] border border-[#C99A96] px-3.5 py-2.5 text-sm text-[#4A0E17]"
              >
                {success}
              </div>
            )}

            <form onSubmit={handleRegisterSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="reg-fullname"
                  className="block text-xs uppercase tracking-[0.15em] text-[#6E5659] font-medium mb-1"
                >
                  Full Name
                </label>
                <input
                  id="reg-fullname"
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  disabled={isSubmitting}
                  placeholder="e.g. Arif Rahman"
                  className="w-full bg-transparent border-b border-[#C99A96]/60 py-2 text-[#2A181B] placeholder:text-[#6E5659]/50 focus:outline-none focus:border-[#4A0E17] transition disabled:opacity-60"
                />
              </div>

              <div>
                <label
                  htmlFor="reg-email"
                  className="block text-xs uppercase tracking-[0.15em] text-[#6E5659] font-medium mb-1"
                >
                  Email Address
                </label>
                <input
                  id="reg-email"
                  type="email"
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                  disabled={isSubmitting}
                  placeholder="you@example.com"
                  className="w-full bg-transparent border-b border-[#C99A96]/60 py-2 text-[#2A181B] placeholder:text-[#6E5659]/50 focus:outline-none focus:border-[#4A0E17] transition disabled:opacity-60"
                />
              </div>

              <div>
                <label
                  htmlFor="reg-password"
                  className="block text-xs uppercase tracking-[0.15em] text-[#6E5659] font-medium mb-1"
                >
                  Password
                </label>
                <div className="relative">
                  <input
                    id="reg-password"
                    type={showRegPassword ? "text" : "password"}
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                    disabled={isSubmitting}
                    placeholder="Use 8 characters or more"
                    className="w-full bg-transparent border-b border-[#C99A96]/60 py-2 pr-14 text-[#2A181B] placeholder:text-[#6E5659]/50 focus:outline-none focus:border-[#4A0E17] transition disabled:opacity-60"
                  />
                  <button
                    type="button"
                    onClick={() => setShowRegPassword((prev) => !prev)}
                    aria-label={
                      showRegPassword ? "Hide password" : "Show password"
                    }
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-xs font-medium text-[#6E5659] hover:text-[#4A0E17] transition cursor-pointer"
                  >
                    {showRegPassword ? "Hide" : "Show"}
                  </button>
                </div>
              </div>

              <div>
                <label
                  htmlFor="reg-confirm"
                  className="block text-xs uppercase tracking-[0.15em] text-[#6E5659] font-medium mb-1"
                >
                  Confirm Password
                </label>
                <input
                  id="reg-confirm"
                  type={showRegPassword ? "text" : "password"}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  disabled={isSubmitting}
                  placeholder="Re-enter your password"
                  className="w-full bg-transparent border-b border-[#C99A96]/60 py-2 text-[#2A181B] placeholder:text-[#6E5659]/50 focus:outline-none focus:border-[#4A0E17] transition disabled:opacity-60"
                />
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full mt-2 bg-[#4A0E17] text-[#FDFBF9] border border-[#D4AF8F]/40 py-3 rounded-full text-sm uppercase tracking-[0.15em] font-semibold hover:bg-[#6B1D2B] active:scale-[0.99] transition disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
              >
                {isSubmitting ? "Creating Account..." : "Create Account"}
              </button>
            </form>

            <p className="mt-6 text-sm text-[#6E5659]">
              Already have an account?{" "}
              <button
                type="button"
                onClick={() => handleSwitchMode("login")}
                className="font-semibold text-[#4A0E17] underline decoration-[#C99A96] underline-offset-4 hover:text-[#6B1D2B] transition cursor-pointer"
              >
                Sign in
              </button>
            </p>
          </section>
        </div>

        {/* MOBILE GPU-ACCELERATED DIAGONAL CURTAIN SWEEP */}
        {sweepDir !== null && (
          <div
            aria-hidden="true"
            className={`md:hidden pointer-events-none absolute -top-[8%] -bottom-[8%] -left-[10%] w-[120%] z-30 bg-[#4A0E17] border-x-2 border-[#D4AF8F]/80 shadow-[0_0_50px_rgba(74,14,23,0.55)] flex items-center justify-center will-change-transform ${
              sweepDir === "to-left"
                ? "mobile-curtain-left"
                : "mobile-curtain-right"
            }`}
          >
            <div className="text-center px-6">
              <p className="font-serif text-2xl text-[#FDFBF9] tracking-wide">
                Aura Fragrance World
              </p>
              <p className="text-[10px] uppercase tracking-[0.28em] text-[#D4AF8F] mt-1">
                Discover Your Scent
              </p>
            </div>
          </div>
        )}

        {/* DESKTOP GPU-ACCELERATED DIAGONAL BURGUNDY BLADE */}
        <div
          aria-hidden="true"
          className={`hidden md:block absolute -top-[8%] -bottom-[8%] -left-[6%] w-[112%] z-10 bg-[#4A0E17] border-x-2 border-[#D4AF8F]/70 shadow-[0_0_50px_rgba(74,14,23,0.45)] will-change-transform ${bladeClass}`}
        />

        {/* DESKTOP EDITORIAL TEXT — RIGHT HALF (Login Mode) */}
        <div
          aria-hidden="true"
          className={`hidden md:flex pointer-events-none absolute inset-y-0 right-0 w-[45%] z-20 items-center justify-center px-10 transition-opacity duration-300 ${
            mode === "login" && sweepDir === null ? "opacity-100" : "opacity-0"
          }`}
        >
          <div className="max-w-xs">
            <p className="text-[11px] uppercase tracking-[0.28em] text-[#D4AF8F] mb-3">
              Aura Fragrance World
            </p>
            <h2 className="font-serif text-4xl leading-tight text-[#FDFBF9] mb-4">
              Welcome <br />
              <em className="text-[#F8F1EC] font-normal">back.</em>
            </h2>
            <p className="text-sm text-[#FDFBF9]/80 leading-relaxed">
              Your saved perfumes, Order Later selections, and order tracking are
              right where you left them.
            </p>
          </div>
        </div>

        {/* DESKTOP EDITORIAL TEXT — LEFT HALF (Register Mode) */}
        <div
          aria-hidden="true"
          className={`hidden md:flex pointer-events-none absolute inset-y-0 left-0 w-[45%] z-20 items-center justify-center px-10 transition-opacity duration-300 ${
            mode === "register" && sweepDir === null
              ? "opacity-100"
              : "opacity-0"
          }`}
        >
          <div className="max-w-xs">
            <p className="text-[11px] uppercase tracking-[0.28em] text-[#D4AF8F] mb-3">
              Aura Fragrance World
            </p>
            <h2 className="font-serif text-4xl leading-tight text-[#FDFBF9] mb-4">
              Begin your <br />
              <em className="text-[#F8F1EC] font-normal">signature.</em>
            </h2>
            <p className="text-sm text-[#FDFBF9]/80 leading-relaxed">
              Create your account to order authentic Arabian perfumes and 100%
              Halal attars across Bangladesh.
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}