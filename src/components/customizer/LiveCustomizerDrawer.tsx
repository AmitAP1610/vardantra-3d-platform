'use client';

import { useState } from 'react';
import { INDUSTRY_PRESETS, type IndustryPresetKey } from '@/lib/presets';
import { VARDANTRA_BRAND } from '@/lib/brand';
import type { Unit3D } from '@/components/three/UnitPin';
import { ChevronRight, Copy, Check, Sliders, Upload } from 'lucide-react';

interface LiveCustomizerDrawerProps {
  preset: IndustryPresetKey;
  brandName: string;
  accentColor: string;
  logoPreviewUrl: string | null;
  viewMode: 'customer' | 'admin_preview';
  units: Unit3D[];
  onChangePreset: (preset: IndustryPresetKey) => void;
  onChangeBrandName: (name: string) => void;
  onChangeAccentColor: (color: string) => void;
  onChangeLogoPreview: (url: string | null) => void;
  onChangeViewMode: (mode: 'customer' | 'admin_preview') => void;
  onUpdateUnit: (unitId: string, patch: Partial<Unit3D>) => void;
}

export function LiveCustomizerDrawer({
  preset,
  brandName,
  accentColor,
  logoPreviewUrl,
  viewMode,
  units,
  onChangePreset,
  onChangeBrandName,
  onChangeAccentColor,
  onChangeLogoPreview,
  onChangeViewMode,
  onUpdateUnit,
}: LiveCustomizerDrawerProps) {
  const [collapsed, setCollapsed] = useState(false);
  const [copied, setCopied] = useState(false);

  const shareUrl = `https://demo.${VARDANTRA_BRAND.rootDomain}/?preset=${preset}&brand=${encodeURIComponent(brandName)}&color=${encodeURIComponent(accentColor)}`;

  if (collapsed) {
    return (
      <button
        type="button"
        onClick={() => setCollapsed(false)}
        className="fixed right-4 top-20 z-30 flex items-center gap-2 rounded-xl border border-slate-700 bg-[#111827] px-3 py-2 text-xs font-semibold text-[#F8FAFC] shadow-lg hover:border-[#00E5FF]"
      >
        <Sliders className="h-4 w-4 text-[#00E5FF]" />
        <span>Customizer</span>
      </button>
    );
  }

  return (
    <aside className="flex h-full w-full max-w-xs flex-col overflow-y-auto border-l border-slate-800 bg-[#111827] p-5 text-[#F8FAFC]">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-sm font-semibold">
          <Sliders className="h-4 w-4 text-[#00E5FF]" />
          <span>Live Pitch Customizer</span>
        </div>
        <button
          type="button"
          onClick={() => setCollapsed(true)}
          aria-label="Collapse customizer"
          className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>

      {/* View Mode Toggle */}
      <div className="mt-4 grid grid-cols-2 gap-1 rounded-lg border border-slate-800 bg-[#090D16] p-1">
        <button
          type="button"
          onClick={() => onChangeViewMode('customer')}
          className={`rounded-md py-1.5 text-xs font-medium transition ${
            viewMode === 'customer'
              ? 'bg-[#00E5FF] text-[#090D16]'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          Customer View
        </button>
        <button
          type="button"
          onClick={() => onChangeViewMode('admin_preview')}
          className={`rounded-md py-1.5 text-xs font-medium transition ${
            viewMode === 'admin_preview'
              ? 'bg-[#00E5FF] text-[#090D16]'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          Client Admin
        </button>
      </div>

      <div className="mt-5 space-y-4">
        <div>
          <label className="block text-xs font-medium text-slate-400">Industry Preset</label>
          <select
            value={preset}
            onChange={(e) => onChangePreset(e.target.value as IndustryPresetKey)}
            className="mt-1 w-full rounded-lg border border-slate-700 bg-[#090D16] px-3 py-2 text-sm text-[#F8FAFC]"
          >
            {Object.values(INDUSTRY_PRESETS).map((item) => (
              <option key={item.key} value={item.key}>
                {item.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-400">Business Name</label>
          <input
            type="text"
            value={brandName}
            onChange={(e) => onChangeBrandName(e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-700 bg-[#090D16] px-3 py-2 text-sm text-[#F8FAFC]"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-400">Brand Accent Color</label>
          <div className="mt-1 flex items-center gap-2">
            <input
              type="color"
              value={accentColor}
              onChange={(e) => onChangeAccentColor(e.target.value)}
              className="h-9 w-12 cursor-pointer rounded border border-slate-700 bg-[#090D16]"
            />
            <span className="font-mono text-xs text-slate-300">{accentColor}</span>
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-400">Logo Preview</label>
          <label className="mt-1 flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-slate-700 bg-[#090D16] px-3 py-2 text-xs text-slate-300 hover:border-[#00E5FF]">
            <Upload className="h-3.5 w-3.5 text-[#00E5FF]" />
            <span>{logoPreviewUrl ? 'Change Logo' : 'Upload Logo (Preview)'}</span>
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) {
                  onChangeLogoPreview(URL.createObjectURL(file));
                }
              }}
            />
          </label>
        </div>

        {viewMode === 'admin_preview' && (
          <div className="space-y-2 border-t border-slate-800 pt-4">
            <p className="text-xs font-semibold text-[#00E5FF]">Live Unit Editor</p>
            {units.map((u) => (
              <div
                key={u.id}
                className="rounded-lg border border-slate-800 bg-[#090D16] p-2.5 text-xs"
              >
                <div className="flex items-center justify-between font-medium">
                  <span>{u.unit_code}</span>
                  <select
                    value={u.status}
                    onChange={(e) =>
                      onUpdateUnit(u.id, {
                        status: e.target.value as Unit3D['status'],
                      })
                    }
                    className="rounded border border-slate-700 bg-[#111827] px-1.5 py-0.5 text-[11px]"
                  >
                    <option value="available">available</option>
                    <option value="hold">hold</option>
                    <option value="booked">booked</option>
                    <option value="sold">sold</option>
                  </select>
                </div>
                <div className="mt-1.5 flex items-center gap-2">
                  <span className="text-slate-400">₹</span>
                  <input
                    type="number"
                    value={Math.round(u.price_paise / 100)}
                    onChange={(e) =>
                      onUpdateUnit(u.id, {
                        price_paise: Math.max(0, Number(e.target.value) || 0) * 100,
                      })
                    }
                    className="w-full rounded border border-slate-700 bg-[#111827] px-2 py-0.5 text-xs"
                  />
                </div>
              </div>
            ))}
          </div>
        )}

        <button
          type="button"
          onClick={() => {
            if (navigator.clipboard) {
              navigator.clipboard.writeText(shareUrl);
              setCopied(true);
              setTimeout(() => setCopied(false), 2000);
            }
          }}
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#00E5FF] px-3 py-2 text-xs font-semibold text-[#090D16] transition hover:opacity-90"
        >
          {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
          <span>{copied ? 'Link Copied!' : 'Copy Shareable Link'}</span>
        </button>
      </div>
    </aside>
  );
}
