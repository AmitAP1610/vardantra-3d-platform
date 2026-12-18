'use client';

import { useState, type MouseEvent } from 'react';
import { Footprints, Hammer, Layers, RotateCcw, Ruler } from 'lucide-react';
import type { Unit3D } from './UnitPin';
import type { BuildableKind, CustomBlock, FloorTheme, WallTheme } from './ProceduralHouse';

interface Fast2DFloorPlanProps {
  units: Unit3D[];
  primaryColor: string;
  selectedUnitId: string | null;
  onSelectUnit: (unit: Unit3D) => void;
  showPricing?: boolean;
  customBlocks?: CustomBlock[];
  onToggleBlock?: (x: number, z: number, floor: 1 | 2) => void;
  activeBuildKind?: BuildableKind;
  onChangeBuildKind?: (kind: BuildableKind) => void;
  onClearBlocks?: () => void;
  floorTheme?: FloorTheme;
  wallTheme?: WallTheme;
  onWalkToRoom?: (unit: Unit3D, floor: 1 | 2) => void;
}

// House plan coordinates map X: [-5..5] (10m) and Z: [-4.8..3.8] (8.6m)
const PLAN_MIN_X = -5;
const PLAN_MAX_X = 5;
const PLAN_MIN_Z = -4.8;
const PLAN_MAX_Z = 3.8;
const PLAN_W = PLAN_MAX_X - PLAN_MIN_X; // 10m
const PLAN_H = PLAN_MAX_Z - PLAN_MIN_Z; // 8.6m

function toPctX(x: number) {
  return ((x - PLAN_MIN_X) / PLAN_W) * 100;
}

function toPctY(z: number) {
  return ((z - PLAN_MIN_Z) / PLAN_H) * 100;
}

const BLOCK_COLORS: Record<BuildableKind, string> = {
  wall: '#E2E8F0',
  pillar: '#94A3B8',
  lamp: '#FBBF24',
  planter: '#34D399',
};

