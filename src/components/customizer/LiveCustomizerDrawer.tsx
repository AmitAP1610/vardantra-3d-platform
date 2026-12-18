'use client';

import { INDUSTRY_PRESETS, type IndustryPresetKey } from '@/lib/presets';
import { Share2, Sliders } from 'lucide-react';

interface LiveCustomizerDrawerProps {
  preset: IndustryPresetKey;
  brandName: string;
  accentColor: string;
  onChangePreset: (preset: IndustryPresetKey) => void;
  onChangeBrandName: (name: string) => void;
  onChangeAccentColor: (color: string) => void;
}

export function LiveCustomizerDrawer({
  preset,
  brandName,
  accentColor,
  onChangePreset,
  onChangeBrandName,
  onChangeAccentColor,
}: LiveCustomizerDrawerProps) {
  const shareUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}/demo?preset=${preset}&brand=${encodeURIComponent(brandName)}&color=${encodeURIComponent(accentColor)}`
      : '';

  return (
    <aside className="w-full max-w-xs border-l border-slate-800 bg-slate-900 p-5 text-white">
      <div className="flex items-center gap-2 text-sm font-semibold">
        <Sliders className="h-4 w-4 text-indigo-400" />
        <span>Live Pitch Customizer</span>
      </div>

      <div className="mt-5 space-y-4">
        <div>
          <label className="block text-xs font-medium text-slate-400">Industry Preset</label>
          <select
            value={preset}
            onChange={(e) => onChangePreset(e.target.value as IndustryPresetKey)}
            className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
          >
            {Object.values(INDUSTRY_PRESETS).map((item) => (
              <option key={item.key} value={item.key}>
                {item.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-400">Client Brand Name</label>
          <input
            type="text"
            value={brandName}
            onChange={(e) => onChangeBrandName(e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-400">Accent Color</label>
          <div className="mt-1 flex items-center gap-2">
            <input
              type="color"
              value={accentColor}
              onChange={(e) => onChangeAccentColor(e.target.value)}
              className="h-9 w-12 cursor-pointer rounded border border-slate-700 bg-slate-950"
            />
            <span className="text-xs font-mono text-slate-300">{accentColor}</span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            if (shareUrl && navigator.clipboard) {
              navigator.clipboard.writeText(shareUrl);
            }
          }}
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 px-3 py-2 text-sm font-medium hover:bg-indigo-500"
        >
          <Share2 className="h-4 w-4" />
          <span>Copy Pitch Link</span>
        </button>
      </div>
    </aside>
  );
}
