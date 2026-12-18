'use client';

import { useState } from 'react';
import { useThree } from '@react-three/fiber';

export interface Unit3D {
  id: string;
  unit_code: string;
  label: string;
  status: 'available' | 'hold' | 'booked' | 'sold';
  price_paise: number;
  deposit_paise: number;
  pos_x: number;
  pos_y: number;
  pos_z: number;
  scale_x: number;
  scale_z: number;
  capacity: number;
  specs: Record<string, unknown>;
  image_url?: string | null;
}

interface UnitPinProps {
  unit: Unit3D;
  primaryColor: string;
  isSelected: boolean;
  onSelect: (unit: Unit3D) => void;
}

export function UnitPin({ unit, primaryColor, isSelected, onSelect }: UnitPinProps) {
  const [hovered, setHovered] = useState(false);
  const { invalidate } = useThree();

  const statusColor =
    unit.status === 'available'
      ? primaryColor
      : unit.status === 'hold'
        ? '#F59E0B'
        : unit.status === 'booked'
          ? '#EF4444'
          : '#64748B';

  const displayColor = isSelected ? '#FFFFFF' : statusColor;
  const height = Math.max(0.5, unit.pos_y * 2);

  return (
    <mesh
      position={[unit.pos_x, unit.pos_y, unit.pos_z]}
      scale={hovered || isSelected ? [1.06, 1.08, 1.06] : [1, 1, 1]}
      castShadow
      receiveShadow
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
        document.body.style.cursor = 'pointer';
        invalidate();
      }}
      onPointerOut={(e) => {
        e.stopPropagation();
        setHovered(false);
        document.body.style.cursor = 'auto';
        invalidate();
      }}
      onClick={(e) => {
        e.stopPropagation();
        onSelect(unit);
        invalidate();
      }}
    >
      <boxGeometry args={[unit.scale_x, height, unit.scale_z]} />
      <meshStandardMaterial
        color={displayColor}
        emissive={hovered || isSelected ? primaryColor : '#000000'}
        emissiveIntensity={hovered || isSelected ? 0.35 : 0}
        roughness={0.35}
        metalness={0.15}
      />
    </mesh>
  );
}
