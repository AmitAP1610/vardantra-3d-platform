'use client';

import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { FloorMesh } from './FloorMesh';
import { UnitPin, type UnitItem } from './UnitPin';

interface FloorPlanSceneProps {
  units: UnitItem[];
  accentColor: string;
  selectedUnitId: string | null;
  onSelectUnit: (unit: UnitItem) => void;
  glbUrl?: string;
}

export function FloorPlanScene({
  units,
  accentColor,
  selectedUnitId,
  onSelectUnit,
  glbUrl,
}: FloorPlanSceneProps) {
  return (
    <div className="h-full w-full bg-slate-950">
      <Canvas
        frameloop="demand"
        camera={{ position: [0, 8, 10], fov: 45 }}
        shadows
      >
        <ambientLight intensity={0.7} />
        <directionalLight position={[5, 10, 5]} intensity={1.1} castShadow />
        <FloorMesh glbUrl={glbUrl} />
        {units.map((unit) => (
          <UnitPin
            key={unit.id}
            unit={unit}
            accentColor={accentColor}
            isSelected={unit.id === selectedUnitId}
            onSelect={onSelectUnit}
          />
        ))}
        <OrbitControls makeDefault maxPolarAngle={Math.PI / 2.2} />
      </Canvas>
    </div>
  );
}
