'use client';

import { Component, Suspense, useMemo, type ReactNode } from 'react';
import { Html, useGLTF } from '@react-three/drei';
import * as THREE from 'three';

interface FloorMeshProps {
  glbUrl?: string | null;
  targetSpan?: number;
}

function ProceduralFloor() {
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[18, 14]} />
        <meshStandardMaterial color="#111827" roughness={0.85} />
      </mesh>
      <gridHelper args={[18, 18, '#334155', '#1E293B']} position={[0, 0.01, 0]} />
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

function LoadingBuildingFallback() {
  return (
    <group>
      <mesh position={[0, 1.5, 0]}>
        <boxGeometry args={[8, 3, 8]} />
        <meshStandardMaterial color="#1E293B" wireframe />
      </mesh>
      <Html center position={[0, 2.2, 0]}>
        <div className="whitespace-nowrap rounded-full border border-[#00E5FF]/40 bg-[#090D16]/90 px-4 py-1.5 text-xs font-semibold text-[#00E5FF] shadow-lg backdrop-blur-md">
          Loading 3D Building...
        </div>
      </Html>
    </group>
  );
}

function GltfFloor({ url, targetSpan = 14 }: { url: string; targetSpan?: number }) {
  const { scene } = useGLTF(url);

  const normalized = useMemo(() => {
    const clone = scene.clone(true);
    clone.updateMatrixWorld(true);

    const box = new THREE.Box3().setFromObject(clone);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);

    const maxHoriz = Math.max(size.x, size.z, 0.001);
    const scale = targetSpan / maxHoriz;

    clone.scale.setScalar(scale);
    clone.position.set(
      -center.x * scale,
      -box.min.y * scale,
      -center.z * scale
    );

    clone.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh;
        mesh.castShadow = true;
        mesh.receiveShadow = true;
      }
    });

    return clone;
  }, [scene, targetSpan]);

  return <primitive object={normalized} />;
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

export function FloorMesh({ glbUrl, targetSpan = 14 }: FloorMeshProps) {
  if (!glbUrl) {
    return <ProceduralFloor />;
  }

  return (
    <GltfErrorBoundary fallback={<ProceduralFloor />}>
      <Suspense fallback={<LoadingBuildingFallback />}>
        <GltfFloor url={glbUrl} targetSpan={targetSpan} />
      </Suspense>
    </GltfErrorBoundary>
  );
}
