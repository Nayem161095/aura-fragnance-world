import Link from "next/link";

export default function Footer() {
  return (
    <footer
      id="about"
      className="bg-[#3E2A1F] text-[#FFF6E8] border-t-2 border-[#D9A870]/50 px-6 py-16"
    >
      <div className="max-w-7xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 pb-12 border-b border-[#A0673A]/40">
        <div>
          <h3 className="font-serif text-2xl font-semibold text-[#D9A870] mb-3">
            Aura Fragrance World
          </h3>
          <p className="text-sm text-[#F4D9B6]/85 leading-relaxed mb-5">
            Premium perfume house curating authentic Men, Women, Child,
            Alcoholic, and 100% Non-Alcoholic Attar collections across
            Bangladesh.
          </p>
          <Link
            href="/login"
            className="inline-block bg-[#D9A870] text-[#3E2A1F] px-5 py-2.5 rounded-full text-xs uppercase tracking-[0.14em] font-bold hover:bg-[#F4D9B6] transition"
          >
            Sign In to Account
          </Link>
        </div>

        <div>
          <h4 className="text-xs uppercase tracking-[0.2em] text-[#D9A870] font-semibold mb-4">
            Explore
          </h4>
          <ul className="space-y-2.5 text-sm text-[#F4D9B6]/85">
            <li><Link href="/" className="hover:text-[#D9A870]">Home</Link></li>
            <li><Link href="/#collections" className="hover:text-[#D9A870]">Collections (Men / Women / Child)</Link></li>
            <li><Link href="/#categories" className="hover:text-[#D9A870]">Alcoholic &amp; Non-Alcoholic</Link></li>
            <li><Link href="/#shop" className="hover:text-[#D9A870]">Shop All Perfumes</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-xs uppercase tracking-[0.2em] text-[#D9A870] font-semibold mb-4">
            Contact Us
          </h4>
          <ul className="space-y-2.5 text-sm text-[#F4D9B6]/85">
            <li>Dhaka, Bangladesh</li>
            <li>Email: support@aurafragranceworld.com</li>
            <li>Hours: Sat – Thu, 10:00 AM – 8:00 PM</li>
            <li>
              <Link href="/register" className="text-[#D9A870] underline">
                Create Customer Profile
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="text-xs uppercase tracking-[0.2em] text-[#D9A870] font-semibold mb-4">
            Follow Us
          </h4>
          <div className="grid grid-cols-2 gap-2.5 text-xs font-semibold">
            {["Facebook", "Instagram", "WhatsApp", "Twitter (X)"].map((s) => (
              <a
                key={s}
                href="#"
                className="border border-[#A0673A] text-[#F4D9B6] px-3 py-2 rounded-full text-center hover:bg-[#D9A870] hover:text-[#3E2A1F] hover:border-[#D9A870] transition"
              >
                {s}
              </a>
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto pt-6 flex flex-wrap items-center justify-between gap-4 text-xs text-[#F4D9B6]/65">
        <p>© 2026 Aura Fragrance World. All rights reserved.</p>
        <p>Privacy Policy · Terms &amp; Conditions · Return Policy</p>
      </div>
    </footer>
  );
}