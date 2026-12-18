'use client';

import { useState } from 'react';
import { INDUSTRY_PRESETS, type IndustryPresetKey } from '@/lib/presets';
import { FloorPlanScene } from '@/components/three/FloorPlanScene';
import { Fast2DFloorPlan } from '@/components/three/Fast2DFloorPlan';
import { LiveCustomizerDrawer } from '@/components/customizer/LiveCustomizerDrawer';
import { UnitActionDrawer } from '@/components/booking/UnitActionDrawer';
import type { UnitItem } from '@/components/three/UnitPin';

export default function DemoPage() {
  const [preset, setPreset] = useState<IndustryPresetKey>('restaurant');
  const [brandName, setBrandName] = useState('Demo Venue');
  const [accentColor, setAccentColor] = useState<string>(INDUSTRY_PRESETS.restaurant.defaultAccent);
  const [use2D, setUse2D] = useState(false);
  const [selectedUnit, setSelectedUnit] = useState<UnitItem | null>(null);

  const currentPreset = INDUSTRY_PRESETS[preset];

  return (
    <div className="flex h-screen flex-col bg-slate-950 text-white">
      <header className="flex items-center justify-between border-b border-slate-800 px-6 py-3">
        <div>
          <h1 className="text-base font-semibold">{brandName}</h1>
          <p className="text-xs text-slate-400">{currentPreset.label} · Live Pitch Mode</p>
        </div>
        <button
          type="button"
          onClick={() => setUse2D((prev) => !prev)}
          className="rounded-lg border border-slate-700 px-3 py-1.5 text-xs font-medium hover:bg-slate-900"
        >
          {use2D ? 'Switch to 3D' : 'Fast 2D Mode'}
        </button>
      </header>

      <div className="flex flex-1 overflow-hidden">
        <div className="relative flex-1">
          {use2D ? (
            <Fast2DFloorPlan
              units={currentPreset.sampleUnits}
              accentColor={accentColor}
              selectedUnitId={selectedUnit?.id ?? null}
              onSelectUnit={setSelectedUnit}
            />
          ) : (
            <FloorPlanScene
              units={currentPreset.sampleUnits}
              accentColor={accentColor}
              selectedUnitId={selectedUnit?.id ?? null}
              onSelectUnit={setSelectedUnit}
            />
          )}
        </div>

        <LiveCustomizerDrawer
          preset={preset}
          brandName={brandName}
          accentColor={accentColor}
          onChangePreset={(next) => {
            setPreset(next);
            setAccentColor(INDUSTRY_PRESETS[next].defaultAccent);
            setSelectedUnit(null);
          }}
          onChangeBrandName={setBrandName}
          onChangeAccentColor={setAccentColor}
        />
      </div>

      <UnitActionDrawer
        unit={selectedUnit}
        tenantSlug="demo"
        accentColor={accentColor}
        onClose={() => setSelectedUnit(null)}
      />
    </div>
  );
}
