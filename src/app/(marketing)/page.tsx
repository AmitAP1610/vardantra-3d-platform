import Link from 'next/link';
import { BRAND } from '@/lib/brand';

export default function MarketingHomePage() {
  return (
    <main className="min-h-screen bg-slate-950 text-white">
      <div className="mx-auto flex max-w-5xl flex-col items-center justify-center px-6 py-28 text-center">
        <span className="rounded-full border border-indigo-500/30 bg-indigo-500/10 px-4 py-1 text-xs font-medium text-indigo-300">
          {BRAND.name} Spatial Commerce
        </span>
        <h1 className="mt-6 text-4xl font-bold tracking-tight sm:text-6xl">
          Interactive 3D Floor Plans for Modern Venues
        </h1>
        <p className="mt-4 max-w-2xl text-base text-slate-400 sm:text-lg">
          {BRAND.tagline}. Built for restaurants, real estate, boutique hotels, and retail malls.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-4">
          <Link
            href="/demo"
            className="rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white hover:bg-indigo-500"
          >
            Launch Live Pitch Demo
          </Link>
          <Link
            href="/login"
            className="rounded-xl border border-slate-700 px-6 py-3 text-sm font-semibold text-slate-200 hover:bg-slate-900"
          >
            Client Admin Login
          </Link>
        </div>
      </div>
    </main>
  );
}
