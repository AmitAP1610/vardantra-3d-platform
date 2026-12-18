'use client';

import { use, useState } from 'react';
import { INDUSTRY_PRESETS } from '@/lib/presets';
import { FloorPlanScene } from '@/components/three/FloorPlanScene';
import { Fast2DFloorPlan } from '@/components/three/Fast2DFloorPlan';
import { UnitActionDrawer } from '@/components/booking/UnitActionDrawer';
import type { UnitItem } from '@/components/three/UnitPin';

export default function TenantPublicPage({
  params,
}: {
  params: Promise<{ tenant: string }>;
}) {
  const { tenant } = use(params);
  const [use2D, setUse2D] = useState(false);
  const [selectedUnit, setSelectedUnit] = useState<UnitItem | null>(null);

  const preset = INDUSTRY_PRESETS.restaurant;

  return (
    <div className="flex h-screen flex-col bg-slate-950 text-white">
      <header className="flex items-center justify-between border-b border-slate-800 px-6 py-3">
        <div>
          <h1 className="text-base font-semibold capitalize">{tenant}</h1>
          <p className="text-xs text-slate-400">Interactive 3D Floor Plan</p>
        </div>
        <button
          type="button"
          onClick={() => setUse2D((prev) => !prev)}
          className="rounded-lg border border-slate-700 px-3 py-1.5 text-xs font-medium hover:bg-slate-900"
        >
          {use2D ? 'Switch to 3D' : 'Fast 2D Mode'}
        </button>
      </header>

      <div className="relative flex-1">
        {use2D ? (
          <Fast2DFloorPlan
            units={preset.sampleUnits}
            accentColor={preset.defaultAccent}
            selectedUnitId={selectedUnit?.id ?? null}
            onSelectUnit={setSelectedUnit}
          />
        ) : (
          <FloorPlanScene
            units={preset.sampleUnits}
            accentColor={preset.defaultAccent}
            selectedUnitId={selectedUnit?.id ?? null}
            onSelectUnit={setSelectedUnit}
          />
        )}
      </div>

      <UnitActionDrawer
        unit={selectedUnit}
        tenantSlug={tenant}
        accentColor={preset.defaultAccent}
        onClose={() => setSelectedUnit(null)}
      />
    </div>
  );
}
