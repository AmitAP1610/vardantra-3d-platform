'use client';

import { useMemo, useRef, useState, type MutableRefObject } from 'react';
import { useFrame, useThree, type ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import { getProceduralTexture } from './proceduralTextures';

export type CutawayMode = 'auto' | 'cutaway' | 'full';
export type BuildableKind = 'wall' | 'pillar' | 'lamp' | 'planter';

export interface CustomBlock {
  id: string;
  x: number;
  z: number;
  floor: 1 | 2;
  kind: BuildableKind;
}

interface ProceduralHouseProps {
  cutawayMode: CutawayMode;
  visibleFloor: 'all' | 1 | 2;
  isNight: boolean;
  accentColor: string;
  buildMode: boolean;
  activeBuildKind: BuildableKind;
  customBlocks: CustomBlock[];
  onToggleBlock: (x: number, z: number, floor: 1 | 2) => void;
  walkerPositionRef?: MutableRefObject<THREE.Vector3>;
}

interface WallSegmentProps {
  position: [number, number, number];
  size: [number, number, number];
  outwardNormal: [number, number, number];
  cutawayMode: CutawayMode;
  color?: string;
  map?: THREE.Texture | null;
  hasWindow?: boolean;
}

const WALL_HEIGHT = 2.8;
const CUTAWAY_SCALE = 0.22;

function SmartWall({
  position,
  size,
  outwardNormal,
  cutawayMode,
  color = '#E2E8F0',
  map = null,
  hasWindow = false,
}: WallSegmentProps) {
  const groupRef = useRef<THREE.Group>(null);
  const { camera } = useThree();
  const [w, h, d] = size;

  const tempVec = useMemo(() => new THREE.Vector3(), []);
  const normVec = useMemo(
    () => new THREE.Vector3(outwardNormal[0], outwardNormal[1], outwardNormal[2]).normalize(),
    [outwardNormal]
  );

  useFrame(() => {
    const group = groupRef.current;
    if (!group) return;

    let targetScaleY = 1;
    if (cutawayMode === 'cutaway') {
      targetScaleY = CUTAWAY_SCALE;
    } else if (cutawayMode === 'auto') {
      tempVec.set(
        camera.position.x - position[0],
        0,
        camera.position.z - position[2]
      );
      if (tempVec.lengthSq() > 0.01) {
        tempVec.normalize();
        const facingCamera = tempVec.dot(normVec) > 0.18;
        if (facingCamera && camera.position.y > position[1] - 0.5) {
          targetScaleY = CUTAWAY_SCALE;
        }
      }
    }

    group.scale.y = THREE.MathUtils.lerp(group.scale.y, targetScaleY, 0.22);
  });

  // Pivot from bottom of wall so cutaway drops cleanly toward the floor
  const bottomY = position[1] - h / 2;

  return (
    <group ref={groupRef} position={[position[0], bottomY, position[2]]}>
      {hasWindow ? (
        <group>
          {/* Lower sill */}
          <mesh position={[0, h * 0.18, 0]} castShadow receiveShadow>
            <boxGeometry args={[w, h * 0.36, d]} />
            <meshStandardMaterial color={color} map={map ?? undefined} roughness={0.78} />
          </mesh>
          {/* Upper header */}
          <mesh position={[0, h * 0.85, 0]} castShadow receiveShadow>
            <boxGeometry args={[w, h * 0.3, d]} />
            <meshStandardMaterial color={color} map={map ?? undefined} roughness={0.78} />
          </mesh>
          {/* Left & right mullions */}
          <mesh position={[-w * 0.38, h * 0.53, 0]} castShadow receiveShadow>
            <boxGeometry args={[w * 0.24, h * 0.34, d]} />
            <meshStandardMaterial color={color} map={map ?? undefined} roughness={0.78} />
          </mesh>
          <mesh position={[w * 0.38, h * 0.53, 0]} castShadow receiveShadow>
            <boxGeometry args={[w * 0.24, h * 0.34, d]} />
            <meshStandardMaterial color={color} map={map ?? undefined} roughness={0.78} />
          </mesh>
          {/* Glass pane */}
          <mesh position={[0, h * 0.53, 0]}>
            <boxGeometry args={[w * 0.52, h * 0.32, Math.min(d, 0.06)]} />
            <meshStandardMaterial
              color="#7DD3FC"
              transparent
              opacity={0.35}
              metalness={0.3}
              roughness={0.1}
            />
          </mesh>
        </group>
      ) : (
        <mesh position={[0, h / 2, 0]} castShadow receiveShadow>
          <boxGeometry args={[w, h, d]} />
          <meshStandardMaterial color={color} map={map ?? undefined} roughness={0.78} />
        </mesh>
      )}
    </group>
  );
}

function InteriorLamp({
  position,
  isNight,
}: {
  position: [number, number, number];
  isNight: boolean;
}) {
  const [manualOn, setManualOn] = useState<boolean | null>(null);
  const lit = manualOn ?? isNight;

  return (
    <group
      position={position}
      onClick={(e) => {
        e.stopPropagation();
        setManualOn((prev) => !(prev ?? isNight));
      }}
    >
      <mesh position={[0, 0.65, 0]} castShadow>
        <cylinderGeometry args={[0.04, 0.14, 1.3, 10]} />
        <meshStandardMaterial color="#334155" metalness={0.5} roughness={0.4} />
      </mesh>
      <mesh position={[0, 1.35, 0]}>
        <cylinderGeometry args={[0.2, 0.3, 0.34, 14]} />
        <meshStandardMaterial
          color="#FEF3C7"
          emissive="#FBBF24"
          emissiveIntensity={lit ? 1.9 : 0.15}
          roughness={0.4}
        />
      </mesh>
      {lit && (
        <pointLight
          position={[0, 1.25, 0]}
          color="#FDE68A"
          intensity={3.8}
          distance={7}
          decay={2}
        />
      )}
    </group>
  );
}

function FrontDoor({
  walkerPositionRef,
  cutawayMode,
}: {
  walkerPositionRef?: MutableRefObject<THREE.Vector3>;
  cutawayMode: CutawayMode;
}) {
  const hingeRef = useRef<THREE.Group>(null);
  const [pinnedOpen, setPinnedOpen] = useState(false);

  useFrame((_, delta) => {
    const hinge = hingeRef.current;
    if (!hinge) return;
    let shouldOpen = pinnedOpen;
    if (walkerPositionRef) {
      const p = walkerPositionRef.current;
      const distSq = p.x * p.x + (p.z - 3.75) * (p.z - 3.75);
      if (distSq < 9.5 && p.y < 3.0) {
        shouldOpen = true;
      }
    }
    const targetRot = shouldOpen ? -Math.PI * 0.48 : 0;
    hinge.rotation.y = THREE.MathUtils.lerp(hinge.rotation.y, targetRot, Math.min(1, delta * 8));
    hinge.scale.y = THREE.MathUtils.lerp(
      hinge.scale.y,
      cutawayMode === 'cutaway' ? CUTAWAY_SCALE : 1,
      0.22
    );
  });

  return (
    <group
      ref={hingeRef}
      position={[-0.7, 0.08, 3.75]}
      userData={{ noWalkBlock: true }}
      onClick={(e) => {
        e.stopPropagation();
        setPinnedOpen((prev) => !prev);
      }}
    >
      <mesh position={[0.7, 1.15, 0]} castShadow userData={{ noWalkBlock: true }}>
        <boxGeometry args={[1.38, 2.25, 0.08]} />
        <meshStandardMaterial color="#7C4F2B" roughness={0.55} />
      </mesh>
      <mesh position={[1.22, 1.1, 0.06]} userData={{ noWalkBlock: true }}>
        <sphereGeometry args={[0.05, 8, 8]} />
        <meshStandardMaterial color="#FBBF24" metalness={0.8} roughness={0.2} />
      </mesh>
    </group>
  );
}

function Staircase({ position }: { position: [number, number, number] }) {
  const steps = 10;
  return (
    <group position={position}>
      {Array.from({ length: steps }).map((_, i) => (
        <mesh
          key={i}
          position={[0, 0.15 + i * 0.28, -i * 0.34]}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[1.4, 0.14, 0.36]} />
          <meshStandardMaterial color="#9A6B42" roughness={0.65} />
        </mesh>
      ))}
      {/* Stair handrail */}
      <mesh position={[0.72, 1.85, -1.55]} rotation={[0.68, 0, 0]} castShadow>
        <boxGeometry args={[0.06, 0.08, 4.1]} />
        <meshStandardMaterial color="#1E293B" metalness={0.5} roughness={0.35} />
      </mesh>
    </group>
  );
}

