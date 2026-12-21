"use client";

import { useState } from "react";
import { useStore } from "@/context/StoreContext";
import { ApiError, submitContactAPI } from "@/lib/api";

export default function ContactPage() {
  const { settings } = useStore();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [captchaInput, setCaptchaInput] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const whatsappDigits = settings.storePhone.replace(/[^0-9]/g, "");

  const cNameErr = name.trim() && !/^[a-zA-Z\s.'-]{3,}$/.test(name.trim()) ? "At least 3 letters, no numbers." : "";
  const cEmailErr = email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim()) ? "Enter a valid email address." : "";
  const cPhoneErr = phone.trim() && !/^(?:\+?88)?01[3-9]\d{8}$/.test(phone.replace(/[\s-]/g, "")) ? "Enter valid 11-digit BD number (017XXXXXXXX)." : "";
  const cSubjErr = subject.trim() && (!/^[a-zA-Z\s.,?!'-]{4,}$/.test(subject.trim()) || !/[aeiouAEIOU]{1}/.test(subject) || /[bcdfghjklmnpqrstvwxyzBCDFGHJKLMNPQRSTVWXYZ]{5,}/.test(subject) || /(.)\1{3,}/.test(subject)) ? "Enter a valid subject (letters only, min 4 chars)." : "";
  const cMsgErr = message.trim() && (message.trim().length < 10 || !/[aeiouAEIOU]/.test(message) || /(.)\1{3,}/.test(message)) ? "Write a meaningful message (min 10 chars)." : "";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    setError("");

    if (captchaInput.trim() !== "8") {
      setError("Please solve the spam check correctly (5 + 3 = 8).");
      return;
    }

    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();
    const cleanPhone = phone.trim();
    const cleanSubject = subject.trim() || "General Inquiry";
    const cleanMessage = message.trim();

    if (!cleanName || !cleanEmail || !cleanMessage) {
      setError("Please fill in your name, email, and message.");
      return;
    }
    if (!/^[a-zA-Z\s.'-]{3,}$/.test(cleanName)) {
      setError("Please enter a valid name (at least 3 letters, no numbers).");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(cleanEmail)) {
      setError("Please enter a valid email address.");
      return;
    }
    if (cleanPhone && !/^(?:\+?88)?01[3-9]\d{8}$/.test(cleanPhone.replace(/[\s-]/g, ""))) {
      setError("Please enter a valid 11-digit Bangladeshi mobile number (e.g., 017XXXXXXXX).");
      return;
    }
    if (cleanMessage.length < 10 || !/[aeiouAEIOU]/.test(cleanMessage) || /(.){3,}/.test(cleanMessage)) {
      setError("Please write a meaningful message (at least 10 characters).");
      return;
    }

    // backend/main.py-এর ContactCreate স্কিমায় phone ফিল্ড না থাকায়
    // মেসেজের সাথে ফোন নম্বর যুক্ত করে পাঠানো হচ্ছে।
    const backendMessage = cleanPhone
      ? `${cleanMessage}\n\nPhone: ${cleanPhone}`
      : cleanMessage;

    setIsSubmitting(true);
    try {
      await submitContactAPI({
        name: cleanName,
        email: cleanEmail,
        subject: cleanSubject,
        message: backendMessage,
      });

      setName("");
      setEmail("");
      setPhone("");
      setSubject("");
      setMessage("");
      setCaptchaInput("");
      setSubmitted(true);
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
        return;
      }

      // ব্যাকএন্ড অফলাইন থাকলে লোকাল Admin Inbox-এ সেভ করার ফলব্যাক
      const inquiry = {
        id: `INQ-${Date.now()}`,
        name: cleanName,
        email: cleanEmail,
        phone: cleanPhone,
        subject: cleanSubject,
        message: cleanMessage,
        date: new Date().toISOString().split("T")[0],
        resolved: false,
      };

      try {
        const existing = JSON.parse(
          localStorage.getItem("afw_admin_inquiries") || "[]"
        );
        localStorage.setItem(
          "afw_admin_inquiries",
          JSON.stringify([inquiry, ...existing])
        );
      } catch {}

      setName("");
      setEmail("");
      setPhone("");
      setSubject("");
      setMessage("");
      setCaptchaInput("");
      setSubmitted(true);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="flex-1 bg-[#FDFBF9] text-[#2A181B] py-14 px-4 sm:px-6">
      <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-5 space-y-6">
          <div>
            <p className="text-xs uppercase tracking-[0.26em] text-[#6E5659]">
              Get in Touch
            </p>
            <h1 className="font-serif text-4xl text-[#4A0E17] mt-1">
              Contact Us
            </h1>
            <p className="text-sm text-[#6E5659] mt-3 leading-relaxed">
              We believe that a quality product can win people&apos;s hearts.
              Reach out for fragrance recommendations, gift orders, or delivery
              support anywhere in Bangladesh.
            </p>
          </div>

          <div className="rounded-2xl bg-[#4A0E17] text-[#FDFBF9] p-6 space-y-4 text-sm">
            <div>
              <p className="text-[10px] uppercase tracking-[0.2em] text-[#D4AF8F]">
                Location
              </p>
              <p className="mt-1">{settings.storeAddress}</span></p>
              <p className="text-xs text-[#FDFBF9]/70 mt-0.5">
                Dhaka Division · Nationwide BD Delivery
              </p>
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-[0.2em] text-[#D4AF8F]">
                Phone &amp; WhatsApp
              </p>
              <a
                href={`https://wa.me/${whatsappDigits}`}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-1 inline-block hover:text-[#D4AF8F] underline underline-offset-4 transition"
              >
                {settings.storePhone}
              </a>
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-[0.2em] text-[#D4AF8F]">
                Email
              </p>
              <a
                href={`mailto:${settings.storeEmail}`}
                className="mt-1 inline-block hover:text-[#D4AF8F] underline underline-offset-4 transition break-all"
              >
                {settings.storeEmail}
              </a>
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-[0.2em] text-[#D4AF8F]">
                Availability
              </p>
              <p className="mt-1">
                Always Open (24/7 Online &amp; WhatsApp Support)
              </p>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 rounded-2xl border border-[#E6D5CC] bg-white p-6 sm:p-8 shadow-sm">
          {submitted ? (
            <div className="py-12 text-center space-y-4">
              <div className="h-12 w-12 rounded-full bg-[#4A0E17] text-[#FDFBF9] mx-auto flex items-center justify-center text-xl">
                ✓
              </div>
              <h2 className="font-serif text-2xl text-[#4A0E17]">
                Message Received
              </h2>
              <p className="text-sm text-[#6E5659]">
                Your inquiry has been delivered to our Admin Inbox. We will
                reply via email or WhatsApp shortly.
              </p>
              <button
                type="button"
                onClick={() => setSubmitted(false)}
                className="rounded-full bg-[#4A0E17] text-[#FDFBF9] px-6 py-2 text-xs uppercase tracking-widest cursor-pointer"
              >
                Send Another Message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <h2 className="font-serif text-2xl text-[#4A0E17]">
                Send an Inquiry
              </h2>
              {error && (
                <div className="rounded-lg bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs text-red-700">
                  {error}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-start">
                <div>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your Name"
                    className={`w-full rounded-lg border px-3.5 py-2.5 text-sm focus:outline-none ${cNameErr ? "border-red-500 bg-red-50/40" : name.trim() ? "border-emerald-500" : "border-[#E6D5CC]"}`}
                  />
                  {cNameErr && <p className="mt-1.5 flex items-center gap-1.5 rounded-lg bg-[#FFF5F5] border border-[#F5C2C7] text-[#842029] px-3 py-1.5 text-xs font-medium shadow-sm"><span className="inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#842029] text-white text-[10px] font-bold">!</span><span>{cNameErr}</span></p>}
                </div>
                <div>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Email Address"
                    className={`w-full rounded-lg border px-3.5 py-2.5 text-sm focus:outline-none ${cEmailErr ? "border-red-500 bg-red-50/40" : email.trim() ? "border-emerald-500" : "border-[#E6D5CC]"}`}
                  />
                  {cEmailErr && <p className="mt-1.5 flex items-center gap-1.5 rounded-lg bg-[#FFF5F5] border border-[#F5C2C7] text-[#842029] px-3 py-1.5 text-xs font-medium shadow-sm"><span className="inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#842029] text-white text-[10px] font-bold">!</span><span>{cEmailErr}</span></p>}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-start">
                <div>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="Phone Number"
                    className={`w-full rounded-lg border px-3.5 py-2.5 text-sm focus:outline-none ${cPhoneErr ? "border-red-500 bg-red-50/40" : phone.trim() ? "border-emerald-500" : "border-[#E6D5CC]"}`}
                  />
                  {cPhoneErr && <p className="mt-1.5 flex items-center gap-1.5 rounded-lg bg-[#FFF5F5] border border-[#F5C2C7] text-[#842029] px-3 py-1.5 text-xs font-medium shadow-sm"><span className="inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#842029] text-white text-[10px] font-bold">!</span><span>{cPhoneErr}</span></p>}
                </div>
                <div>
                  <input
                    type="text"
                    required
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="Subject"
                    className={`w-full rounded-lg border px-3.5 py-2.5 text-sm focus:outline-none ${cSubjErr ? "border-red-500 bg-red-50/40" : subject.trim() ? "border-emerald-500" : "border-[#E6D5CC]"}`}
                  />
                  {cSubjErr && <p className="mt-1.5 flex items-center gap-1.5 rounded-lg bg-[#FFF5F5] border border-[#F5C2C7] text-[#842029] px-3 py-1.5 text-xs font-medium shadow-sm"><span className="inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#842029] text-white text-[10px] font-bold">!</span><span>{cSubjErr}</span></p>}
                </div>
              </div>

              <textarea
                rows={4}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Write your message..."
                className={`w-full rounded-lg border px-3.5 py-2.5 text-sm focus:outline-none ${cMsgErr ? "border-red-500 bg-red-50/40" : message.trim() ? "border-emerald-500" : "border-[#E6D5CC]"}`}
              />
              {cMsgErr && <p className="mt-1.5 flex items-center gap-1.5 rounded-lg bg-[#FFF5F5] border border-[#F5C2C7] text-[#842029] px-3 py-1.5 text-xs font-medium shadow-sm">? {cMsgErr}</span></p>}
              <span className="hidden"
              />

              <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                <label className="text-xs font-medium text-[#6E5659] flex items-center gap-2">
                  <span>Spam Check: What is 5 + 3?</span>
                  <input
                    type="text"
                    required
                    value={captchaInput}
                    onChange={(e) => setCaptchaInput(e.target.value)}
                    className="w-16 rounded border border-[#E6D5CC] px-2 py-1 text-center text-sm"
                  />
                </label>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="rounded-full bg-[#4A0E17] text-[#FDFBF9] px-7 py-2.5 text-xs uppercase tracking-widest font-semibold hover:bg-[#6B1D2B] transition cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {isSubmitting ? "Sending..." : "Send Message"}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </main>
  );
}
