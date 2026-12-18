'use client';

import { Component, type ReactNode, Suspense } from 'react';
import { useGLTF } from '@react-three/drei';

interface FloorMeshProps {
  glbUrl?: string | null;
}

function ProceduralFloor() {
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[18, 14]} />
        <meshStandardMaterial color="#111827" roughness={0.85} />
      </mesh>
      <gridHelper args={[18, 18, '#334155', '#1E293B']} position={[0, 0.01, 0]} />
      {/* Subtle architectural perimeter */}
      <mesh position={[0, 0.25, -7]} receiveShadow>
        <boxGeometry args={[18, 0.5, 0.2]} />
        <meshStandardMaterial color="#1E293B" />
      </mesh>
      <mesh position={[-9, 0.25, 0]} receiveShadow>
        <boxGeometry args={[0.2, 0.5, 14]} />
        <meshStandardMaterial color="#1E293B" />
      </mesh>
    </group>
  );
}

function GltfFloor({ url }: { url: string }) {
  const { scene } = useGLTF(url);
  return <primitive object={scene} />;
}

class GltfErrorBoundary extends Component<
  { children: ReactNode; fallback: ReactNode },
  { hasError: boolean }
> {
  constructor(props: { children: ReactNode; fallback: ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

export function FloorMesh({ glbUrl }: FloorMeshProps) {
  if (!glbUrl) {
    return <ProceduralFloor />;
  }

  return (
    <GltfErrorBoundary fallback={<ProceduralFloor />}>
      <Suspense fallback={<ProceduralFloor />}>
        <GltfFloor url={glbUrl} />
      </Suspense>
    </GltfErrorBoundary>
  );
}