export function Fast2DFloorPlan({
  units,
  primaryColor,
  selectedUnitId,
  onSelectUnit,
  showPricing = true,
  customBlocks = [],
  onToggleBlock,
  activeBuildKind = 'wall',
  onChangeBuildKind,
  onClearBlocks,
  floorTheme = 'oak',
  wallTheme = 'plaster',
  onWalkToRoom,
}: Fast2DFloorPlanProps) {
  const [planFloor, setPlanFloor] = useState<1 | 2>(1);
  const [measureMode, setMeasureMode] = useState(false);
  const [build2D, setBuild2D] = useState(false);
  const [measurePts, setMeasurePts] = useState<Array<{ x: number; z: number }>>([]);

  // Legacy tenant storefront simple 2D view (when showPricing is true)
  if (showPricing) {
    return (
      <div className="relative flex h-full w-full items-center justify-center overflow-hidden bg-[#090D16] p-6">
        <div className="relative h-[420px] w-full max-w-3xl rounded-2xl border border-slate-800 bg-[#111827]">
          <div
            className="pointer-events-none absolute inset-0 opacity-20"
            style={{
              backgroundImage:
                'linear-gradient(to right, #334155 1px, transparent 1px), linear-gradient(to bottom, #334155 1px, transparent 1px)',
              backgroundSize: '40px 40px',
            }}
          />
          {units.map((unit) => {
            const isSelected = unit.id === selectedUnitId;
            const leftPct = Math.min(88, Math.max(12, ((unit.pos_x + 9) / 18) * 100));
            const topPct = Math.min(85, Math.max(15, ((unit.pos_z + 7) / 14) * 100));
            const statusBg =
              unit.status === 'available'
                ? primaryColor
                : unit.status === 'hold'
                  ? '#F59E0B'
                  : unit.status === 'booked'
                    ? '#EF4444'
                    : '#64748B';

            return (
              <button
                key={unit.id}
                type="button"
                onClick={() => onSelectUnit(unit)}
                style={{
                  left: `${leftPct}%`,
                  top: `${topPct}%`,
                  borderColor: isSelected ? '#FFFFFF' : statusBg,
                  backgroundColor: isSelected ? 'rgba(255,255,255,0.14)' : 'rgba(9,13,22,0.9)',
                }}
                className="absolute -translate-x-1/2 -translate-y-1/2 rounded-xl border-2 px-3 py-2 text-left shadow-lg transition hover:scale-105"
              >
                <div className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full" style={{ backgroundColor: statusBg }} />
                  <span className="text-xs font-bold text-[#F8FAFC]">{unit.unit_code}</span>
                </div>
                <p className="mt-0.5 text-[11px] text-slate-300">{unit.label}</p>
                <p className="mt-0.5 text-[11px] font-semibold text-slate-200">
                  ₹{(unit.price_paise / 100).toLocaleString('en-IN')}
                </p>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  // Architectural 2D Floor Plan Studio
  const floorUnits = units.filter((u) => {
    const isUpper = u.pos_y > 2.0 || u.unit_code.startsWith('2F');
    return planFloor === 2 ? isUpper : !isUpper;
  });

  const activeUnit =
    floorUnits.find((u) => u.id === selectedUnitId) ?? floorUnits[0] ?? units[0] ?? null;

  const floorBlocks = customBlocks.filter((b) => b.floor === planFloor);

  function handleCanvasClick(e: MouseEvent<HTMLDivElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    const relX = (e.clientX - rect.left) / rect.width;
    const relY = (e.clientY - rect.top) / rect.height;
    const worldX = PLAN_MIN_X + relX * PLAN_W;
    const worldZ = PLAN_MIN_Z + relY * PLAN_H;

    if (measureMode) {
      setMeasurePts((prev) => {
        if (prev.length >= 2) return [{ x: worldX, z: worldZ }];
        return [...prev, { x: worldX, z: worldZ }];
      });
      return;
    }

    if (build2D && onToggleBlock) {
      const gx = Math.max(-4, Math.min(4, Math.round(worldX)));
      const gz = Math.max(-4, Math.min(3, Math.round(worldZ)));
      onToggleBlock(gx, gz, planFloor);
    }
  }

  const measuredMeters =
    measurePts.length === 2
      ? Math.hypot(measurePts[1].x - measurePts[0].x, measurePts[1].z - measurePts[0].z)
      : null;

  return (
    <div className="flex h-full w-full flex-col gap-4 overflow-y-auto bg-[#070B13] p-4 sm:p-6 lg:flex-row lg:items-center lg:justify-center">
      {/* Blueprint Canvas Card */}
      <div className="flex flex-1 flex-col items-center justify-center">
        {/* Blueprint Toolbar */}
        <div className="mb-3 flex flex-wrap items-center justify-center gap-2 rounded-2xl border border-white/10 bg-[#0F172A]/90 px-3 py-2 shadow-xl">
          <div className="flex rounded-xl border border-white/10 bg-[#090D16] p-0.5">
            {([1, 2] as const).map((fl) => (
              <button
                key={fl}
                type="button"
                onClick={() => {
                  setPlanFloor(fl);
                  setMeasurePts([]);
                }}
                className={`flex items-center gap-1.5 rounded-lg px-3 py-1 text-xs font-semibold transition ${
                  planFloor === fl
                    ? 'bg-[#00E5FF] text-[#090D16]'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                <Layers className="h-3.5 w-3.5" />
                <span>{fl === 1 ? '1F Ground' : '2F Loft'}</span>
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => {
              setMeasureMode((m) => !m);
              setBuild2D(false);
              setMeasurePts([]);
            }}
            className={`flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
              measureMode
                ? 'bg-[#00E5FF] text-[#090D16]'
                : 'bg-white/5 text-slate-300 hover:bg-white/10'
            }`}
          >
            <Ruler className="h-3.5 w-3.5" />
            <span>Measure</span>
          </button>

          {onToggleBlock && (
            <button
              type="button"
              onClick={() => {
                setBuild2D((b) => !b);
                setMeasureMode(false);
              }}
              className={`flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                build2D
                  ? 'bg-[#00E5FF] text-[#090D16]'
                  : 'bg-white/5 text-slate-300 hover:bg-white/10'
              }`}
            >
              <Hammer className="h-3.5 w-3.5" />
              <span>Edit Plan</span>
            </button>
          )}

          {build2D && onChangeBuildKind && (
            <div className="flex items-center gap-1">
              {(['wall', 'pillar', 'lamp', 'planter'] as BuildableKind[]).map((kind) => (
                <button
                  key={kind}
                  type="button"
                  onClick={() => onChangeBuildKind(kind)}
                  className={`rounded-lg px-2 py-1 text-[11px] capitalize ${
                    activeBuildKind === kind
                      ? 'border border-[#00E5FF] text-[#00E5FF]'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {kind}
                </button>
              ))}
              {customBlocks.length > 0 && onClearBlocks && (
                <button
                  type="button"
                  onClick={onClearBlocks}
                  className="ml-1 flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] text-slate-400 hover:text-white"
                >
                  <RotateCcw className="h-3 w-3" />
                  <span>Clear</span>
                </button>
              )}
            </div>
          )}
        </div>

        {/* Interactive Blueprint Surface */}
        <div className="relative w-full max-w-2xl rounded-2xl border border-[#00E5FF]/20 bg-[#0B1220] p-6 shadow-2xl">
          {/* Outer Dimension Labels */}
          <div className="mb-1.5 flex items-center justify-between text-[11px] font-mono text-slate-400">
            <span>WIDTH: 10.0 m (32.8 ft)</span>
            <span>{planFloor === 1 ? 'LEVEL 1 · GROUND FLOOR' : 'LEVEL 2 · UPPER LOFT'}</span>
            <span>DEPTH: 8.6 m (28.2 ft)</span>
          </div>

          <div
            onClick={handleCanvasClick}
            className={`relative aspect-[10/8.6] w-full overflow-hidden rounded-xl border-2 border-slate-300/60 bg-[#09101D] ${
              measureMode || build2D ? 'cursor-crosshair' : 'cursor-default'
            }`}
          >
            {/* 1m Blueprint Grid */}
            <div
              className="pointer-events-none absolute inset-0 opacity-25"
              style={{
                backgroundImage:
                  'linear-gradient(to right, rgba(0,229,255,0.22) 1px, transparent 1px), linear-gradient(to bottom, rgba(0,229,255,0.22) 1px, transparent 1px)',
                backgroundSize: '10% 11.628%',
              }}
            />

            {/* Architectural SVG Floorplan Linework */}
            <svg
              viewBox="0 0 100 86"
              className="pointer-events-none absolute inset-0 h-full w-full"
              preserveAspectRatio="none"
            >
              {planFloor === 1 ? (
                <>
                  {/* Center interior divider wall */}
                  <line x1="50" y1="0" x2="50" y2="44" stroke="#CBD5E1" strokeWidth="1.4" />
                  {/* Front entrance doorway opening & door swing arc */}
                  <line x1="43" y1="85.5" x2="57" y2="85.5" stroke="#09101D" strokeWidth="3" />
                  <line x1="43" y1="85" x2="43" y2="72" stroke="#00E5FF" strokeWidth="0.9" />
                  <path
                    d="M 43 72 A 13 13 0 0 1 56 85"
                    fill="none"
                    stroke="#00E5FF"
                    strokeDasharray="1.8 1.5"
                    strokeWidth="0.7"
                  />
                  {/* Sofa & coffee table outline */}
                  <rect x="13" y="65" width="26" height="9" rx="1" fill="none" stroke="#64748B" strokeWidth="0.7" />
                  <circle cx="25" cy="56" r="5.5" fill="none" stroke="#64748B" strokeWidth="0.7" />
                  {/* Kitchen counter, island & dining */}
                  <rect x="53" y="4" width="42" height="7" fill="none" stroke="#64748B" strokeWidth="0.7" />
                  <rect x="60" y="21" width="25" height="9" rx="1" fill="none" stroke="#64748B" strokeWidth="0.7" />
                  <rect x="63" y="57" width="18" height="11" rx="1" fill="none" stroke="#64748B" strokeWidth="0.7" />
                  {/* Staircase treads */}
                  <rect x="81" y="19" width="14" height="33" fill="rgba(0,229,255,0.06)" stroke="#00E5FF" strokeWidth="0.7" />
                  {[23, 27, 31, 35, 39, 43, 47].map((y) => (
                    <line key={y} x1="81" y1={y} x2="95" y2={y} stroke="#00E5FF" strokeWidth="0.45" opacity="0.7" />
                  ))}
                  <text x="88" y="37" fill="#00E5FF" fontSize="3.4" textAnchor="middle" fontFamily="monospace">
                    UP ↑
                  </text>
                </>
              ) : (
                <>
                  {/* Open-to-below stairwell void */}
                  <rect
                    x="51.5"
                    y="19"
                    width="47"
                    height="33"
                    fill="rgba(148,163,184,0.08)"
                    stroke="#64748B"
                    strokeDasharray="2 1.5"
                    strokeWidth="0.8"
                  />
                  <line x1="51.5" y1="19" x2="98.5" y2="52" stroke="#475569" strokeWidth="0.5" />
                  <line x1="98.5" y1="19" x2="51.5" y2="52" stroke="#475569" strokeWidth="0.5" />
                  <text x="75" y="36.5" fill="#94A3B8" fontSize="3.2" textAnchor="middle" fontFamily="monospace">
                    OPEN TO BELOW
                  </text>
                  {/* Bed outline */}
                  <rect x="14" y="13" width="20" height="23" rx="1" fill="none" stroke="#64748B" strokeWidth="0.7" />
                  {/* Study desk outline */}
                  <rect x="15" y="67" width="19" height="8" rx="1" fill="none" stroke="#64748B" strokeWidth="0.7" />
                </>
              )}

              {/* Measurement Ruler Line */}
              {measurePts.length === 2 && (
                <>
                  <line
                    x1={toPctX(measurePts[0].x)}
                    y1={toPctY(measurePts[0].z) * 0.86}
                    x2={toPctX(measurePts[1].x)}
                    y2={toPctY(measurePts[1].z) * 0.86}
                    stroke="#00E5FF"
                    strokeWidth="1.2"
                    strokeDasharray="2 1.5"
                  />
                  <circle
                    cx={toPctX(measurePts[0].x)}
                    cy={toPctY(measurePts[0].z) * 0.86}
                    r="1.4"
                    fill="#00E5FF"
                  />
                  <circle
                    cx={toPctX(measurePts[1].x)}
                    cy={toPctY(measurePts[1].z) * 0.86}
                    r="1.4"
                    fill="#00E5FF"
                  />
                </>
              )}
              {measurePts.length === 1 && (
                <circle
                  cx={toPctX(measurePts[0].x)}
                  cy={toPctY(measurePts[0].z) * 0.86}
                  r="1.4"
                  fill="#00E5FF"
                />
              )}
            </svg>

            {/* Synced Custom Placed Blocks */}
            {floorBlocks.map((b) => (
              <div
                key={b.id}
                style={{
                  left: `${toPctX(b.x)}%`,
                  top: `${toPctY(b.z)}%`,
                  backgroundColor: BLOCK_COLORS[b.kind],
                }}
                title={`${b.kind} (${b.x}, ${b.z})`}
                className="pointer-events-none absolute h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-sm border border-black/40 shadow"
              />
            ))}

            {/* Clickable Room Zone Badges */}
            {floorUnits.map((unit) => {
              const isSelected = unit.id === activeUnit?.id;
              const areaSqm = (unit.scale_x * unit.scale_z).toFixed(1);
              return (
                <button
                  key={unit.id}
                  type="button"
                  onClick={(e) => {
                    if (measureMode || build2D) return;
                    e.stopPropagation();
                    onSelectUnit(unit);
                  }}
                  style={{
                    left: `${Math.min(82, Math.max(18, toPctX(unit.pos_x)))}%`,
                    top: `${Math.min(82, Math.max(18, toPctY(unit.pos_z)))}%`,
                    borderColor: isSelected ? '#FFFFFF' : primaryColor,
                    backgroundColor: isSelected ? 'rgba(0, 229, 255, 0.16)' : 'rgba(9, 13, 22, 0.88)',
                  }}
                  className="absolute -translate-x-1/2 -translate-y-1/2 rounded-xl border px-3 py-2 text-left shadow-lg transition hover:scale-105"
                >
                  <div className="flex items-center gap-1.5">
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: primaryColor }}
                    />
                    <span className="text-xs font-bold text-[#F8FAFC]">{unit.label}</span>
                  </div>
                  <p className="mt-0.5 font-mono text-[10px] text-slate-300">
                    {unit.scale_x}m × {unit.scale_z}m · {areaSqm} m²
                  </p>
                </button>
              );
            })}
          </div>

          {/* Ruler Result or Hint */}
          <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
            {measureMode ? (
              <span className="text-[#00E5FF]">
                {measuredMeters !== null
                  ? `Measured: ${measuredMeters.toFixed(2)} m (${(measuredMeters * 3.28084).toFixed(1)} ft) — click to measure again`
                  : measurePts.length === 1
                    ? 'Click second point on the plan to measure distance...'
                    : 'Click two points on the plan to measure distance.'}
              </span>
            ) : build2D ? (
              <span className="text-[#00E5FF]">
                Click anywhere on the grid to place/remove a {activeBuildKind} (synced with 3D).
              </span>
            ) : (
              <span>Click any room to inspect dimensions or jump into 3D Walk mode.</span>
            )}
          </div>
        </div>
      </div>

      {/* Room & Floor Inspector Panel */}
      {activeUnit && (
        <aside className="w-full max-w-sm rounded-2xl border border-white/10 bg-[#0F172A]/90 p-5 text-[#F8FAFC] shadow-2xl lg:w-80">
          <p className="text-[11px] font-semibold uppercase tracking-widest text-[#00E5FF]">
            {activeUnit.unit_code}
          </p>
          <h3 className="mt-1 text-xl font-bold">{activeUnit.label}</h3>

          <div className="mt-4 grid grid-cols-2 gap-2.5">
            <div className="rounded-xl border border-white/10 bg-[#090D16] p-3">
              <p className="text-[10px] uppercase tracking-wider text-slate-400">Dimensions</p>
              <p className="mt-1 font-mono text-sm font-semibold">
                {activeUnit.scale_x}m × {activeUnit.scale_z}m
              </p>
            </div>
            <div className="rounded-xl border border-white/10 bg-[#090D16] p-3">
              <p className="text-[10px] uppercase tracking-wider text-slate-400">Floor Area</p>
              <p className="mt-1 font-mono text-sm font-semibold">
                {(activeUnit.scale_x * activeUnit.scale_z).toFixed(1)} m²
              </p>
            </div>
            <div className="rounded-xl border border-white/10 bg-[#090D16] p-3">
              <p className="text-[10px] uppercase tracking-wider text-slate-400">Floor Finish</p>
              <p className="mt-1 text-sm font-semibold capitalize">{floorTheme}</p>
            </div>
            <div className="rounded-xl border border-white/10 bg-[#090D16] p-3">
              <p className="text-[10px] uppercase tracking-wider text-slate-400">Wall Finish</p>
              <p className="mt-1 text-sm font-semibold capitalize">{wallTheme}</p>
            </div>
          </div>

          <div className="mt-4 rounded-xl border border-white/10 bg-[#090D16] p-3 text-xs text-slate-300">
            <div className="flex justify-between">
              <span className="text-slate-400">Total Building Footprint</span>
              <span className="font-mono font-semibold">145 m² (1,560 sq ft)</span>
            </div>
            <div className="mt-1.5 flex justify-between">
              <span className="text-slate-400">Ceiling Height</span>
              <span className="font-mono font-semibold">2.8 m (9.2 ft)</span>
            </div>
          </div>

          {onWalkToRoom && (
            <button
              type="button"
              onClick={() => onWalkToRoom(activeUnit, planFloor)}
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-[#00E5FF] py-2.5 text-xs font-bold uppercase tracking-wider text-[#090D16] transition hover:opacity-90"
            >
              <Footprints className="h-4 w-4" />
              <span>Walk Here in 3D</span>
            </button>
          )}
        </aside>
      )}
    </div>
  );
}
