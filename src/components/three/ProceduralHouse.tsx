'use client';

import { useMemo, useRef, useState, type MutableRefObject } from 'react';
import { useFrame, useThree, type ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import { getProceduralTexture } from './proceduralTextures';

export type CutawayMode = 'auto' | 'cutaway' | 'full';
export type BuildableKind = 'wall' | 'pillar' | 'lamp' | 'planter';
export type FloorTheme = 'oak' | 'walnut' | 'marble' | 'slate';
export type WallTheme = 'plaster' | 'brick' | 'charcoal';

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
  floorTheme?: FloorTheme;
  wallTheme?: WallTheme;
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
  color = '#EDEAE4',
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

  const bottomY = position[1] - h / 2;

  return (
    <group ref={groupRef} position={[position[0], bottomY, position[2]]}>
      {hasWindow ? (
        <group>
          <mesh position={[0, h * 0.16, 0]} castShadow receiveShadow>
            <boxGeometry args={[w, h * 0.32, d]} />
            <meshStandardMaterial color={color} map={map ?? undefined} roughness={0.78} />
          </mesh>
          <mesh position={[0, h * 0.87, 0]} castShadow receiveShadow>
            <boxGeometry args={[w, h * 0.26, d]} />
            <meshStandardMaterial color={color} map={map ?? undefined} roughness={0.78} />
          </mesh>
          <mesh position={[-w * 0.4, h * 0.53, 0]} castShadow receiveShadow>
            <boxGeometry args={[w * 0.2, h * 0.42, d]} />
            <meshStandardMaterial color={color} map={map ?? undefined} roughness={0.78} />
          </mesh>
          <mesh position={[w * 0.4, h * 0.53, 0]} castShadow receiveShadow>
            <boxGeometry args={[w * 0.2, h * 0.42, d]} />
            <meshStandardMaterial color={color} map={map ?? undefined} roughness={0.78} />
          </mesh>
          {/* Dark aluminum window frame & glass */}
          <mesh position={[0, h * 0.53, 0]}>
            <boxGeometry args={[w * 0.6, h * 0.4, Math.min(d, 0.05)]} />
            <meshStandardMaterial
              color="#7DD3FC"
              transparent
              opacity={0.3}
              metalness={0.35}
              roughness={0.08}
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
        <cylinderGeometry args={[0.035, 0.14, 1.3, 12]} />
        <meshStandardMaterial color="#1E293B" metalness={0.65} roughness={0.3} />
      </mesh>
      <mesh position={[0, 1.35, 0]}>
        <cylinderGeometry args={[0.19, 0.29, 0.34, 16]} />
        <meshStandardMaterial
          color="#FEF3C7"
          emissive="#FBBF24"
          emissiveIntensity={lit ? 2.0 : 0.18}
          roughness={0.4}
        />
      </mesh>
      {lit && (
        <pointLight
          position={[0, 1.25, 0]}
          color="#FDE68A"
          intensity={3.8}
          distance={7.5}
          decay={2}
        />
      )}
    </group>
  );
}

function PendantLight({
  position,
  isNight,
}: {
  position: [number, number, number];
  isNight: boolean;
}) {
  return (
    <group position={position} userData={{ noWalkBlock: true }}>
      <mesh position={[0, 0.32, 0]} userData={{ noWalkBlock: true }}>
        <cylinderGeometry args={[0.015, 0.015, 0.64, 8]} />
        <meshStandardMaterial color="#0F172A" metalness={0.8} roughness={0.2} />
      </mesh>
      <mesh position={[0, 0, 0]} userData={{ noWalkBlock: true }}>
        <coneGeometry args={[0.18, 0.16, 16]} />
        <meshStandardMaterial
          color="#D4AF37"
          metalness={0.75}
          roughness={0.25}
          emissive="#F59E0B"
          emissiveIntensity={isNight ? 0.55 : 0.08}
        />
      </mesh>
      {isNight && (
        <pointLight
          position={[0, -0.15, 0]}
          color="#FDE68A"
          intensity={2.2}
          distance={5}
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
        <meshStandardMaterial color="#6D4325" roughness={0.5} />
      </mesh>
      {/* Frosted glass door inset */}
      <mesh position={[0.7, 1.3, 0.045]} userData={{ noWalkBlock: true }}>
        <boxGeometry args={[0.35, 1.25, 0.02]} />
        <meshStandardMaterial color="#BAE6FD" transparent opacity={0.45} roughness={0.15} />
      </mesh>
      <mesh position={[1.22, 1.1, 0.06]} userData={{ noWalkBlock: true }}>
        <sphereGeometry args={[0.05, 8, 8]} />
        <meshStandardMaterial color="#D4AF37" metalness={0.85} roughness={0.2} />
      </mesh>
    </group>
  );
}

function Staircase({ position, isNight }: { position: [number, number, number]; isNight: boolean }) {
  const steps = 10;
  return (
    <group position={position}>
      {/* Central dark steel spine */}
      <mesh position={[0, 1.32, -1.52]} rotation={[0.68, 0, 0]} castShadow>
        <boxGeometry args={[0.24, 0.16, 4.2]} />
        <meshStandardMaterial color="#0F172A" metalness={0.7} roughness={0.3} />
      </mesh>

      {Array.from({ length: steps }).map((_, i) => (
        <group key={i} position={[0, 0.15 + i * 0.28, -i * 0.34]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[1.4, 0.12, 0.36]} />
            <meshStandardMaterial color="#9A6B42" roughness={0.55} />
          </mesh>
          {/* Warm step accent strip */}
          <mesh position={[0, -0.05, 0.17]}>
            <boxGeometry args={[1.32, 0.02, 0.02]} />
            <meshStandardMaterial
              color="#FDE68A"
              emissive="#FBBF24"
              emissiveIntensity={isNight ? 1.5 : 0.15}
            />
          </mesh>
        </group>
      ))}

      {/* Sleek stair handrail */}
      <mesh position={[0.72, 1.85, -1.55]} rotation={[0.68, 0, 0]} castShadow>
        <boxGeometry args={[0.05, 0.06, 4.1]} />
        <meshStandardMaterial color="#1E293B" metalness={0.7} roughness={0.28} />
      </mesh>
    </group>
  );
}

function LivingRoomFurniture({ isNight, accentColor }: { isNight: boolean; accentColor: string }) {
  return (
    <group>
      {/* Textured woven rug */}
      <mesh position={[-2.3, 0.06, 1.25]} receiveShadow>
        <boxGeometry args={[3.6, 0.03, 2.6]} />
        <meshStandardMaterial color="#334155" roughness={0.95} />
      </mesh>
      <mesh position={[-2.3, 0.078, 1.25]} receiveShadow>
        <boxGeometry args={[3.2, 0.01, 2.2]} />
        <meshStandardMaterial color="#475569" roughness={0.95} />
      </mesh>

      {/* L-Shaped Designer Sofa with Accent Pillows */}
      <group position={[-2.4, 0.08, 2.3]}>
        <mesh position={[0, 0.22, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.6, 0.36, 0.9]} />
          <meshStandardMaterial color="#475569" roughness={0.82} />
        </mesh>
        {/* Chaise extension */}
        <mesh position={[0.85, 0.22, -0.75]} castShadow receiveShadow>
          <boxGeometry args={[0.9, 0.36, 0.85]} />
          <meshStandardMaterial color="#475569" roughness={0.82} />
        </mesh>
        <mesh position={[0, 0.52, 0.35]} castShadow>
          <boxGeometry args={[2.6, 0.44, 0.2]} />
          <meshStandardMaterial color="#334155" roughness={0.82} />
        </mesh>
        <mesh position={[-1.2, 0.4, 0]} castShadow>
          <boxGeometry args={[0.2, 0.44, 0.9]} />
          <meshStandardMaterial color="#334155" roughness={0.82} />
        </mesh>
        {/* Accent throw pillows */}
        <mesh position={[-0.85, 0.48, 0.14]} rotation={[0.18, 0.2, 0]} castShadow>
          <boxGeometry args={[0.32, 0.3, 0.14]} />
          <meshStandardMaterial color={accentColor} roughness={0.7} />
        </mesh>
        <mesh position={[0.75, 0.48, 0.14]} rotation={[0.18, -0.2, 0]} castShadow>
          <boxGeometry args={[0.32, 0.3, 0.14]} />
          <meshStandardMaterial color="#E2E8F0" roughness={0.75} />
        </mesh>
      </group>

      {/* Round Travertine Coffee Table */}
      <group position={[-2.5, 0.08, 0.9]}>
        <mesh position={[0, 0.18, 0]} castShadow>
          <cylinderGeometry args={[0.2, 0.26, 0.34, 16]} />
          <meshStandardMaterial color="#CBD5E1" roughness={0.6} />
        </mesh>
        <mesh position={[0, 0.36, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.62, 0.62, 0.06, 24]} />
          <meshStandardMaterial color="#F1F5F9" roughness={0.3} />
        </mesh>
      </group>

      {/* Media Console & Widescreen */}
      <mesh position={[-2.4, 0.3, -0.35]} castShadow receiveShadow>
        <boxGeometry args={[2.3, 0.44, 0.45]} />
        <meshStandardMaterial color="#1E293B" roughness={0.45} />
      </mesh>
      <mesh position={[-2.4, 0.9, -0.4]} castShadow>
        <boxGeometry args={[1.6, 0.82, 0.06]} />
        <meshStandardMaterial
          color="#0F172A"
          emissive={accentColor}
          emissiveIntensity={isNight ? 0.38 : 0.14}
        />
      </mesh>

      {/* Kitchen Waterfall Island, Cabinetry & Barstools */}
      <group position={[2.2, 0.08, -2.5]}>
        <mesh position={[0, 0.45, -1.35]} castShadow receiveShadow>
          <boxGeometry args={[4.2, 0.9, 0.75]} />
          <meshStandardMaterial color="#F8FAFC" roughness={0.4} />
        </mesh>
        <mesh position={[0, 0.92, -1.35]} castShadow>
          <boxGeometry args={[4.3, 0.07, 0.8]} />
          <meshStandardMaterial color="#0F172A" roughness={0.2} metalness={0.2} />
        </mesh>
        {/* Upper cabinetry */}
        <mesh position={[0, 1.95, -1.55]} castShadow>
          <boxGeometry args={[4.1, 0.75, 0.4]} />
          <meshStandardMaterial color="#334155" roughness={0.5} />
        </mesh>
        {/* Island */}
        <mesh position={[0, 0.45, 0.45]} castShadow receiveShadow>
          <boxGeometry args={[2.5, 0.9, 0.92]} />
          <meshStandardMaterial color="#1E293B" roughness={0.45} />
        </mesh>
        <mesh position={[0, 0.92, 0.45]} castShadow>
          <boxGeometry args={[2.6, 0.08, 1.02]} />
          <meshStandardMaterial color="#F1F5F9" roughness={0.18} />
        </mesh>
        {/* 3 Barstools */}
        {[-0.8, 0, 0.8].map((bx, idx) => (
          <group key={idx} position={[bx, 0, 1.15]}>
            <mesh position={[0, 0.32, 0]} castShadow>
              <cylinderGeometry args={[0.04, 0.14, 0.62, 10]} />
              <meshStandardMaterial color="#0F172A" metalness={0.6} roughness={0.3} />
            </mesh>
            <mesh position={[0, 0.64, 0]} castShadow>
              <cylinderGeometry args={[0.18, 0.18, 0.06, 14]} />
              <meshStandardMaterial color="#9A6B42" roughness={0.55} />
            </mesh>
          </group>
        ))}
        {/* Island Pendant Lights */}
        <PendantLight position={[-0.55, 2.3, 0.45]} isNight={isNight} />
        <PendantLight position={[0.55, 2.3, 0.45]} isNight={isNight} />
      </group>

      {/* Dining Table + 4 Chairs */}
      <group position={[2.2, 0.08, 1.5]}>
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

function UpperSuiteFurniture({ isNight, accentColor }: { isNight: boolean; accentColor: string }) {
  const y = 3.0;
  return (
    <group>
      {/* Bedroom Rug */}
      <mesh position={[-2.6, y + 0.015, -2.0]} receiveShadow>
        <boxGeometry args={[3.2, 0.02, 2.8]} />
        <meshStandardMaterial color="#334155" roughness={0.95} />
      </mesh>

      {/* Platform Bed */}
      <group position={[-2.6, y, -2.2]}>
        <mesh position={[0, 0.24, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.0, 0.38, 2.3]} />
          <meshStandardMaterial color="#F1F5F9" roughness={0.85} />
        </mesh>
        {/* Blanket throw */}
        <mesh position={[0, 0.46, 0.38]} castShadow>
          <boxGeometry args={[1.98, 0.12, 1.48]} />
          <meshStandardMaterial color={accentColor} roughness={0.78} />
        </mesh>
        {/* Pillows */}
        <mesh position={[-0.45, 0.5, -0.75]} castShadow>
          <boxGeometry args={[0.72, 0.14, 0.42]} />
          <meshStandardMaterial color="#FFFFFF" roughness={0.85} />
        </mesh>
        <mesh position={[0.45, 0.5, -0.75]} castShadow>
          <boxGeometry args={[0.72, 0.14, 0.42]} />
          <meshStandardMaterial color="#FFFFFF" roughness={0.85} />
        </mesh>
        {/* Upholstered Headboard */}
        <mesh position={[0, 0.65, -1.05]} castShadow>
          <boxGeometry args={[2.15, 0.92, 0.14]} />
          <meshStandardMaterial color="#1E293B" roughness={0.65} />
        </mesh>
      </group>

      {/* Study Desk + Bookshelf */}
      <group position={[-2.5, y, 2.4]}>
        <mesh position={[0, 0.72, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.95, 0.08, 0.8]} />
          <meshStandardMaterial color="#7C4F2B" roughness={0.48} />
        </mesh>
        <mesh position={[0, 1.04, -0.18]} castShadow>
          <boxGeometry args={[0.78, 0.44, 0.05]} />
          <meshStandardMaterial
            color="#0F172A"
            emissive={accentColor}
            emissiveIntensity={isNight ? 0.55 : 0.35}
          />
        </mesh>
        {/* Desk Chair */}
        <mesh position={[0, 0.45, 0.65]} castShadow>
          <boxGeometry args={[0.5, 0.5, 0.48]} />
          <meshStandardMaterial color="#334155" roughness={0.7} />
        </mesh>
      </group>

      {/* Bookshelf */}
      <mesh position={[-4.55, y + 1.05, 0.2]} castShadow receiveShadow>
        <boxGeometry args={[0.48, 2.1, 1.6]} />
        <meshStandardMaterial color="#334155" roughness={0.65} />
      </mesh>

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
      <meshStandardMaterial
        color="#E2E8F0"
        emissive={accentColor}
        emissiveIntensity={0.05}
        roughness={0.75}
      />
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
  floorTheme = 'oak',
  wallTheme = 'plaster',
}: ProceduralHouseProps) {
  const [hoverTile, setHoverTile] = useState<[number, number, 1 | 2] | null>(null);

  const oakTex = useMemo(() => getProceduralTexture('wood', 4, 4), []);
  const walnutTex = useMemo(() => getProceduralTexture('walnut', 4, 4), []);
  const tileTex = useMemo(() => getProceduralTexture('tile', 4, 3), []);
  const marbleTex = useMemo(() => getProceduralTexture('marble', 3, 3), []);
  const brickTex = useMemo(() => getProceduralTexture('brick', 3, 2), []);
  const roofTex = useMemo(() => getProceduralTexture('roof', 5, 4), []);

  const floorTex =
    floorTheme === 'walnut'
      ? walnutTex
      : floorTheme === 'marble'
        ? marbleTex
        : floorTheme === 'slate'
          ? tileTex
          : oakTex;

  const floorTint =
    floorTheme === 'walnut'
      ? '#C69F83'
      : floorTheme === 'marble'
        ? '#F8FAFC'
        : floorTheme === 'slate'
          ? '#94A3B8'
          : '#D6B08A';

  const wallMap = wallTheme === 'brick' ? brickTex : null;
  const wallTint =
    wallTheme === 'charcoal'
      ? '#334155'
      : wallTheme === 'brick'
        ? '#D6C4BC'
        : '#EDEAE4';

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
      {/* Entry Stone Terrace & Porch Steps */}
      <mesh position={[0, 0.02, 4.7]} receiveShadow>
        <boxGeometry args={[10.4, 0.08, 2.2]} />
        <meshStandardMaterial color="#475569" roughness={0.85} />
      </mesh>
      <mesh position={[0, 0.01, 6.0]} receiveShadow>
        <boxGeometry args={[3.2, 0.04, 0.8]} />
        <meshStandardMaterial color="#64748B" roughness={0.85} />
      </mesh>

      {/* Cantilevered Entrance Canopy + Porch Downlight */}
      <group position={[0, 2.7, 4.3]} userData={{ noWalkBlock: true }}>
        <mesh castShadow userData={{ noWalkBlock: true }}>
          <boxGeometry args={[2.8, 0.14, 1.3]} />
          <meshStandardMaterial color="#0F172A" metalness={0.5} roughness={0.35} />
        </mesh>
        <mesh position={[0, -0.075, 0.1]} userData={{ noWalkBlock: true }}>
          <boxGeometry args={[0.9, 0.02, 0.18]} />
          <meshStandardMaterial
            color="#FEF3C7"
            emissive="#FBBF24"
            emissiveIntensity={isNight ? 2.2 : 0.2}
          />
        </mesh>
        {isNight && (
          <pointLight
            position={[0, -0.25, 0.2]}
            color="#FDE68A"
            intensity={3.0}
            distance={6}
            decay={2}
          />
        )}
      </group>

      {/* LEVEL 1: Ground Floor */}
      {showGround && (
        <group>
          <mesh
            position={[-2.5, 0.04, -0.5]}
            receiveShadow
            onPointerMove={handleFloorPointerMove(1)}
            onClick={handleFloorClick(1)}
          >
            <boxGeometry args={[5.2, 0.1, 8.6]} />
            <meshStandardMaterial map={floorTex ?? undefined} color={floorTint} roughness={0.6} />
          </mesh>
          <mesh
            position={[2.5, 0.04, -0.5]}
            receiveShadow
            onPointerMove={handleFloorPointerMove(1)}
            onClick={handleFloorClick(1)}
          >
            <boxGeometry args={[5.0, 0.1, 8.6]} />
            <meshStandardMaterial
              map={(floorTheme === 'oak' ? tileTex : floorTex) ?? undefined}
              color={floorTheme === 'oak' ? '#E2E8F0' : floorTint}
              roughness={0.45}
            />
          </mesh>

          <SmartWall
            position={[0, 1.48, -4.75]}
            size={[10.2, WALL_HEIGHT, 0.22]}
            outwardNormal={[0, 0, -1]}
            cutawayMode={cutawayMode}
            map={wallMap}
            color={wallTint}
            hasWindow
          />
          <SmartWall
            position={[-5.0, 1.48, -0.5]}
            size={[0.22, WALL_HEIGHT, 8.5]}
            outwardNormal={[-1, 0, 0]}
            cutawayMode={cutawayMode}
            map={wallMap}
            color={wallTint}
            hasWindow
          />
          <SmartWall
            position={[5.0, 1.48, -0.5]}
            size={[0.22, WALL_HEIGHT, 8.5]}
            outwardNormal={[1, 0, 0]}
            cutawayMode={cutawayMode}
            map={wallMap}
            color={wallTint}
            hasWindow
          />
          <SmartWall
            position={[-2.9, 1.48, 3.75]}
            size={[4.4, WALL_HEIGHT, 0.22]}
            outwardNormal={[0, 0, 1]}
            cutawayMode={cutawayMode}
            map={wallMap}
            color={wallTint}
            hasWindow
          />
          <SmartWall
            position={[2.9, 1.48, 3.75]}
            size={[4.4, WALL_HEIGHT, 0.22]}
            outwardNormal={[0, 0, 1]}
            cutawayMode={cutawayMode}
            map={wallMap}
            color={wallTint}
            hasWindow
          />

          <SmartWall
            position={[0, 1.48, -2.5]}
            size={[0.16, WALL_HEIGHT, 4.2]}
            outwardNormal={[1, 0, 0]}
            cutawayMode={cutawayMode}
            color="#F1F5F9"
          />

          <LivingRoomFurniture isNight={isNight} accentColor={accentColor} />
          <FrontDoor walkerPositionRef={walkerPositionRef} cutawayMode={cutawayMode} />
          <Staircase position={[3.8, 0.08, 0.2]} isNight={isNight} />
        </group>
      )}

      {/* LEVEL 2: Upper Loft */}
      {showUpper && (
        <group>
          <mesh
            position={[-2.5, 2.94, -0.5]}
            castShadow
            receiveShadow
            onPointerMove={handleFloorPointerMove(2)}
            onClick={handleFloorClick(2)}
          >
            <boxGeometry args={[5.2, 0.14, 8.6]} />
            <meshStandardMaterial map={floorTex ?? undefined} color={floorTint} roughness={0.6} />
          </mesh>
          <mesh
            position={[2.5, 2.94, 2.1]}
            castShadow
            receiveShadow
            onPointerMove={handleFloorPointerMove(2)}
            onClick={handleFloorClick(2)}
          >
            <boxGeometry args={[5.0, 0.14, 3.4]} />
            <meshStandardMaterial map={floorTex ?? undefined} color={floorTint} roughness={0.6} />
          </mesh>
          <mesh
            position={[2.5, 2.94, -3.9]}
            castShadow
            receiveShadow
            onPointerMove={handleFloorPointerMove(2)}
            onClick={handleFloorClick(2)}
          >
            <boxGeometry args={[5.0, 0.14, 1.8]} />
            <meshStandardMaterial map={floorTex ?? undefined} color={floorTint} roughness={0.6} />
          </mesh>

          {/* Glass Balcony Railing with top rail */}
          <mesh position={[0.15, 3.45, -1.3]} castShadow>
            <boxGeometry args={[0.06, 0.9, 3.4]} />
            <meshStandardMaterial color="#7DD3FC" transparent opacity={0.32} roughness={0.1} />
          </mesh>
          <mesh position={[0.15, 3.92, -1.3]} castShadow>
            <boxGeometry args={[0.1, 0.06, 3.44]} />
            <meshStandardMaterial color="#0F172A" metalness={0.7} roughness={0.3} />
          </mesh>

          <SmartWall
            position={[-2.5, 4.38, -4.75]}
            size={[5.2, WALL_HEIGHT, 0.22]}
            outwardNormal={[0, 0, -1]}
            cutawayMode={cutawayMode}
            color={wallTint}
            map={wallMap}
            hasWindow
          />
          <SmartWall
            position={[2.5, 4.38, -4.75]}
            size={[5.0, WALL_HEIGHT, 0.22]}
            outwardNormal={[0, 0, -1]}
            cutawayMode={cutawayMode}
            color={wallTint}
            map={wallMap}
            hasWindow
          />
          <SmartWall
            position={[-5.0, 4.38, -0.5]}
            size={[0.22, WALL_HEIGHT, 8.5]}
            outwardNormal={[-1, 0, 0]}
            cutawayMode={cutawayMode}
            color={wallTint}
            map={wallMap}
            hasWindow
          />
          <SmartWall
            position={[0, 4.38, 3.75]}
            size={[10.2, WALL_HEIGHT, 0.22]}
            outwardNormal={[0, 0, 1]}
            cutawayMode={cutawayMode}
            color={wallTint}
            map={wallMap}
            hasWindow
          />
          <SmartWall
            position={[5.0, 4.38, -0.5]}
            size={[0.22, WALL_HEIGHT, 8.5]}
            outwardNormal={[1, 0, 0]}
            cutawayMode={cutawayMode}
            color={wallTint}
            map={wallMap}
          />

          <UpperSuiteFurniture isNight={isNight} accentColor={accentColor} />
        </group>
      )}

      {/* Architectural Roof with Skylight over Stairwell */}
      {showRoof && (
        <group position={[0, 5.95, -0.5]}>
          <mesh position={[-2.8, 0, 0]} castShadow receiveShadow>
            <boxGeometry args={[5.8, 0.26, 9.8]} />
            <meshStandardMaterial map={roofTex ?? undefined} color="#1E293B" roughness={0.6} />
          </mesh>
          <mesh position={[2.8, 0, -3.4]} castShadow receiveShadow>
            <boxGeometry args={[5.6, 0.26, 3.0]} />
            <meshStandardMaterial map={roofTex ?? undefined} color="#1E293B" roughness={0.6} />
          </mesh>
          <mesh position={[2.8, 0, 3.1]} castShadow receiveShadow>
            <boxGeometry args={[5.6, 0.26, 3.6]} />
            <meshStandardMaterial map={roofTex ?? undefined} color="#1E293B" roughness={0.6} />
          </mesh>
          {/* Glass skylight glazing over stairs */}
          <mesh position={[2.8, 0.06, -0.15]}>
            <boxGeometry args={[5.4, 0.08, 3.5]} />
            <meshStandardMaterial
              color="#7DD3FC"
              transparent
              opacity={0.32}
              metalness={0.25}
              roughness={0.08}
            />
          </mesh>
        </group>
      )}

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
