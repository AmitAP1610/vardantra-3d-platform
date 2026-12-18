'use client';

import { useMemo } from 'react';
import { getProceduralTexture } from './proceduralTextures';

/**
 * Clean, refined architectural site base with stepped plinth, perimeter trim,
 * subtle grid, and soft night cove illumination. Zero trees or cars.
 */
export function NeighborhoodEnvironment({
  isNight = false,
  accentColor = '#00E5FF',
}: {
  isNight?: boolean;
  accentColor?: string;
}) {
  const groundTex = useMemo(() => getProceduralTexture('grass', 20, 20), []);

  return (
    <group>
      {/* Matte horizon ground plane */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.04, 0]} receiveShadow>
        <planeGeometry args={[110, 110]} />
        <meshStandardMaterial
          map={groundTex ?? undefined}
          color={isNight ? '#070B14' : '#161F2E'}
          roughness={0.96}
        />
      </mesh>

      {/* Outer concrete apron */}
      <mesh position={[0, -0.02, 0]} receiveShadow>
        <boxGeometry args={[22, 0.04, 22]} />
        <meshStandardMaterial
          color={isNight ? '#0F172A' : '#253143'}
          roughness={0.88}
        />
      </mesh>

      {/* Inner architectural terrace plinth */}
      <mesh position={[0, -0.005, -0.2]} receiveShadow>
        <boxGeometry args={[15.5, 0.03, 15.5]} />
        <meshStandardMaterial
          color={isNight ? '#151F32' : '#324156'}
          roughness={0.8}
        />
      </mesh>

      {/* Subtle glowing perimeter accent strip at night */}
      <mesh position={[0, 0.008, 7.55]}>
        <boxGeometry args={[15.5, 0.02, 0.06]} />
        <meshStandardMaterial
          color={accentColor}
          emissive={accentColor}
          emissiveIntensity={isNight ? 1.4 : 0.25}
        />
      </mesh>
      <mesh position={[0, 0.008, -7.95]}>
        <boxGeometry args={[15.5, 0.02, 0.06]} />
        <meshStandardMaterial
          color={accentColor}
          emissive={accentColor}
          emissiveIntensity={isNight ? 1.4 : 0.25}
        />
      </mesh>

      <gridHelper
        args={[24, 24, isNight ? '#1E293B' : '#3B4D66', isNight ? '#0F172A' : '#1F2B3D']}
        position={[0, 0.01, 0]}
      />
    </group>
  );
}
