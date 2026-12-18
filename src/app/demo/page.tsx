'use client';

import { Suspense, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Box,
  Compass,
  Eye,
  Feather,
  Footprints,
  Hammer,
  Lock,
  Moon,
  Palette,
  RotateCcw,
  Sun,
  User,
} from 'lucide-react';
import {
  FloorPlanScene,
  type CameraMode,
  type NavigationMode,
  type TimeOfDay,
  type WalkInputState,
  type WalkPerspective,
  type WalkSpawnPoint,
} from '@/components/three/FloorPlanScene';
import { Fast2DFloorPlan } from '@/components/three/Fast2DFloorPlan';
import type {
  BuildableKind,
  CustomBlock,
  CutawayMode,
  FloorTheme,
  WallTheme,
} from '@/components/three/ProceduralHouse';
import type { Unit3D } from '@/components/three/UnitPin';

interface BuildingSpace {
  id: string;
  name: string;
  level_order: number;
  glb_url: string;
  targetSpan: number;
  spawns: {
    front: [number, number, number];
    inside: [number, number, number];
    upper: [number, number, number];
  };
}

const BUILDING_SPACES: BuildingSpace[] = [
  {
    id: 'house',
    name: 'House',
    level_order: 1,
    glb_url: '__procedural_house__',
    targetSpan: 12,
    spawns: {
      front: [0, 0, 8.5],
      inside: [-1.5, 0.1, 1.8],
      upper: [-1.5, 3.05, 0.5],
    },
  },
  {
    id: 'office',
    name: 'Tower',
    level_order: 2,
    glb_url: '/models/office_building.glb',
    targetSpan: 16,
    spawns: {
      front: [0, 0, 11.5],
      inside: [0, 0.2, 2.5],
      upper: [0, 6.5, 8.5],
    },
  },
  {
    id: 'loft',
    name: 'Loft',
    level_order: 3,
    glb_url: '/models/loft_office.glb',
    targetSpan: 14,
    spawns: {
      front: [0, 0, 10.0],
      inside: [0, 0.2, 2.0],
      upper: [0, 4.0, 5.5],
    },
  },
  {
    id: 'interior',
    name: 'Suite',
    level_order: 4,
    glb_url: '/models/interior_20.glb',
    targetSpan: 12,
    spawns: {
      front: [0, 0, 8.5],
      inside: [0, 0.2, 1.8],
      upper: [0, 3.2, 4.0],
    },
  },
];

const HOUSE_ZONES: Unit3D[] = [
  {
    id: 'zone-living',
    unit_code: '1F · Living',
    label: 'Living Lounge',
    status: 'available',
    price_paise: 0,
    deposit_paise: 0,
    pos_x: -2.4,
    pos_y: 0.4,
    pos_z: 1.5,
    scale_x: 5.0,
    scale_z: 4.5,
    capacity: 6,
    specs: {},
  },
  {
    id: 'zone-kitchen',
    unit_code: '1F · Kitchen',
    label: 'Kitchen & Dining',
    status: 'available',
    price_paise: 0,
    deposit_paise: 0,
    pos_x: 2.3,
    pos_y: 0.4,
    pos_z: -1.8,
    scale_x: 4.8,
    scale_z: 4.6,
    capacity: 6,
    specs: {},
  },
  {
    id: 'zone-entry',
    unit_code: '1F · Entry',
    label: 'Stairwell & Entry',
    status: 'available',
    price_paise: 0,
    deposit_paise: 0,
    pos_x: 2.4,
    pos_y: 0.4,
    pos_z: 2.1,
    scale_x: 4.8,
    scale_z: 3.4,
    capacity: 4,
    specs: {},
  },
  {
    id: 'zone-bedroom',
    unit_code: '2F · Bedroom',
    label: 'Primary Bedroom',
    status: 'available',
    price_paise: 0,
    deposit_paise: 0,
    pos_x: -2.5,
    pos_y: 3.2,
    pos_z: -2.1,
    scale_x: 5.0,
    scale_z: 4.6,
    capacity: 2,
    specs: {},
  },
  {
    id: 'zone-study',
    unit_code: '2F · Study',
    label: 'Study & Mezzanine',
    status: 'available',
    price_paise: 0,
    deposit_paise: 0,
    pos_x: -2.5,
    pos_y: 3.2,
    pos_z: 2.1,
    scale_x: 5.0,
    scale_z: 3.8,
    capacity: 2,
    specs: {},
  },
];

