'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import { Environment, OrbitControls, Sky } from '@react-three/drei';
import * as THREE from 'three';
import { FloorMesh } from './FloorMesh';
import { UnitPin, type Unit3D } from './UnitPin';
import { NeighborhoodEnvironment } from './NeighborhoodEnvironment';

export type CameraMode = 'homes' | 'rooftop' | 'street';

export interface FloorItem {
  id: string;
  name: string;
  level_order: number;
  glb_url?: string | null;
}

interface FloorPlanSceneProps {
  units: Unit3D[];
  primaryColor: string;
  selectedUnitId: string | null;
  onSelectUnit: (unit: Unit3D) => void;
  glbUrl?: string | null;
  floors?: FloorItem[];
  activeFloorId?: string | null;
  onSelectFloor?: (floorId: string) => void;
  showUnitPins?: boolean;
  overlaySlot?: ReactNode;
}

const CAMERA_PRESETS: Record<CameraMode, [number, number, number]> = {
  homes: [14, 10, 14],
  rooftop: [0, 20, 6],
  street: [0, 3, 16],
};

function CameraRig({ mode }: { mode: CameraMode }) {
  const { camera, invalidate } = useThree();

  useEffect(() => {
    const targetPos = CAMERA_PRESETS[mode];
    camera.position.lerp(new THREE.Vector3(...targetPos), 1);
    camera.lookAt(0, 0, 0);
    invalidate();
  }, [mode, camera, invalidate]);

  return (
    <OrbitControls
      makeDefault
      enableDamping
      dampingFactor={0.08}
      maxPolarAngle={Math.PI / 2.08}
      minDistance={4}
      maxDistance={36}
      onChange={() => invalidate()}
    />
  );
}

export function FloorPlanScene({
  units,
  primaryColor,
  selectedUnitId,
  onSelectUnit,
  glbUrl,
  floors,
  activeFloorId,
  onSelectFloor,
  showUnitPins = true,
  overlaySlot,
}: FloorPlanSceneProps) {
  const [cameraMode, setCameraMode] = useState<CameraMode>('homes');

  return (
    <div className="relative h-full w-full bg-[#0B0F17]">
      {/* Top Camera Mode Tabs */}
      <div className="absolute left-1/2 top-4 z-10 flex -translate-x-1/2 gap-1 rounded-full border border-white/10 bg-[#0B0F17]/85 p-1 shadow-xl backdrop-blur-md">
        {(['homes', 'rooftop', 'street'] as CameraMode[]).map((mode) => {
          const active = cameraMode === mode;
          return (
            <button
              key={mode}
              type="button"
              onClick={() => setCameraMode(mode)}
              className="rounded-full px-4 py-1.5 text-[11px] font-semibold uppercase tracking-wider transition"
              style={{
                backgroundColor: active ? primaryColor : 'transparent',
                color: active ? '#0B0F17' : '#F8FAFC',
              }}
            >
              {mode}
            </button>
          );
        })}
      </div>

      <Canvas
        frameloop="always"
        dpr={[1, 2]}
        camera={{ position: [14, 10, 14], fov: 40 }}
        shadows
      >
        <fog attach="fog" args={['#141B29', 26, 72]} />
        <Sky sunPosition={[100, 28, 80]} turbidity={4} rayleigh={0.85} />
        <hemisphereLight args={['#CFE2FF', '#2A2520', 0.85]} />
        <directionalLight
          position={[18, 26, 14]}
          intensity={2.2}
          color="#FFF4E0"
          castShadow
          shadow-mapSize-width={2048}
          shadow-mapSize-height={2048}
        />
        <Environment preset="city" />
        <NeighborhoodEnvironment />
        <FloorMesh glbUrl={glbUrl} />
        {showUnitPins &&
          units.map((unit) => (
            <UnitPin
              key={unit.id}
              unit={unit}
              primaryColor={primaryColor}
              isSelected={unit.id === selectedUnitId}
              onSelect={onSelectUnit}
            />
          ))}
        <CameraRig mode={cameraMode} />
      </Canvas>

      {/* Right-Rail Building / Floor Selector */}
      {floors && floors.length > 0 && onSelectFloor && (
        <div className="absolute right-4 top-1/2 z-10 flex -translate-y-1/2 flex-col gap-1.5 rounded-2xl border border-white/10 bg-[#0B0F17]/85 p-2 shadow-xl backdrop-blur-md">
          {floors.map((floor) => {
            const active = floor.id === activeFloorId;
            return (
              <button
                key={floor.id}
                type="button"
                onClick={() => onSelectFloor(floor.id)}
                className="rounded-xl px-3 py-2 text-xs font-semibold transition"
                style={{
                  backgroundColor: active ? primaryColor : 'transparent',
                  color: active ? '#0B0F17' : '#F8FAFC',
                }}
              >
                {floor.name}
              </button>
            );
          })}
        </div>
      )}

      {overlaySlot}
    </div>
  );
}
