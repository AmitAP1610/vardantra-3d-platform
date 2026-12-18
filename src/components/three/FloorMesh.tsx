'use client';

interface FloorMeshProps {
  glbUrl?: string;
}

export function FloorMesh({ glbUrl }: FloorMeshProps) {
  // Procedural fallback floor plane; when glbUrl is provided, GLTF loader can be wired here.
  void glbUrl;
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[16, 12]} />
        <meshStandardMaterial color="#1e293b" />
      </mesh>
      <gridHelper args={[16, 16, '#334155', '#0f172a']} position={[0, 0.01, 0]} />
    </group>
  );
}