const FLOOR_THEMES: Array<{ id: FloorTheme; label: string; swatch: string }> = [
  { id: 'oak', label: 'Oak', swatch: '#C6976A' },
  { id: 'walnut', label: 'Walnut', swatch: '#6B442C' },
  { id: 'marble', label: 'Marble', swatch: '#F1F5F9' },
  { id: 'slate', label: 'Slate', swatch: '#64748B' },
];

const WALL_THEMES: Array<{ id: WallTheme; label: string; swatch: string }> = [
  { id: 'plaster', label: 'Plaster', swatch: '#EDEAE4' },
  { id: 'brick', label: 'Brick', swatch: '#9E6254' },
  { id: 'charcoal', label: 'Charcoal', swatch: '#334155' },
];

const STORAGE_KEY = 'vardantra_house_blocks_v1';
const ACCENT = '#00E5FF';

function DemoContent() {
  const [activeSpaceId, setActiveSpaceId] = useState<string>('house');
  const [navigationMode, setNavigationMode] = useState<NavigationMode>('orbit');
  const [cameraMode, setCameraMode] = useState<CameraMode>('exterior');
  const [walkPerspective, setWalkPerspective] = useState<WalkPerspective>('third');
  const [walkFlyMode, setWalkFlyMode] = useState(false);
  const [pointerLocked, setPointerLocked] = useState(false);
  const [pointerLockRequestSeq, setPointerLockRequestSeq] = useState(0);
  const [walkSpawnPoint, setWalkSpawnPoint] = useState<WalkSpawnPoint>({
    position: BUILDING_SPACES[0].spawns.front,
    yaw: 0,
    seq: 0,
  });

  const [use2D, setUse2D] = useState(false);
  const [timeOfDay, setTimeOfDay] = useState<TimeOfDay>('day');
  const [cutawayMode, setCutawayMode] = useState<CutawayMode>('auto');
  const [visibleFloor, setVisibleFloor] = useState<'all' | 1 | 2>('all');
  const [buildMode, setBuildMode] = useState(false);
  const [styleOpen, setStyleOpen] = useState(false);
  const [floorTheme, setFloorTheme] = useState<FloorTheme>('oak');
  const [wallTheme, setWallTheme] = useState<WallTheme>('plaster');
  const [activeBuildKind, setActiveBuildKind] = useState<BuildableKind>('wall');
  const [customBlocks, setCustomBlocks] = useState<CustomBlock[]>(() => {
    if (typeof window === 'undefined') return [];
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      return raw ? (JSON.parse(raw) as CustomBlock[]) : [];
    } catch {
      return [];
    }
  });
  const [selectedZone, setSelectedZone] = useState<Unit3D | null>(HOUSE_ZONES[0]);

  const walkInputRef = useRef<WalkInputState>({ forward: 0, strafe: 0, up: 0 });

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(customBlocks));
    } catch {
      // ignore storage quota issues
    }
  }, [customBlocks]);

  const activeSpace =
    BUILDING_SPACES.find((b) => b.id === activeSpaceId) ?? BUILDING_SPACES[0];
  const isHouse = activeSpace.id === 'house';

  function switchSpace(spaceId: string) {
    const next = BUILDING_SPACES.find((b) => b.id === spaceId) ?? BUILDING_SPACES[0];
    setActiveSpaceId(spaceId);
    if (spaceId !== 'house') {
      setBuildMode(false);
      setStyleOpen(false);
    }
    setWalkSpawnPoint((prev) => ({
      position: next.spawns.front,
      yaw: 0,
      seq: prev.seq + 1,
    }));
  }

  function spawnAt(spot: 'front' | 'inside' | 'upper') {
    setWalkFlyMode(spot === 'upper' && !isHouse);
    setWalkSpawnPoint((prev) => ({
      position: activeSpace.spawns[spot],
      yaw: 0,
      seq: prev.seq + 1,
    }));
  }

  function handleWalkToRoom(unit: Unit3D, floor: 1 | 2) {
    setActiveSpaceId('house');
    setUse2D(false);
    setBuildMode(false);
    setStyleOpen(false);
    setWalkFlyMode(false);
    setNavigationMode('walk');
    setWalkSpawnPoint((prev) => ({
      position: [unit.pos_x, floor === 2 ? 3.05 : 0.1, unit.pos_z],
      yaw: 0,
      seq: prev.seq + 1,
    }));
  }

  function handleToggleBlock(x: number, z: number, floor: 1 | 2) {
    const id = `${floor}:${x}:${z}`;
    setCustomBlocks((prev) => {
      const exists = prev.some((b) => b.id === id);
      if (exists) {
        return prev.filter((b) => b.id !== id);
      }
      return [...prev, { id, x, z, floor, kind: activeBuildKind }];
    });
  }

  function setWalkDir(patch: Partial<WalkInputState>) {
    walkInputRef.current = { ...walkInputRef.current, ...patch };
  }

  return (
    <div className="relative flex h-screen flex-col overflow-hidden bg-[#090D16] text-[#F8FAFC]">
      {/* Clean Single Top Bar */}
      <header className="z-20 flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-[#090D16] px-4 py-2.5 sm:px-6">
        <div className="flex items-center gap-3">
          <Link
            href="/"
            className="text-xs font-bold uppercase tracking-widest text-[#00E5FF] hover:opacity-80"
          >
            VARDANTRA
          </Link>

          <div className="flex items-center gap-1 rounded-full border border-white/10 bg-white/5 p-0.5">
            {BUILDING_SPACES.map((space) => {
              const active = space.id === activeSpaceId;
              return (
                <button
                  key={space.id}
                  type="button"
                  onClick={() => switchSpace(space.id)}
                  className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                    active
                      ? 'bg-[#00E5FF] text-[#090D16]'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {space.name}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex items-center gap-2">
          {!use2D && (
            <div className="flex rounded-full border border-white/10 bg-white/5 p-0.5">
              <button
                type="button"
                onClick={() => setNavigationMode('orbit')}
                className={`flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition ${
                  navigationMode === 'orbit'
                    ? 'bg-[#00E5FF] text-[#090D16]'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                <Compass className="h-3.5 w-3.5" />
                <span>Orbit</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setNavigationMode('walk');
                  setBuildMode(false);
                  setStyleOpen(false);
                  setWalkSpawnPoint((prev) => ({
                    position: activeSpace.spawns.front,
                    yaw: 0,
                    seq: prev.seq + 1,
                  }));
                }}
                className={`flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition ${
                  navigationMode === 'walk'
                    ? 'bg-[#00E5FF] text-[#090D16]'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                <Footprints className="h-3.5 w-3.5" />
                <span>Walk</span>
              </button>
            </div>
          )}

          {!use2D && (
            <button
              type="button"
              onClick={() => setTimeOfDay((prev) => (prev === 'day' ? 'night' : 'day'))}
              className="flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-semibold text-slate-200 hover:border-[#00E5FF]"
            >
              {timeOfDay === 'day' ? (
                <>
                  <Sun className="h-3.5 w-3.5 text-amber-300" />
                  <span>Day</span>
                </>
              ) : (
                <>
                  <Moon className="h-3.5 w-3.5 text-[#00E5FF]" />
                  <span>Night</span>
                </>
              )}
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              setUse2D((prev) => !prev);
              setStyleOpen(false);
            }}
            className="flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-semibold text-slate-200 hover:border-[#00E5FF]"
          >
            <Box className="h-3.5 w-3.5 text-[#00E5FF]" />
            <span>{use2D ? '3D View' : 'Floor Plan 2D'}</span>
          </button>
        </div>
      </header>

      {/* Main 3D / 2D Viewport */}
      <div className="relative flex-1 overflow-hidden">
        {use2D ? (
          <Fast2DFloorPlan
            units={HOUSE_ZONES}
            primaryColor={ACCENT}
            selectedUnitId={selectedZone?.id ?? null}
            onSelectUnit={setSelectedZone}
            showPricing={false}
            customBlocks={customBlocks}
            onToggleBlock={handleToggleBlock}
            activeBuildKind={activeBuildKind}
            onChangeBuildKind={setActiveBuildKind}
            onClearBlocks={() => setCustomBlocks([])}
            floorTheme={floorTheme}
            wallTheme={wallTheme}
            onWalkToRoom={handleWalkToRoom}
          />
        ) : (
          <FloorPlanScene
            units={HOUSE_ZONES}
            primaryColor={ACCENT}
            selectedUnitId={selectedZone?.id ?? null}
            onSelectUnit={setSelectedZone}
            glbUrl={activeSpace.glb_url}
            targetSpan={activeSpace.targetSpan}
            floors={BUILDING_SPACES}
            activeFloorId={activeSpaceId}
            onSelectFloor={switchSpace}
            showUnitPins={false}
            navigationMode={navigationMode}
            cameraMode={cameraMode}
            onChangeCameraMode={setCameraMode}
            hideBuiltInCameraTabs
            hideBuiltInFloorRail
            timeOfDay={timeOfDay}
            cutawayMode={cutawayMode}
            visibleFloor={visibleFloor}
            buildMode={buildMode && isHouse}
            activeBuildKind={activeBuildKind}
            customBlocks={customBlocks}
            onToggleBlock={handleToggleBlock}
            walkInputRef={walkInputRef}
            walkPerspective={walkPerspective}
            walkFlyMode={walkFlyMode}
            walkSpawnPoint={walkSpawnPoint}
            pointerLockRequestSeq={pointerLockRequestSeq}
            onPointerLockChange={setPointerLocked}
            floorTheme={floorTheme}
            wallTheme={wallTheme}
          />
        )}

        {/* Style Material Popover (when toggled in Orbit House mode) */}
        {!use2D && navigationMode === 'orbit' && isHouse && styleOpen && (
          <div className="pointer-events-auto absolute bottom-20 left-1/2 z-20 flex -translate-x-1/2 flex-wrap items-center gap-4 rounded-2xl border border-white/10 bg-[#090D16]/95 px-4 py-3 shadow-2xl backdrop-blur-md">
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Floor
              </span>
              <div className="flex gap-1.5">
                {FLOOR_THEMES.map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setFloorTheme(f.id)}
                    className={`flex items-center gap-1.5 rounded-lg border px-2 py-1 text-xs transition ${
                      floorTheme === f.id
                        ? 'border-[#00E5FF] bg-white/10 text-[#00E5FF]'
                        : 'border-white/10 text-slate-300 hover:border-white/30'
                    }`}
                  >
                    <span
                      className="h-3 w-3 rounded-full border border-white/30"
                      style={{ backgroundColor: f.swatch }}
                    />
                    <span>{f.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <span className="h-4 w-px bg-white/15" />

            <div className="flex items-center gap-2">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Walls
              </span>
              <div className="flex gap-1.5">
                {WALL_THEMES.map((w) => (
                  <button
                    key={w.id}
                    type="button"
                    onClick={() => setWallTheme(w.id)}
                    className={`flex items-center gap-1.5 rounded-lg border px-2 py-1 text-xs transition ${
                      wallTheme === w.id
                        ? 'border-[#00E5FF] bg-white/10 text-[#00E5FF]'
                        : 'border-white/10 text-slate-300 hover:border-white/30'
                    }`}
                  >
                    <span
                      className="h-3 w-3 rounded-full border border-white/30"
                      style={{ backgroundColor: w.swatch }}
                    />
                    <span>{w.label}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Orbit Mode Bottom Toolbar */}
        {!use2D && navigationMode === 'orbit' && (
          <div className="pointer-events-auto absolute bottom-5 left-1/2 z-20 flex max-w-[95vw] -translate-x-1/2 flex-wrap items-center justify-center gap-2 rounded-2xl border border-white/10 bg-[#090D16]/90 px-3 py-2 shadow-2xl backdrop-blur-md">
            <div className="flex items-center gap-1">
              {(
                [
                  { id: 'exterior', label: 'Outside' },
                  { id: 'aerial', label: 'Top' },
                  { id: 'street', label: 'Front' },
                  { id: 'interior', label: 'Inside' },
                ] as { id: CameraMode; label: string }[]
              ).map((view) => (
                <button
                  key={view.id}
                  type="button"
                  onClick={() => setCameraMode(view.id)}
                  className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                    cameraMode === view.id
                      ? 'bg-[#00E5FF] text-[#090D16]'
                      : 'text-slate-300 hover:bg-white/10'
                  }`}
                >
                  {view.label}
                </button>
              ))}
            </div>

            {isHouse && (
              <>
                <span className="h-4 w-px bg-white/15" />

                <div className="flex items-center gap-1">
                  {(
                    [
                      { id: 'all', label: 'All' },
                      { id: 1, label: '1F' },
                      { id: 2, label: '2F' },
                    ] as const
                  ).map((fl) => (
                    <button
                      key={String(fl.id)}
                      type="button"
                      onClick={() => setVisibleFloor(fl.id)}
                      className={`rounded-lg px-2 py-1 text-xs font-semibold transition ${
                        visibleFloor === fl.id
                          ? 'bg-white/20 text-[#00E5FF]'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      {fl.label}
                    </button>
                  ))}
                </div>

                <span className="h-4 w-px bg-white/15" />

                <button
                  type="button"
                  onClick={() =>
                    setCutawayMode((prev) => (prev === 'auto' ? 'full' : 'auto'))
                  }
                  className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                    cutawayMode === 'auto'
                      ? 'bg-white/20 text-[#00E5FF]'
                      : 'text-slate-300 hover:bg-white/10'
                  }`}
                >
                  {cutawayMode === 'auto' ? 'Cutaway: Auto' : 'Walls: Full'}
                </button>

                <button
                  type="button"
                  onClick={() => setStyleOpen((prev) => !prev)}
                  className={`flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                    styleOpen
                      ? 'bg-[#00E5FF] text-[#090D16]'
                      : 'text-slate-300 hover:bg-white/10'
                  }`}
                >
                  <Palette className="h-3.5 w-3.5" />
                  <span>Style</span>
                </button>

                <button
                  type="button"
                  onClick={() => setBuildMode((prev) => !prev)}
                  className={`flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                    buildMode
                      ? 'bg-[#00E5FF] text-[#090D16]'
                      : 'text-slate-300 hover:bg-white/10'
                  }`}
                >
                  <Hammer className="h-3.5 w-3.5" />
                  <span>Build</span>
                </button>

                {buildMode && (
                  <div className="flex items-center gap-1">
                    {(['wall', 'pillar', 'lamp', 'planter'] as BuildableKind[]).map((kind) => (
                      <button
                        key={kind}
                        type="button"
                        onClick={() => setActiveBuildKind(kind)}
                        className={`rounded-lg px-2 py-1 text-xs capitalize transition ${
                          activeBuildKind === kind
                            ? 'border border-[#00E5FF] text-[#00E5FF]'
                            : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        {kind}
                      </button>
                    ))}
                    {customBlocks.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setCustomBlocks([])}
                        className="ml-1 flex items-center gap-1 rounded-lg px-2 py-1 text-xs text-slate-400 hover:text-white"
                      >
                        <RotateCcw className="h-3 w-3" />
                        <span>Clear</span>
                      </button>
                    )}
                  </div>
                )}
              </>
            )}
          </div>
        )}

        {/* Walk Simulation Bottom Toolbar */}
        {!use2D && navigationMode === 'walk' && (
          <div className="pointer-events-auto absolute bottom-5 left-1/2 z-20 flex max-w-[95vw] -translate-x-1/2 flex-wrap items-center justify-center gap-2.5 rounded-2xl border border-white/10 bg-[#090D16]/92 px-3.5 py-2.5 shadow-2xl backdrop-blur-md">
            <div className="flex rounded-lg border border-white/10 bg-white/5 p-0.5">
              <button
                type="button"
                onClick={() => setWalkPerspective('third')}
                className={`flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-semibold transition ${
                  walkPerspective === 'third'
                    ? 'bg-[#00E5FF] text-[#090D16]'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                <User className="h-3.5 w-3.5" />
                <span>3rd Person</span>
              </button>
              <button
                type="button"
                onClick={() => setWalkPerspective('first')}
                className={`flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-semibold transition ${
                  walkPerspective === 'first'
                    ? 'bg-[#00E5FF] text-[#090D16]'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                <Eye className="h-3.5 w-3.5" />
                <span>1st Person</span>
              </button>
            </div>

            <div className="flex items-center gap-1">
              {(
                [
                  { id: 'front', label: 'Front' },
                  { id: 'inside', label: 'Inside' },
                  { id: 'upper', label: 'Upper' },
                ] as const
              ).map((spot) => (
                <button
                  key={spot.id}
                  type="button"
                  onClick={() => spawnAt(spot.id)}
                  className="rounded-lg bg-white/10 px-2.5 py-1 text-xs font-medium text-slate-200 hover:bg-white/20"
                >
                  {spot.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setWalkFlyMode((prev) => !prev)}
              className={`flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                walkFlyMode
                  ? 'bg-[#00E5FF] text-[#090D16]'
                  : 'bg-white/10 text-slate-300 hover:bg-white/20'
              }`}
              title="Toggle gravity & wall collision vs free fly"
            >
              <Feather className="h-3.5 w-3.5" />
              <span>{walkFlyMode ? 'Fly: On' : 'Walk Physics'}</span>
            </button>

            <button
              type="button"
              onClick={() => setPointerLockRequestSeq((n) => n + 1)}
              className={`flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                pointerLocked
                  ? 'bg-emerald-500/20 text-emerald-300'
                  : 'bg-white/10 text-slate-300 hover:bg-white/20'
              }`}
              title="Lock mouse for free 360° look (Esc to release)"
            >
              <Lock className="h-3.5 w-3.5" />
              <span>{pointerLocked ? 'Locked (Esc)' : 'FPS Look'}</span>
            </button>

            <div className="flex items-center gap-1 border-l border-white/15 pl-2">
              <button
                type="button"
                onPointerDown={() => setWalkDir({ strafe: -1 })}
                onPointerUp={() => setWalkDir({ strafe: 0 })}
                onPointerLeave={() => setWalkDir({ strafe: 0 })}
                aria-label="Move left"
                className="rounded-lg bg-white/10 p-1.5 hover:bg-white/20"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onPointerDown={() => setWalkDir({ forward: 1 })}
                onPointerUp={() => setWalkDir({ forward: 0 })}
                onPointerLeave={() => setWalkDir({ forward: 0 })}
                aria-label="Move forward"
                className="rounded-lg bg-white/10 p-1.5 hover:bg-white/20"
              >
                <ArrowUp className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onPointerDown={() => setWalkDir({ forward: -1 })}
                onPointerUp={() => setWalkDir({ forward: 0 })}
                onPointerLeave={() => setWalkDir({ forward: 0 })}
                aria-label="Move backward"
                className="rounded-lg bg-white/10 p-1.5 hover:bg-white/20"
              >
                <ArrowDown className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onPointerDown={() => setWalkDir({ strafe: 1 })}
                onPointerUp={() => setWalkDir({ strafe: 0 })}
                onPointerLeave={() => setWalkDir({ strafe: 0 })}
                aria-label="Move right"
                className="rounded-lg bg-white/10 p-1.5 hover:bg-white/20"
              >
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>

            <span className="hidden text-[11px] text-slate-400 lg:inline">
              WASD move · {walkFlyMode ? 'Q/E fly' : 'Space jump'} · Shift sprint · Drag look
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

export default function DemoPage() {
  return (
    <Suspense
      fallback={
        <div className="flex h-screen items-center justify-center bg-[#090D16] text-sm text-slate-400">
          Loading 3D Building Explorer...
        </div>
      }
    >
      <DemoContent />
    </Suspense>
  );
}
