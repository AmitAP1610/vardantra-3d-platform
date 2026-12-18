'use client';

import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

function Tree({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.7, 0]} castShadow>
        <cylinderGeometry args={[0.12, 0.18, 1.4, 8]} />
        <meshStandardMaterial color="#4A3525" roughness={0.9} />
      </mesh>
      <mesh position={[0, 1.8, 0]} castShadow>
        <dodecahedronGeometry args={[0.85, 1]} />
        <meshStandardMaterial color="#2D5A3C" roughness={0.85} />
      </mesh>
      <mesh position={[0.25, 2.25, 0.15]} castShadow>
        <dodecahedronGeometry args={[0.55, 1]} />
        <meshStandardMaterial color="#376E49" roughness={0.85} />
      </mesh>
    </group>
  );
}

function StreetLamp({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh position={[0, 1.6, 0]} castShadow>
        <cylinderGeometry args={[0.05, 0.07, 3.2, 8]} />
        <meshStandardMaterial color="#1E293B" metalness={0.7} roughness={0.3} />
      </mesh>
      <mesh position={[0, 3.25, 0]}>
        <sphereGeometry args={[0.14, 12, 12]} />
        <meshStandardMaterial
          color="#FFE6B3"
          emissive="#FFCC66"
          emissiveIntensity={1.6}
        />
      </mesh>
    </group>
  );
}

function MovingCar({
  axis,
  laneOffset,
  speed,
  color,
  initialPos,
}: {
  axis: 'x' | 'z';
  laneOffset: number;
  speed: number;
  color: string;
  initialPos: number;
}) {
  const ref = useRef<THREE.Group>(null);
  const posRef = useRef(initialPos);

  useFrame((_, delta) => {
    if (!ref.current) return;
    posRef.current += speed * delta;
    if (posRef.current > 28) posRef.current = -28;
    if (posRef.current < -28) posRef.current = 28;

    if (axis === 'x') {
      ref.current.position.set(posRef.current, 0.25, laneOffset);
      ref.current.rotation.y = speed > 0 ? Math.PI / 2 : -Math.PI / 2;
    } else {
      ref.current.position.set(laneOffset, 0.25, posRef.current);
      ref.current.rotation.y = speed > 0 ? 0 : Math.PI;
    }
  });

  return (
    <group ref={ref}>
      {/* Car body */}
      <mesh position={[0, 0.15, 0]} castShadow>
        <boxGeometry args={[0.9, 0.35, 1.9]} />
        <meshStandardMaterial color={color} metalness={0.6} roughness={0.25} />
      </mesh>
      {/* Cabin */}
      <mesh position={[0, 0.42, -0.1]} castShadow>
        <boxGeometry args={[0.76, 0.28, 1.0]} />
        <meshStandardMaterial color="#0F172A" metalness={0.8} roughness={0.15} />
      </mesh>
      {/* Headlights */}
      <mesh position={[0.28, 0.15, 0.96]}>
        <boxGeometry args={[0.18, 0.08, 0.05]} />
        <meshStandardMaterial color="#FFFBEB" emissive="#FEF08A" emissiveIntensity={2} />
      </mesh>
      <mesh position={[-0.28, 0.15, 0.96]}>
        <boxGeometry args={[0.18, 0.08, 0.05]} />
        <meshStandardMaterial color="#FFFBEB" emissive="#FEF08A" emissiveIntensity={2} />
      </mesh>
    </group>
  );
}

const CONTEXT_BUILDINGS: Array<{
  pos: [number, number, number];
  size: [number, number, number];
  color: string;
}> = [
  { pos: [-18, 4.5, -16], size: [6, 9, 6], color: '#1E293B' },
  { pos: [-9, 6.5, -18], size: [7, 13, 6], color: '#273549' },
  { pos: [14, 5.0, -17], size: [6.5, 10, 6.5], color: '#1E293B' },
  { pos: [20, 7.5, -8], size: [6, 15, 7], color: '#243044' },
  { pos: [-20, 3.5, 10], size: [6, 7, 6], color: '#273549' },
  { pos: [18, 4.0, 15], size: [7, 8, 6], color: '#1E293B' },
];

export function NeighborhoodEnvironment() {
  return (
    <group>
      {/* Ground / City Block */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]} receiveShadow>
        <planeGeometry args={[80, 80]} />
        <meshStandardMaterial color="#161E2B" roughness={0.95} />
      </mesh>

      {/* Main Boulevard (X-axis) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.0, 9.5]} receiveShadow>
        <planeGeometry args={[64, 4.4]} />
        <meshStandardMaterial color="#1F242D" roughness={0.85} />
      </mesh>

      {/* Cross Street (Z-axis) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-11.5, 0.0, 0]} receiveShadow>
        <planeGeometry args={[4.2, 64]} />
        <meshStandardMaterial color="#1F242D" roughness={0.85} />
      </mesh>

      {/* Surrounding Context Buildings */}
      {CONTEXT_BUILDINGS.map((b, idx) => (
        <mesh key={idx} position={b.pos} castShadow receiveShadow>
          <boxGeometry args={b.size} />
          <meshStandardMaterial color={b.color} roughness={0.7} metalness={0.15} />
        </mesh>
      ))}

      {/* Boulevard Trees */}
      <Tree position={[-7, 0, 6.8]} />
      <Tree position={[-2, 0, 6.8]} />
      <Tree position={[3, 0, 6.8]} />
      <Tree position={[8, 0, 6.8]} />
      <Tree position={[-8.8, 0, -4]} />
      <Tree position={[-8.8, 0, 2]} />

      {/* Street Lamps */}
      <StreetLamp position={[-5, 0, 7.1]} />
      <StreetLamp position={[5, 0, 7.1]} />
      <StreetLamp position={[-9.1, 0, -1]} />

      {/* Animated Moving Cars */}
      <MovingCar axis="x" laneOffset={8.6} speed={4.2} color="#E2E8F0" initialPos={-18} />
      <MovingCar axis="x" laneOffset={10.4} speed={-3.6} color="#94A3B8" initialPos={12} />
      <MovingCar axis="z" laneOffset={-12.4} speed={3.8} color="#CBD5E1" initialPos={-10} />
    </group>
  );
}
