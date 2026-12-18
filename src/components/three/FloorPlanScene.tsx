'use client';

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type ComponentRef,
  type MutableRefObject,
  type ReactNode,
} from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, OrbitControls, Sky, Stars } from '@react-three/drei';
import * as THREE from 'three';
import { FloorMesh } from './FloorMesh';
import { UnitPin, type Unit3D } from './UnitPin';
import { NeighborhoodEnvironment } from './NeighborhoodEnvironment';
import {
  ProceduralHouse,
  type BuildableKind,
  type CustomBlock,
  type CutawayMode,
  type FloorTheme,
  type WallTheme,
} from './ProceduralHouse';
import {
  WalkSimulationRig,
  type WalkInputState,
  type WalkPerspective,
  type WalkSpawnPoint,
} from './WalkSimulationRig';

export type CameraMode = 'exterior' | 'aerial' | 'street' | 'interior';
export type NavigationMode = 'orbit' | 'walk';
export type TimeOfDay = 'day' | 'golden' | 'night';

export type { WalkInputState, WalkPerspective, WalkSpawnPoint };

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
  navigationMode?: NavigationMode;
  timeOfDay?: TimeOfDay;
  cutawayMode?: CutawayMode;
  visibleFloor?: 'all' | 1 | 2;
  buildMode?: boolean;
  activeBuildKind?: BuildableKind;
  customBlocks?: CustomBlock[];
  onToggleBlock?: (x: number, z: number, floor: 1 | 2) => void;
  walkInputRef?: MutableRefObject<WalkInputState>;
  hideBuiltInFloorRail?: boolean;
  cameraMode?: CameraMode;
  onChangeCameraMode?: (mode: CameraMode) => void;
  hideBuiltInCameraTabs?: boolean;
  walkPerspective?: WalkPerspective;
  walkFlyMode?: boolean;
  walkSpawnPoint?: WalkSpawnPoint;
  pointerLockRequestSeq?: number;
  onPointerLockChange?: (locked: boolean) => void;
  targetSpan?: number;
  floorTheme?: FloorTheme;
  wallTheme?: WallTheme;
}

const CAMERA_PRESETS: Record<
  CameraMode,
  { pos: [number, number, number]; target: [number, number, number] }
> = {
  exterior: { pos: [14, 9.5, 14], target: [0, 1.5, 0] },
  aerial: { pos: [0.5, 22, 9], target: [0, 0, 0] },
  street: { pos: [1.5, 2.6, 15], target: [0, 2.0, 0] },
  interior: { pos: [-1.5, 2.2, 2.8], target: [0.5, 1.4, -1.5] },
};

const DEFAULT_SPAWN: WalkSpawnPoint = {
  position: [0, 0, 9.5],
  yaw: 0,
  seq: 0,
};

const LIGHTING_CONFIG: Record<
  TimeOfDay,
  {
    bg: string;
    fog: string;
    sunPos: [number, number, number];
    hemiSky: string;
    hemiGround: string;
    hemiIntensity: number;
    dirColor: string;
    dirIntensity: number;
    turbidity: number;
    rayleigh: number;
  }
> = {
  day: {
    bg: '#101827',
    fog: '#141B29',
    sunPos: [80, 38, 60],
    hemiSky: '#CFE2FF',
    hemiGround: '#2A2520',
    hemiIntensity: 0.9,
    dirColor: '#FFF7E8',
    dirIntensity: 2.3,
    turbidity: 4,
    rayleigh: 0.85,
  },
  golden: {
    bg: '#1B1622',
    fog: '#231926',
    sunPos: [75, 8, -45],
    hemiSky: '#FDBA74',
    hemiGround: '#271E2E',
    hemiIntensity: 0.75,
    dirColor: '#FFAA5C',
    dirIntensity: 1.9,
    turbidity: 10,
    rayleigh: 2.5,
  },
  night: {
    bg: '#060A12',
    fog: '#070B14',
    sunPos: [-40, -10, -40],
    hemiSky: '#3B5998',
    hemiGround: '#0F172A',
    hemiIntensity: 0.35,
    dirColor: '#93C5FD',
    dirIntensity: 0.5,
    turbidity: 2,
    rayleigh: 0.2,
  },
};