function LivingRoomFurniture({ isNight, accentColor }: { isNight: boolean; accentColor: string }) {
  return (
    <group>
      {/* Rug */}
      <mesh position={[-2.3, 0.06, 1.2]} receiveShadow>
        <boxGeometry args={[3.4, 0.03, 2.4]} />
        <meshStandardMaterial color="#334155" roughness={0.95} />
      </mesh>
      {/* Sofa */}
      <group position={[-2.4, 0.08, 2.3]}>
        <mesh position={[0, 0.22, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.5, 0.38, 0.9]} />
          <meshStandardMaterial color="#475569" roughness={0.8} />
        </mesh>
        <mesh position={[0, 0.52, 0.35]} castShadow>
          <boxGeometry args={[2.5, 0.45, 0.2]} />
          <meshStandardMaterial color="#334155" roughness={0.8} />
        </mesh>
        <mesh position={[-1.15, 0.4, 0]} castShadow>
          <boxGeometry args={[0.2, 0.45, 0.9]} />
          <meshStandardMaterial color="#334155" roughness={0.8} />
        </mesh>
        <mesh position={[1.15, 0.4, 0]} castShadow>
          <boxGeometry args={[0.2, 0.45, 0.9]} />
          <meshStandardMaterial color="#334155" roughness={0.8} />
        </mesh>
      </group>
      {/* Coffee Table */}
      <mesh position={[-2.3, 0.32, 0.95]} castShadow receiveShadow>
        <boxGeometry args={[1.3, 0.08, 0.75]} />
        <meshStandardMaterial color="#7C4F2B" roughness={0.5} />
      </mesh>
      {/* Media Console & Screen */}
      <mesh position={[-2.3, 0.32, -0.35]} castShadow receiveShadow>
        <boxGeometry args={[2.2, 0.48, 0.45]} />
        <meshStandardMaterial color="#1E293B" roughness={0.5} />
      </mesh>
      <mesh position={[-2.3, 0.92, -0.4]} castShadow>
        <boxGeometry args={[1.5, 0.75, 0.06]} />
        <meshStandardMaterial
          color="#0F172A"
          emissive={accentColor}
          emissiveIntensity={isNight ? 0.35 : 0.12}
        />
      </mesh>

      {/* Kitchen Island & Counters */}
      <group position={[2.2, 0.08, -2.5]}>
        <mesh position={[0, 0.45, -1.35]} castShadow receiveShadow>
          <boxGeometry args={[4.2, 0.9, 0.75]} />
          <meshStandardMaterial color="#F1F5F9" roughness={0.45} />
        </mesh>
        <mesh position={[0, 0.92, -1.35]} castShadow>
          <boxGeometry args={[4.3, 0.07, 0.8]} />
          <meshStandardMaterial color="#0F172A" roughness={0.2} metalness={0.2} />
        </mesh>
        <mesh position={[0, 0.45, 0.45]} castShadow receiveShadow>
          <boxGeometry args={[2.4, 0.9, 0.9]} />
          <meshStandardMaterial color="#1E293B" roughness={0.5} />
        </mesh>
        <mesh position={[0, 0.92, 0.45]} castShadow>
          <boxGeometry args={[2.5, 0.07, 1.0]} />
          <meshStandardMaterial color="#E2E8F0" roughness={0.2} />
        </mesh>
      </group>

      {/* Dining Table + 4 Chairs */}
      <group position={[2.3, 0.08, 1.4]}>
        <mesh position={[0, 0.74, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.8, 0.08, 1.1]} />
          <meshStandardMaterial color="#8B5A33" roughness={0.45} />
        </mesh>
        {[
          [-0.5, -0.78],
          [0.5, -0.78],
          [-0.5, 0.78],
          [0.5, 0.78],
        ].map(([cx, cz], idx) => (
          <mesh key={idx} position={[cx, 0.42, cz]} castShadow>
            <boxGeometry args={[0.42, 0.5, 0.42]} />
            <meshStandardMaterial color="#334155" roughness={0.7} />
          </mesh>
        ))}
      </group>

      <InteriorLamp position={[-4.2, 0.08, 2.5]} isNight={isNight} />
      <InteriorLamp position={[4.1, 0.08, -1.2]} isNight={isNight} />
    </group>
  );
}

