'use client';

import type { UnitItem } from './UnitPin';

interface Fast2DFloorPlanProps {
  units: UnitItem[];
  accentColor: string;
  selectedUnitId: string | null;
  onSelectUnit: (unit: UnitItem) => void;
}

export function Fast2DFloorPlan({
  units,
  accentColor,
  selectedUnitId,
  onSelectUnit,
}: Fast2DFloorPlanProps) {
  return (
    <div className="flex h-full w-full items-center justify-center bg-slate-950 p-6">
      <div className="grid w-full max-w-2xl grid-cols-2 gap-4 sm:grid-cols-3">
        {units.map((unit) => {
          const isSelected = unit.id === selectedUnitId;
          return (
            <button
              key={unit.id}
              type="button"
              onClick={() => onSelectUnit(unit)}
              className="flex flex-col items-start rounded-xl border p-4 text-left transition"
              style={{
                borderColor: isSelected ? accentColor : '#334155',
                backgroundColor: isSelected ? 'rgba(99, 102, 241, 0.15)' : '#0f172a',
              }}
            >
              <span className="text-sm font-semibold text-white">{unit.label}</span>
              <span className="mt-1 text-xs capitalize text-slate-400">{unit.status}</span>
              <span className="mt-2 text-sm font-medium text-slate-200">
                ₹{unit.price.toLocaleString('en-IN')}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
