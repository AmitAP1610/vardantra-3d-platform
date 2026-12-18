'use client';

import type { Unit3D } from './UnitPin';

interface Fast2DFloorPlanProps {
  units: Unit3D[];
  primaryColor: string;
  selectedUnitId: string | null;
  onSelectUnit: (unit: Unit3D) => void;
  showPricing?: boolean;
}

export function Fast2DFloorPlan({
  units,
  primaryColor,
  selectedUnitId,
  onSelectUnit,
  showPricing = true,
}: Fast2DFloorPlanProps) {
  return (
    <div className="relative flex h-full w-full items-center justify-center overflow-hidden bg-[#090D16] p-6">
      <div className="relative h-[440px] w-full max-w-3xl rounded-2xl border border-slate-800 bg-[#111827]">
        {/* Architectural 2D grid */}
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

          const statusBg = showPricing
            ? unit.status === 'available'
              ? primaryColor
              : unit.status === 'hold'
                ? '#F59E0B'
                : unit.status === 'booked'
                  ? '#EF4444'
                  : '#64748B'
            : primaryColor;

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
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: statusBg }}
                />
                <span className="text-xs font-bold text-[#F8FAFC]">{unit.unit_code}</span>
              </div>
              <p className="mt-0.5 text-[11px] text-slate-300">{unit.label}</p>
              {showPricing ? (
                <p className="mt-0.5 text-[11px] font-semibold text-slate-200">
                  ₹{(unit.price_paise / 100).toLocaleString('en-IN')}
                </p>
              ) : (
                <p className="mt-0.5 text-[11px] text-slate-400">
                  {unit.scale_x}m × {unit.scale_z}m zone
                </p>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