function UpperSuiteFurniture({ isNight }: { isNight: boolean }) {
  const y = 3.0;
  return (
    <group>
      {/* Bed */}
      <group position={[-2.6, y, -2.2]}>
        <mesh position={[0, 0.25, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.0, 0.42, 2.3]} />
          <meshStandardMaterial color="#E2E8F0" roughness={0.85} />
        </mesh>
        <mesh position={[0, 0.5, 0.35]} castShadow>
          <boxGeometry args={[1.95, 0.14, 1.55]} />
          <meshStandardMaterial color="#38BDF8" roughness={0.8} />
        </mesh>
        <mesh position={[0, 0.65, -1.05]} castShadow>
          <boxGeometry args={[2.1, 0.9, 0.14]} />
          <meshStandardMaterial color="#475569" roughness={0.6} />
        </mesh>
      </group>

      {/* Study Desk */}
      <group position={[-2.5, y, 2.4]}>
        <mesh position={[0, 0.72, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.9, 0.08, 0.8]} />
          <meshStandardMaterial color="#7C4F2B" roughness={0.5} />
        </mesh>
        <mesh position={[0, 1.04, -0.18]} castShadow>
          <boxGeometry args={[0.7, 0.42, 0.05]} />
          <meshStandardMaterial color="#0F172A" emissive="#38BDF8" emissiveIntensity={0.45} />
        </mesh>
      </group>

      <InteriorLamp position={[-4.0, y, -3.2]} isNight={isNight} />
    </group>
  );
}

