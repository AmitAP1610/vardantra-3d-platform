import Link from 'next/link';
import { Compass, Footprints, Layers, SunMoon } from 'lucide-react';
import { VARDANTRA_BRAND } from '@/lib/brand';

const HIGHLIGHTS = [
  {
    icon: Compass,
    title: 'Orbit & Views',
    desc: 'Smoothly switch between exterior, aerial, street-level, and interior perspectives.',
  },
  {
    icon: Footprints,
    title: 'Walk Around & Inside',
    desc: 'Move freely around buildings and across floors using WASD keys, drag-to-look, or on-screen controls.',
  },
  {
    icon: Layers,
    title: 'Smart Wall Cutaways',
    desc: 'Camera-facing walls drop away automatically as you orbit so every room stays clear.',
  },
  {
    icon: SunMoon,
    title: 'Day / Night & Build',
    desc: 'Switch sun lighting from daylight to nightfall with glowing lamps and interactive block placement.',
  },
];

export default function MarketingHomePage() {
  return (
    <main className="min-h-screen bg-[#090D16] text-[#F8FAFC]">
      <div className="mx-auto flex max-w-5xl flex-col items-center justify-center px-6 py-24 text-center">
        <span className="rounded-full border border-[#00E5FF]/35 bg-[#00E5FF]/10 px-4 py-1 text-xs font-semibold uppercase tracking-widest text-[#00E5FF]">
          {VARDANTRA_BRAND.name} · 3D Architecture Explorer
        </span>
        <h1 className="mt-6 text-4xl font-bold tracking-tight sm:text-6xl">
          Build &amp; Move Around 3D Spaces
        </h1>
        <p className="mt-4 max-w-2xl text-base text-slate-400 sm:text-lg">
          Explore interactive 3D buildings, walk through multi-floor interiors, inspect smart wall cutaways, and move freely around every structure.
        </p>

        <div className="mt-9 flex flex-wrap justify-center gap-4">
          <Link
            href="/demo"
            className="rounded-xl bg-[#00E5FF] px-7 py-3.5 text-sm font-bold text-[#090D16] shadow-lg shadow-[#00E5FF]/20 transition hover:opacity-90"
          >
            Enter 3D Building Explorer
          </Link>
        </div>

        <div className="mt-16 grid w-full gap-4 text-left sm:grid-cols-2 lg:grid-cols-4">
          {HIGHLIGHTS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="rounded-2xl border border-slate-800 bg-[#111827]/70 p-5"
              >
                <Icon className="h-5 w-5 text-[#00E5FF]" />
                <h2 className="mt-3 text-sm font-semibold">{item.title}</h2>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                  {item.desc}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </main>
  );
}
