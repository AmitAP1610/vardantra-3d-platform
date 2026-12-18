'use client';

import { useMemo } from 'react';
import { getProceduralTexture } from './proceduralTextures';

/**
 * Clean, minimal architectural site base with subtle grid lines.
 * No distracting trees, cars, or background clutter.
 */
export function NeighborhoodEnvironment({ isNight = false }: { isNight?: boolean }) {
  const grassTex = useMemo(() => getProceduralTexture('grass', 18, 18), []);

  return (
    <group>
      {/* Clean ground plane */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]} receiveShadow>
        <planeGeometry args={[96, 96]} />
        <meshStandardMaterial
          map={grassTex ?? undefined}
          color={isNight ? '#0B1120' : '#1E293B'}
          roughness={0.95}
        />
      </mesh>

      {/* Subtle architectural site pad around the building */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.005, 0]} receiveShadow>
        <planeGeometry args={[20, 20]} />
        <meshStandardMaterial color={isNight ? '#111827' : '#273244'} roughness={0.9} />
      </mesh>

      <gridHelper
        args={[24, 24, isNight ? '#1E293B' : '#334155', isNight ? '#111827' : '#1E293B']}
        position={[0, 0.005, 0]}
      />
    </group>
  );
}