function PlacedBlock({
  block,
  isNight,
  accentColor,
}: {
  block: CustomBlock;
  isNight: boolean;
  accentColor: string;
}) {
  const baseY = block.floor === 1 ? 0.08 : 3.0;
  if (block.kind === 'pillar') {
    return (
      <mesh position={[block.x, baseY + 1.4, block.z]} castShadow receiveShadow>
        <cylinderGeometry args={[0.24, 0.28, 2.8, 12]} />
        <meshStandardMaterial color="#CBD5E1" roughness={0.5} />
      </mesh>
    );
  }
  if (block.kind === 'lamp') {
    return <InteriorLamp position={[block.x, baseY, block.z]} isNight={isNight} />;
  }
  if (block.kind === 'planter') {
    return (
      <group position={[block.x, baseY, block.z]}>
        <mesh position={[0, 0.25, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.7, 0.5, 0.7]} />
          <meshStandardMaterial color="#475569" roughness={0.75} />
        </mesh>
        <mesh position={[0, 0.75, 0]} castShadow>
          <dodecahedronGeometry args={[0.42, 1]} />
          <meshStandardMaterial color="#2E7D57" roughness={0.85} />
        </mesh>
      </group>
    );
  }
  return (
    <mesh position={[block.x, baseY + 1.35, block.z]} castShadow receiveShadow>
      <boxGeometry args={[0.96, 2.7, 0.96]} />
      <meshStandardMaterial color="#E2E8F0" emissive={accentColor} emissiveIntensity={0.04} roughness={0.75} />
    </mesh>
  );
}

