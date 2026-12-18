'use client';

import { Suspense, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { FloorPlanScene } from '@/components/three/FloorPlanScene';
import { Fast2DFloorPlan } from '@/components/three/Fast2DFloorPlan';
import { INDUSTRY_PRESETS } from '@/lib/presets';
import type { Unit3D } from '@/components/three/UnitPin';

const REAL_ESTATE_SPACES = [
  {
    id: 'office',
    name: 'L4 · Tower',
    level_order: 4,
    glb_url: '/models/office_building.glb',
    subtitle: 'Exterior & Commercial Tower',
  },
  {
    id: 'loft',
    name: 'L3 · Loft',
    level_order: 3,
    glb_url: '/models/loft_office.glb',
    subtitle: 'Open-Plan Loft & Terrace',
  },
  {
    id: 'interior',
    name: 'L2 · Suite',
    level_order: 2,
    glb_url: '/models/interior_20.glb',
    subtitle: 'Furnished Residence Interior',
  },
];

function DemoContent() {
  const searchParams = useSearchParams();
  const [brandName] = useState(
    searchParams.get('brand') ?? 'Kestrel Wharf'
  );
  const [accentColor] = useState<string>(
    searchParams.get('color') ?? '#D4AF37'
  );
  const [use2D, setUse2D] = useState(false);
  const [activeFloorId, setActiveFloorId] = useState<string>('office');
  const [selectedUnit, setSelectedUnit] = useState<Unit3D | null>(
    INDUSTRY_PRESETS.real_estate.sampleUnits[0]
  );
  const [detailOpen, setDetailOpen] = useState(false);
  const [bookingSent, setBookingSent] = useState(false);

  const units = INDUSTRY_PRESETS.real_estate.sampleUnits;
  const activeSpace =
    REAL_ESTATE_SPACES.find((f) => f.id === activeFloorId) ?? REAL_ESTATE_SPACES[0];

  return (
    <div className="relative flex h-screen flex-col overflow-hidden bg-[#0B0F17] text-[#F8FAFC]">
      {/* Minimal Floating Top Bar (Kestrel Wharf style) */}
      <header className="pointer-events-none absolute inset-x-0 top-0 z-20 flex items-center justify-between px-6 py-4">
        <div className="pointer-events-auto flex items-center gap-2 rounded-full border border-white/10 bg-[#0B0F17]/80 px-4 py-1.5 backdrop-blur-md">
          <span
            className="h-2 w-2 rounded-full"
            style={{ backgroundColor: accentColor }}
          />
          <span className="text-xs font-semibold uppercase tracking-widest">
            {brandName}
          </span>
        </div>

        <div className="pointer-events-auto flex items-center gap-2">
          <button
            type="button"
            onClick={() => setUse2D((prev) => !prev)}
            className="rounded-full border border-white/15 bg-[#0B0F17]/80 px-4 py-1.5 text-xs font-medium text-[#F8FAFC] backdrop-blur-md transition hover:border-[#D4AF37]"
          >
            {use2D ? '3D View' : '2D Plan'}
          </button>
          <button
            type="button"
            onClick={() => {
              setDetailOpen(true);
              setBookingSent(false);
            }}
            style={{ backgroundColor: accentColor, color: '#0B0F17' }}
            className="rounded-full px-4 py-1.5 text-xs font-semibold uppercase tracking-wider transition hover:opacity-90"
          >
            Contact
          </button>
        </div>
      </header>

      {/* Full-Bleed 3D / 2D Viewport */}
      <div className="relative flex-1 overflow-hidden">
        {use2D ? (
          <Fast2DFloorPlan
            units={units}
            primaryColor={accentColor}
            selectedUnitId={selectedUnit?.id ?? null}
            onSelectUnit={(u) => {
              setSelectedUnit(u);
              setDetailOpen(true);
            }}
          />
        ) : (
          <FloorPlanScene
            units={units}
            primaryColor={accentColor}
            selectedUnitId={selectedUnit?.id ?? null}
            onSelectUnit={(u) => {
              setSelectedUnit(u);
              setDetailOpen(true);
            }}
            glbUrl={activeSpace.glb_url}
            floors={REAL_ESTATE_SPACES}
            activeFloorId={activeFloorId}
            onSelectFloor={setActiveFloorId}
            showUnitPins={false}
          />
        )}

        {/* Bottom-Left Hero Stats Card (Kestrel Wharf pattern) */}
        <div className="pointer-events-auto absolute bottom-6 left-6 z-20 max-w-xs rounded-2xl border border-white/10 bg-[#0B0F17]/85 p-5 shadow-2xl backdrop-blur-md">
          <h2 className="text-2xl font-bold tracking-tight">{brandName}</h2>
          <p className="mt-1 text-xs text-slate-400">
            {activeSpace.subtitle}
          </p>

          <div className="mt-4 grid grid-cols-3 gap-3 border-t border-white/10 pt-3 text-center">
            <div>
              <p className="text-sm font-bold">32</p>
              <p className="text-[10px] uppercase tracking-wider text-slate-400">Homes</p>
            </div>
            <div>
              <p className="text-sm font-bold">5,260</p>
              <p className="text-[10px] uppercase tracking-wider text-slate-400">Rooftop</p>
            </div>
            <div>
              <p className="text-sm font-bold">1,101</p>
              <p className="text-[10px] uppercase tracking-wider text-slate-400">Largest</p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setDetailOpen(true)}
            style={{ backgroundColor: accentColor, color: '#0B0F17' }}
            className="mt-4 w-full rounded-xl py-2 text-xs font-bold uppercase tracking-wider transition hover:opacity-90"
          >
            Pick a Home
          </button>
        </div>

        {/* Bottom-Center Quick-Bar */}
        {selectedUnit && (
          <div className="pointer-events-auto absolute bottom-6 left-1/2 z-20 hidden -translate-x-1/2 items-center gap-4 rounded-full border border-white/10 bg-[#0B0F17]/90 px-5 py-2.5 shadow-2xl backdrop-blur-md md:flex">
            <div>
              <p className="text-xs font-bold">{selectedUnit.unit_code} · {selectedUnit.label}</p>
              <p className="text-[11px] text-slate-400">
                ₹{(selectedUnit.price_paise / 100).toLocaleString('en-IN')}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setActiveFloorId('interior')}
              className="rounded-full border border-white/15 px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-wider hover:border-[#D4AF37]"
            >
              Walk Inside
            </button>
            <button
              type="button"
              onClick={() => {
                setDetailOpen(true);
                setBookingSent(false);
              }}
              style={{ backgroundColor: accentColor, color: '#0B0F17' }}
              className="rounded-full px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-wider"
            >
              Book a Call
            </button>
          </div>
        )}

        {/* Unit Detail Side Panel */}
        {detailOpen && selectedUnit && (
          <aside className="pointer-events-auto absolute inset-y-4 right-4 z-30 flex w-80 flex-col justify-between rounded-2xl border border-white/10 bg-[#0B0F17]/95 p-5 shadow-2xl backdrop-blur-md">
            <div>
              <div className="flex items-center justify-between">
                <span
                  className="text-xs font-bold uppercase tracking-wider"
                  style={{ color: accentColor }}
                >
                  {selectedUnit.unit_code}
                </span>
                <button
                  type="button"
                  onClick={() => setDetailOpen(false)}
                  className="text-xs text-slate-400 hover:text-white"
                >
                  Close
                </button>
              </div>
              <h3 className="mt-1 text-lg font-bold">{selectedUnit.label}</h3>
              <p className="mt-1 text-xs capitalize text-slate-400">
                Status: {selectedUnit.status} · Capacity: {selectedUnit.capacity}
              </p>
              <p className="mt-3 text-xl font-bold">
                ₹{(selectedUnit.price_paise / 100).toLocaleString('en-IN')}
              </p>

              <div className="mt-4 space-y-2 border-t border-white/10 pt-4 text-xs text-slate-300">
                <p>Select Space:</p>
                <div className="flex flex-wrap gap-1.5">
                  {units.map((u) => (
                    <button
                      key={u.id}
                      type="button"
                      onClick={() => setSelectedUnit(u)}
                      className="rounded-lg border px-2.5 py-1 text-xs"
                      style={{
                        borderColor: u.id === selectedUnit.id ? accentColor : 'rgba(255,255,255,0.15)',
                      }}
                    >
                      {u.unit_code}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <button
                type="button"
                onClick={() => setActiveFloorId('interior')}
                className="w-full rounded-xl border border-white/15 py-2.5 text-xs font-semibold uppercase tracking-wider hover:border-[#D4AF37]"
              >
                Walk Inside (3D Interior)
              </button>
              <button
                type="button"
                onClick={() => setBookingSent(true)}
                style={{ backgroundColor: accentColor, color: '#0B0F17' }}
                className="w-full rounded-xl py-2.5 text-xs font-bold uppercase tracking-wider"
              >
                {bookingSent ? 'Call Request Sent ✓' : 'Book a Call'}
              </button>
            </div>
          </aside>
        )}
      </div>
    </div>
  );
}

export default function DemoPage() {
  return (
    <Suspense
      fallback={
        <div className="flex h-screen items-center justify-center bg-[#0B0F17] text-sm text-slate-400">
          Loading 3D Real Estate Explorer...
        </div>
      }
    >
      <DemoContent />
    </Suspense>
  );
}
