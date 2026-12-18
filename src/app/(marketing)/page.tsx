import Link from 'next/link';
import { VARDANTRA_BRAND } from '@/lib/brand';

export default function MarketingHomePage() {
  return (
    <main className="min-h-screen bg-[#0B0F17] text-[#F8FAFC]">
      <div className="mx-auto flex max-w-5xl flex-col items-center justify-center px-6 py-28 text-center">
        <span className="rounded-full border border-[#D4AF37]/35 bg-[#D4AF37]/10 px-4 py-1 text-xs font-semibold uppercase tracking-widest text-[#D4AF37]">
          {VARDANTRA_BRAND.name} · 3D Real Estate
        </span>
        <h1 className="mt-6 text-4xl font-bold tracking-tight sm:text-6xl">
          Interactive 3D Buildings &amp; Property Explorers
        </h1>
        <p className="mt-4 max-w-2xl text-base text-slate-400 sm:text-lg">
          Let buyers orbit towers, inspect sunlit interiors, compare floor plans, and book private viewings in real time.
        </p>

        <div className="mt-9 flex flex-wrap justify-center gap-4">
          <Link
            href="/demo"
            className="rounded-xl bg-[#D4AF37] px-6 py-3 text-sm font-semibold text-[#0B0F17] transition hover:opacity-90"
          >
            Explore 3D Buildings
          </Link>
          <Link
            href="/login"
            className="rounded-xl border border-white/15 bg-[#121824] px-6 py-3 text-sm font-semibold text-[#F8FAFC] transition hover:border-[#D4AF37]"
          >
            Admin Console
          </Link>
        </div>
      </div>
    </main>
  );
}