export function ProceduralHouse({
  cutawayMode,
  visibleFloor,
  isNight,
  accentColor,
  buildMode,
  customBlocks,
  onToggleBlock,
  walkerPositionRef,
}: ProceduralHouseProps) {
  const [hoverTile, setHoverTile] = useState<[number, number, 1 | 2] | null>(null);

  const woodTex = useMemo(() => getProceduralTexture('wood', 4, 4), []);
  const tileTex = useMemo(() => getProceduralTexture('tile', 4, 3), []);
  const brickTex = useMemo(() => getProceduralTexture('brick', 3, 2), []);
  const roofTex = useMemo(() => getProceduralTexture('roof', 5, 4), []);

  const showGround = visibleFloor === 'all' || visibleFloor === 1;
  const showUpper = visibleFloor === 'all' || visibleFloor === 2;
  const showRoof = visibleFloor === 'all' && cutawayMode === 'full';

  const handleFloorPointerMove = (floor: 1 | 2) => (e: ThreeEvent<PointerEvent>) => {
    if (!buildMode) {
      if (hoverTile) setHoverTile(null);
      return;
    }
    e.stopPropagation();
    const gx = Math.round(e.point.x);
    const gz = Math.round(e.point.z);
    if (gx >= -4 && gx <= 4 && gz >= -4 && gz <= 3) {
      setHoverTile([gx, gz, floor]);
    } else {
      setHoverTile(null);
    }
  };

  const handleFloorClick = (floor: 1 | 2) => (e: ThreeEvent<MouseEvent>) => {
    if (!buildMode) return;
    e.stopPropagation();
    const gx = Math.round(e.point.x);
    const gz = Math.round(e.point.z);
    if (gx >= -4 && gx <= 4 && gz >= -4 && gz <= 3) {
      onToggleBlock(gx, gz, floor);
    }
  };

  return (
    <group>
      {/* Stone patio apron */}
      <mesh position={[0, 0.01, 4.7]} receiveShadow>
        <boxGeometry args={[10.4, 0.06, 2.2]} />
        <meshStandardMaterial color="#475569" roughness={0.88} />
      </mesh>

      {/* LEVEL 1: Ground Floor */}
      {showGround && (
        <group>
          {/* Living side floor (wood) */}
          <mesh
            position={[-2.5, 0.04, -0.5]}
            receiveShadow
            onPointerMove={handleFloorPointerMove(1)}
            onClick={handleFloorClick(1)}
          >
            <boxGeometry args={[5.2, 0.1, 8.6]} />
            <meshStandardMaterial map={woodTex ?? undefined} color="#D6B08A" roughness={0.65} />
          </mesh>
          {/* Kitchen / Dining side floor (tile) */}
          <mesh
            position={[2.5, 0.04, -0.5]}
            receiveShadow
            onPointerMove={handleFloorPointerMove(1)}
            onClick={handleFloorClick(1)}
          >
            <boxGeometry args={[5.0, 0.1, 8.6]} />
            <meshStandardMaterial map={tileTex ?? undefined} color="#E2E8F0" roughness={0.45} />
          </mesh>

          {/* Outer Ground Walls (with Sims-style camera cutaway) */}
          <SmartWall
            position={[0, 1.48, -4.75]}
            size={[10.2, WALL_HEIGHT, 0.22]}
            outwardNormal={[0, 0, -1]}
            cutawayMode={cutawayMode}
            map={brickTex}
            color="#CBD5E1"
            hasWindow
          />
          <SmartWall
            position={[-5.0, 1.48, -0.5]}
            size={[0.22, WALL_HEIGHT, 8.5]}
            outwardNormal={[-1, 0, 0]}
            cutawayMode={cutawayMode}
            map={brickTex}
            color="#CBD5E1"
            hasWindow
          />
          <SmartWall
            position={[5.0, 1.48, -0.5]}
            size={[0.22, WALL_HEIGHT, 8.5]}
            outwardNormal={[1, 0, 0]}
            cutawayMode={cutawayMode}
            map={brickTex}
            color="#CBD5E1"
            hasWindow
          />
          {/* Front Wall Split around Main Entrance Doorway */}
          <SmartWall
            position={[-2.9, 1.48, 3.75]}
            size={[4.4, WALL_HEIGHT, 0.22]}
            outwardNormal={[0, 0, 1]}
            cutawayMode={cutawayMode}
            map={brickTex}
            color="#CBD5E1"
            hasWindow
          />
          <SmartWall
            position={[2.9, 1.48, 3.75]}
            size={[4.4, WALL_HEIGHT, 0.22]}
            outwardNormal={[0, 0, 1]}
            cutawayMode={cutawayMode}
            map={brickTex}
            color="#CBD5E1"
            hasWindow
          />

          {/* Interior Divider Wall (with doorway arch) */}
          <SmartWall
            position={[0, 1.48, -2.5]}
            size={[0.16, WALL_HEIGHT, 4.2]}
            outwardNormal={[1, 0, 0]}
            cutawayMode={cutawayMode}
            color="#F1F5F9"
          />

          <LivingRoomFurniture isNight={isNight} accentColor={accentColor} />
          <FrontDoor walkerPositionRef={walkerPositionRef} cutawayMode={cutawayMode} />
          <Staircase position={[3.8, 0.08, 0.2]} />
        </group>
      )}

      {/* LEVEL 2: Upper Loft (with stairwell opening on right side) */}
      {showUpper && (
        <group>
          {/* Main Left Upper Slab */}
          <mesh
            position={[-2.5, 2.94, -0.5]}
            castShadow
            receiveShadow
            onPointerMove={handleFloorPointerMove(2)}
            onClick={handleFloorClick(2)}
          >
            <boxGeometry args={[5.2, 0.14, 8.6]} />
            <meshStandardMaterial map={woodTex ?? undefined} color="#CCA47C" roughness={0.65} />
          </mesh>
          {/* Right Front Mezzanine Slab */}
          <mesh
            position={[2.5, 2.94, 2.1]}
            castShadow
            receiveShadow
            onPointerMove={handleFloorPointerMove(2)}
            onClick={handleFloorClick(2)}
          >
            <boxGeometry args={[5.0, 0.14, 3.4]} />
            <meshStandardMaterial map={woodTex ?? undefined} color="#CCA47C" roughness={0.65} />
          </mesh>
          {/* Upper Stair Landing Bridge (connects top of stairs at z=-2.86 to left floor) */}
          <mesh
            position={[2.5, 2.94, -3.9]}
            castShadow
            receiveShadow
            onPointerMove={handleFloorPointerMove(2)}
            onClick={handleFloorClick(2)}
          >
            <boxGeometry args={[5.0, 0.14, 1.8]} />
            <meshStandardMaterial map={woodTex ?? undefined} color="#CCA47C" roughness={0.65} />
          </mesh>

          {/* Glass Balcony Railing overlooking stairwell (leaves z=-4.8..-3.0 open for stair exit) */}
          <mesh position={[0.15, 3.45, -1.3]} castShadow>
            <boxGeometry args={[0.06, 0.9, 3.4]} />
            <meshStandardMaterial color="#7DD3FC" transparent opacity={0.35} roughness={0.1} />
          </mesh>

          {/* Upper Back Wall at Stair Landing */}
          <SmartWall
            position={[2.5, 4.38, -4.75]}
            size={[5.0, WALL_HEIGHT, 0.22]}
            outwardNormal={[0, 0, -1]}
            cutawayMode={cutawayMode}
            color="#E2E8F0"
            hasWindow
          />

          {/* Upper Floor Walls */}
          <SmartWall
            position={[-2.5, 4.38, -4.75]}
            size={[5.2, WALL_HEIGHT, 0.22]}
            outwardNormal={[0, 0, -1]}
            cutawayMode={cutawayMode}
            color="#E2E8F0"
            hasWindow
          />
          <SmartWall
            position={[-5.0, 4.38, -0.5]}
            size={[0.22, WALL_HEIGHT, 8.5]}
            outwardNormal={[-1, 0, 0]}
            cutawayMode={cutawayMode}
            color="#E2E8F0"
            hasWindow
          />
          <SmartWall
            position={[0, 4.38, 3.75]}
            size={[10.2, WALL_HEIGHT, 0.22]}
            outwardNormal={[0, 0, 1]}
            cutawayMode={cutawayMode}
            color="#E2E8F0"
            hasWindow
          />
          <SmartWall
            position={[5.0, 4.38, -0.5]}
            size={[0.22, WALL_HEIGHT, 8.5]}
            outwardNormal={[1, 0, 0]}
            cutawayMode={cutawayMode}
            color="#E2E8F0"
          />

          <UpperSuiteFurniture isNight={isNight} />
        </group>
      )}

      {/* Architectural Roof (only shown in Full + All Floors view) */}
      {showRoof && (
        <group position={[0, 5.95, -0.5]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[11.2, 0.28, 9.6]} />
            <meshStandardMaterial map={roofTex ?? undefined} color="#1E293B" roughness={0.6} />
          </mesh>
          <mesh position={[0, 0.35, 0]} castShadow receiveShadow>
            <boxGeometry args={[8.4, 0.45, 7.0]} />
            <meshStandardMaterial map={roofTex ?? undefined} color="#273549" roughness={0.55} />
          </mesh>
        </group>
      )}

      {/* Custom User-Placed Architectural Blocks */}
      {customBlocks
        .filter((b) => visibleFloor === 'all' || b.floor === visibleFloor)
        .map((block) => (
          <PlacedBlock
            key={block.id}
            block={block}
            isNight={isNight}
            accentColor={accentColor}
          />
        ))}

      {/* Build Mode Grid Hover Highlight */}
      {buildMode && hoverTile && (
        <mesh position={[hoverTile[0], hoverTile[2] === 1 ? 0.11 : 3.04, hoverTile[1]]}>
          <boxGeometry args={[0.95, 0.05, 0.95]} />
          <meshStandardMaterial
            color={accentColor}
            emissive={accentColor}
            emissiveIntensity={0.8}
            transparent
            opacity={0.55}
          />
        </mesh>
      )}
    </group>
  );
}
