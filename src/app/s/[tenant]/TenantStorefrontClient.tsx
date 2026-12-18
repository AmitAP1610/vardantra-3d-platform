'use client';

import { useState } from 'react';
import Link from 'next/link';
import { FloorPlanScene, type FloorItem } from '@/components/three/FloorPlanScene';
import { Fast2DFloorPlan } from '@/components/three/Fast2DFloorPlan';
import { UnitActionDrawer } from '@/components/booking/UnitActionDrawer';
import type { Unit3D } from '@/components/three/UnitPin';

interface TenantStorefrontClientProps {
  tenant: {
    id: string;
    slug: string;
    name: string;
    primary_color: string;
    bg_color: string;
    text_color: string;
    whatsapp_number: string | null;
  };
  floors: FloorItem[];
  units: Unit3D[];
}

export function TenantStorefrontClient({
  tenant,
  floors,
  units,
}: TenantStorefrontClientProps) {
  const [use2D, setUse2D] = useState(false);
  const [activeFloorId, setActiveFloorId] = useState<string | null>(
    floors[0]?.id ?? null
  );
  const [selectedUnit, setSelectedUnit] = useState<Unit3D | null>(null);

  const activeFloor = floors.find((f) => f.id === activeFloorId) ?? floors[0];

  return (
    <div
      className="flex h-screen flex-col"
      style={{ backgroundColor: tenant.bg_color, color: tenant.text_color }}
    >
      <header className="flex items-center justify-between border-b border-slate-800 px-6 py-3">
        <div>
          <h1 className="text-base font-semibold">{tenant.name}</h1>
          <p className="text-xs opacity-70">Interactive 3D Floor Plan</p>
        </div>
        <button
          type="button"
          onClick={() => setUse2D((prev) => !prev)}
          className="rounded-lg border border-slate-700 px-3 py-1.5 text-xs font-medium hover:border-slate-500"
        >
          {use2D ? '3D View' : '3D / 2D Fast Mode'}
        </button>
      </header>

      <div className="relative flex-1 overflow-hidden">
        {use2D ? (
          <Fast2DFloorPlan
            units={units}
            primaryColor={tenant.primary_color}
            selectedUnitId={selectedUnit?.id ?? null}
            onSelectUnit={setSelectedUnit}
          />
        ) : (
          <FloorPlanScene
            units={units}
            primaryColor={tenant.primary_color}
            selectedUnitId={selectedUnit?.id ?? null}
            onSelectUnit={setSelectedUnit}
            glbUrl={activeFloor?.glb_url}
            floors={floors}
            activeFloorId={activeFloorId}
            onSelectFloor={setActiveFloorId}
          />
        )}
      </div>

      <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-800 px-6 py-2.5 text-[11px] opacity-75">
        <span>Powered by VARDANTRA</span>
        <div className="flex gap-4">
          <Link href={`/s/${tenant.slug}/privacy`}>Privacy</Link>
          <Link href={`/s/${tenant.slug}/terms`}>Terms</Link>
          <Link href={`/s/${tenant.slug}/refund`}>Refund</Link>
          <Link href={`/s/${tenant.slug}/shipping`}>Shipping</Link>
        </div>
      </footer>

      <UnitActionDrawer
        unit={selectedUnit}
        tenantId={tenant.id}
        tenantSlug={tenant.slug}
        tenantName={tenant.name}
        primaryColor={tenant.primary_color}
        whatsappNumber={tenant.whatsapp_number}
        onClose={() => setSelectedUnit(null)}
      />
    </div>
  );
}
