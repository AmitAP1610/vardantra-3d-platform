'use client';

export interface UnitItem {
  id: string;
  label: string;
  status: 'available' | 'reserved' | 'occupied';
  price: number;
  position: [number, number, number];
  size: [number, number, number];
}

interface UnitPinProps {
  unit: UnitItem;
  accentColor: string;
  isSelected: boolean;
  onSelect: (unit: UnitItem) => void;
}

export function UnitPin({ unit, accentColor, isSelected, onSelect }: UnitPinProps) {
  const color =
    unit.status === 'occupied'
      ? '#EF4444'
      : unit.status === 'reserved'
        ? '#F59E0B'
        : isSelected
          ? '#FFFFFF'
          : accentColor;

  return (
    <mesh
      position={unit.position}
      castShadow
      receiveShadow
      onClick={(e) => {
        e.stopPropagation();
        onSelect(unit);
      }}
    >
      <boxGeometry args={unit.size} />
      <meshStandardMaterial color={color} />
    </mesh>
  );
}