function OrbitRig({
  mode,
  enabled,
}: {
  mode: CameraMode;
  enabled: boolean;
}) {
  const controlsRef = useRef<ComponentRef<typeof OrbitControls>>(null);
  const { camera, invalidate } = useThree();
  const isAnimatingRef = useRef(false);
  const goalPos = useMemo(() => new THREE.Vector3(), []);
  const goalTarget = useMemo(() => new THREE.Vector3(), []);

  useEffect(() => {
    if (!enabled) return;
    const preset = CAMERA_PRESETS[mode];
    goalPos.set(...preset.pos);
    goalTarget.set(...preset.target);
    isAnimatingRef.current = true;
    invalidate();
  }, [mode, enabled, goalPos, goalTarget, invalidate]);

  useFrame((_, delta) => {
    if (!enabled || !isAnimatingRef.current) return;
    const step = 1 - Math.exp(-6.5 * delta);
    camera.position.lerp(goalPos, step);
    if (controlsRef.current) {
      controlsRef.current.target.lerp(goalTarget, step);
      controlsRef.current.update();
    }
    if (camera.position.distanceTo(goalPos) < 0.06) {
      camera.position.copy(goalPos);
      if (controlsRef.current) {
        controlsRef.current.target.copy(goalTarget);
        controlsRef.current.update();
      }
      isAnimatingRef.current = false;
    }
    invalidate();
  });

  if (!enabled) return null;

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enableDamping
      dampingFactor={0.08}
      maxPolarAngle={Math.PI / 2.04}
      minDistance={2.5}
      maxDistance={42}
      onStart={() => {
        isAnimatingRef.current = false;
      }}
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
  navigationMode = 'orbit',
  timeOfDay = 'day',
  cutawayMode = 'auto',
  visibleFloor = 'all',
  buildMode = false,
  activeBuildKind = 'wall',
  customBlocks = [],
  onToggleBlock,
  walkInputRef,
  hideBuiltInFloorRail = false,
  cameraMode: controlledCameraMode,
  onChangeCameraMode,
  hideBuiltInCameraTabs = false,
  walkPerspective = 'third',
  walkFlyMode = false,
  walkSpawnPoint = DEFAULT_SPAWN,
  pointerLockRequestSeq = 0,
  onPointerLockChange,
  targetSpan = 14,
  floorTheme = 'oak',
  wallTheme = 'plaster',
}: FloorPlanSceneProps) {
  const [internalCameraMode, setInternalCameraMode] = useState<CameraMode>('exterior');
  const cameraMode = controlledCameraMode ?? internalCameraMode;
  const setCameraMode = onChangeCameraMode ?? setInternalCameraMode;

  const buildingGroupRef = useRef<THREE.Group | null>(null);
  const walkerPosRef = useRef(new THREE.Vector3(...walkSpawnPoint.position));

  const light = LIGHTING_CONFIG[timeOfDay];
  const isNight = timeOfDay === 'night';
  const isProceduralHouse = glbUrl === '__procedural_house__';

  const effectiveCutaway: CutawayMode =
    navigationMode === 'walk' && walkPerspective === 'first' && cutawayMode === 'auto'
      ? 'full'
      : cutawayMode;

  return (
    <div className="relative h-full w-full" style={{ backgroundColor: light.bg }}>
      {/* Top Camera Preset Tabs (Orbit mode) */}
      {!hideBuiltInCameraTabs && navigationMode === 'orbit' && (
        <div className="absolute left-1/2 top-4 z-10 flex -translate-x-1/2 gap-1 rounded-full border border-white/10 bg-[#0B0F17]/85 p-1 shadow-xl backdrop-blur-md">
          {(['exterior', 'aerial', 'street', 'interior'] as CameraMode[]).map((mode) => {
            const active = cameraMode === mode;
            return (
              <button
                key={mode}
                type="button"
                onClick={() => setCameraMode(mode)}
                className="rounded-full px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-wider transition"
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
      )}

      <Canvas
        frameloop="demand"
        dpr={[1, 2]}
        camera={{ position: [12, 12, 12], fov: 44 }}
        shadows
      >
        <fog attach="fog" args={[light.fog, 30, 82]} />
        {isNight ? (
          <Stars radius={65} depth={30} count={1800} factor={3} fade speed={0.5} />
        ) : (
          <Sky
            sunPosition={light.sunPos}
            turbidity={light.turbidity}
            rayleigh={light.rayleigh}
          />
        )}
        <hemisphereLight
          args={[light.hemiSky, light.hemiGround, light.hemiIntensity]}
        />
        <directionalLight
          position={[18, 26, 14]}
          intensity={light.dirIntensity}
          color={light.dirColor}
          castShadow
          shadow-mapSize-width={2048}
          shadow-mapSize-height={2048}
        />
        <Environment preset={isNight ? 'night' : 'city'} />
        <NeighborhoodEnvironment isNight={isNight} accentColor={primaryColor} />

        {/* All building geometry lives inside buildingGroupRef so walk collision & stair climb work for EVERY building */}
        <group ref={buildingGroupRef}>
          {isProceduralHouse ? (
            <ProceduralHouse
              cutawayMode={effectiveCutaway}
              visibleFloor={visibleFloor}
              isNight={isNight}
              accentColor={primaryColor}
              buildMode={buildMode}
              activeBuildKind={activeBuildKind}
              customBlocks={customBlocks}
              onToggleBlock={onToggleBlock ?? (() => {})}
              walkerPositionRef={walkerPosRef}
              floorTheme={floorTheme}
              wallTheme={wallTheme}
            />
          ) : (
            <FloorMesh glbUrl={glbUrl} targetSpan={targetSpan} />
          )}
        </group>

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

        <OrbitRig mode={cameraMode} enabled={navigationMode === 'orbit'} />
        <WalkSimulationRig
          enabled={navigationMode === 'walk'}
          perspective={walkPerspective}
          flyMode={walkFlyMode}
          accentColor={primaryColor}
          buildingGroupRef={buildingGroupRef}
          walkerPosRef={walkerPosRef}
          walkInputRef={walkInputRef}
          spawnPoint={walkSpawnPoint}
          pointerLockRequestSeq={pointerLockRequestSeq}
          onPointerLockChange={onPointerLockChange}
        />
      </Canvas>

      {/* Right-Rail Building / Space Selector */}
      {!hideBuiltInFloorRail && floors && floors.length > 0 && onSelectFloor && (
        <div className="absolute right-4 top-1/2 z-10 flex -translate-y-1/2 flex-col gap-1.5 rounded-2xl border border-white/10 bg-[#0B0F17]/85 p-2 shadow-xl backdrop-blur-md">
          {floors.map((floor) => {
            const active = floor.id === activeFloorId;
            return (
              <button
                key={floor.id}
                type="button"
                onClick={() => onSelectFloor(floor.id)}
                className="rounded-xl px-3 py-2 text-left text-xs font-semibold transition"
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
