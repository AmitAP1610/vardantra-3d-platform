'use client';

import { useEffect, useRef, type MutableRefObject } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

export type WalkPerspective = 'first' | 'third';

export interface WalkInputState {
  forward: number;
  strafe: number;
  up: number;
}

export interface WalkSpawnPoint {
  position: [number, number, number];
  yaw: number;
  seq: number;
}

interface WalkSimulationRigProps {
  enabled: boolean;
  perspective: WalkPerspective;
  flyMode: boolean;
  accentColor: string;
  buildingGroupRef: MutableRefObject<THREE.Group | null>;
  walkerPosRef: MutableRefObject<THREE.Vector3>;
  walkInputRef?: MutableRefObject<WalkInputState>;
  spawnPoint: WalkSpawnPoint;
  pointerLockRequestSeq: number;
  onPointerLockChange?: (locked: boolean) => void;
}

// Real-world human capsule & Earth gravity constants (SI units: meters, seconds)
const BODY_RADIUS = 0.36;
const BODY_HEIGHT = 1.72;
const EYE_HEIGHT = 1.62;
const STEP_HEIGHT = 0.42;
const GRAVITY = 9.81;
const JUMP_SPEED = 4.6;
const MAX_SUBSTEP = 0.08;

const RADIAL_DIRS: ReadonlyArray<[number, number]> = Array.from({ length: 8 }, (_, i) => {
  const angle = (i * Math.PI) / 4;
  return [Math.cos(angle), Math.sin(angle)];
});

const PROBE_HEIGHTS: ReadonlyArray<number> = [0.46, 0.96, 1.46];

const FOOT_OFFSETS: ReadonlyArray<[number, number]> = [
  [0, 0],
  [0.16, 0],
  [-0.16, 0],
  [0, 0.16],
  [0, -0.16],
];

function WalkerAvatar({
  avatarRef,
  leftLegRef,
  rightLegRef,
  leftArmRef,
  rightArmRef,
  accentColor,
}: {
  avatarRef: MutableRefObject<THREE.Group | null>;
  leftLegRef: MutableRefObject<THREE.Mesh | null>;
  rightLegRef: MutableRefObject<THREE.Mesh | null>;
  leftArmRef: MutableRefObject<THREE.Mesh | null>;
  rightArmRef: MutableRefObject<THREE.Mesh | null>;
  accentColor: string;
}) {
  return (
    <group ref={avatarRef}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]}>
        <ringGeometry args={[0.32, 0.4, 24]} />
        <meshBasicMaterial color={accentColor} transparent opacity={0.75} />
      </mesh>

      <mesh ref={leftLegRef} position={[-0.11, 0.42, 0]} castShadow>
        <boxGeometry args={[0.15, 0.78, 0.17]} />
        <meshStandardMaterial color="#1E293B" roughness={0.65} />
      </mesh>
      <mesh ref={rightLegRef} position={[0.11, 0.42, 0]} castShadow>
        <boxGeometry args={[0.15, 0.78, 0.17]} />
        <meshStandardMaterial color="#1E293B" roughness={0.65} />
      </mesh>

      <mesh position={[0, 1.08, 0]} castShadow>
        <boxGeometry args={[0.42, 0.58, 0.24]} />
        <meshStandardMaterial color="#F8FAFC" roughness={0.5} />
      </mesh>

      <mesh position={[0, 1.12, 0.13]} castShadow>
        <boxGeometry args={[0.26, 0.34, 0.06]} />
        <meshStandardMaterial
          color={accentColor}
          emissive={accentColor}
          emissiveIntensity={0.35}
          roughness={0.35}
        />
      </mesh>

      <mesh ref={leftArmRef} position={[-0.29, 1.06, 0]} castShadow>
        <boxGeometry args={[0.12, 0.52, 0.14]} />
        <meshStandardMaterial color="#CBD5E1" roughness={0.55} />
      </mesh>
      <mesh ref={rightArmRef} position={[0.29, 1.06, 0]} castShadow>
        <boxGeometry args={[0.12, 0.52, 0.14]} />
        <meshStandardMaterial color="#CBD5E1" roughness={0.55} />
      </mesh>

      <mesh position={[0, 1.54, 0]} castShadow>
        <sphereGeometry args={[0.18, 16, 16]} />
        <meshStandardMaterial color="#E2E8F0" roughness={0.45} />
      </mesh>
      <mesh position={[0, 1.56, -0.14]}>
        <boxGeometry args={[0.22, 0.08, 0.08]} />
        <meshStandardMaterial
          color={accentColor}
          emissive={accentColor}
          emissiveIntensity={0.6}
        />
      </mesh>
    </group>
  );
}

function collectSolidMeshes(root: THREE.Object3D | null, out: THREE.Object3D[]): void {
  out.length = 0;
  if (!root) return;
  root.traverse((obj) => {
    if (obj.userData?.noWalkBlock) return;
    if ((obj as THREE.Mesh).isMesh && obj.visible) {
      out.push(obj);
    }
  });
}

export function WalkSimulationRig({
  enabled,
  perspective,
  flyMode,
  accentColor,
  buildingGroupRef,
  walkerPosRef,
  walkInputRef,
  spawnPoint,
  pointerLockRequestSeq,
  onPointerLockChange,
}: WalkSimulationRigProps) {
  const { camera, gl, invalidate } = useThree();

  const keysRef = useRef<Set<string>>(new Set());
  const draggingRef = useRef(false);
  const lastPointerRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const yawPitchRef = useRef<{ yaw: number; pitch: number }>({ yaw: 0, pitch: -0.06 });
  const velocityRef = useRef(new THREE.Vector3());
  const groundedRef = useRef(true);
  const stridePhaseRef = useRef(0);
  const avatarYawRef = useRef(0);
  const solidMeshesRef = useRef<THREE.Object3D[]>([]);

  const avatarRef = useRef<THREE.Group | null>(null);
  const leftLegRef = useRef<THREE.Mesh | null>(null);
  const rightLegRef = useRef<THREE.Mesh | null>(null);
  const leftArmRef = useRef<THREE.Mesh | null>(null);
  const rightArmRef = useRef<THREE.Mesh | null>(null);

  const forwardVecRef = useRef(new THREE.Vector3());
  const rightVecRef = useRef(new THREE.Vector3());
  const desiredVelRef = useRef(new THREE.Vector3());
  const raycasterRef = useRef(new THREE.Raycaster());
  const rayOriginRef = useRef(new THREE.Vector3());
  const rayDirRef = useRef(new THREE.Vector3());
  const downDirRef = useRef(new THREE.Vector3(0, -1, 0));
  const upDirRef = useRef(new THREE.Vector3(0, 1, 0));
  const camTargetRef = useRef(new THREE.Vector3());
  const camDesiredRef = useRef(new THREE.Vector3());
  const camRayDirRef = useRef(new THREE.Vector3());
  const normalMatrixRef = useRef(new THREE.Matrix3());
  const worldNormalRef = useRef(new THREE.Vector3());
  const eulerRef = useRef(new THREE.Euler(0, 0, 0, 'YXZ'));

  useEffect(() => {
    if (!enabled) return;
    walkerPosRef.current.set(...spawnPoint.position);
    velocityRef.current.set(0, 0, 0);
    groundedRef.current = true;
    yawPitchRef.current = { yaw: spawnPoint.yaw, pitch: perspective === 'third' ? -0.22 : -0.04 };
    avatarYawRef.current = spawnPoint.yaw;
    invalidate();
  }, [enabled, spawnPoint, perspective, walkerPosRef, invalidate]);

  useEffect(() => {
    if (!enabled || pointerLockRequestSeq === 0) return;
    const dom = gl.domElement;
    if (document.pointerLockElement !== dom && dom.requestPointerLock) {
      try {
        dom.requestPointerLock();
      } catch {
        // Ignore browser rejections
      }
    }
  }, [enabled, pointerLockRequestSeq, gl]);

  useEffect(() => {
    if (!enabled) {
      if (document.pointerLockElement === gl.domElement && document.exitPointerLock) {
        document.exitPointerLock();
      }
      return;
    }

    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;
      keysRef.current.add(e.code);
      invalidate();
    };
    const onKeyUp = (e: KeyboardEvent) => {
      keysRef.current.delete(e.code);
    };

    const dom = gl.domElement;
    const onPointerDown = (e: PointerEvent) => {
      if (e.button !== 0) return;
      draggingRef.current = true;
      lastPointerRef.current = { x: e.clientX, y: e.clientY };
    };
    const onPointerMove = (e: PointerEvent) => {
      const isLocked = document.pointerLockElement === dom;
      if (!isLocked && !draggingRef.current) return;

      const dx = isLocked ? e.movementX : e.clientX - lastPointerRef.current.x;
      const dy = isLocked ? e.movementY : e.clientY - lastPointerRef.current.y;
      if (!isLocked) {
        lastPointerRef.current = { x: e.clientX, y: e.clientY };
      }

      const sensitivity = isLocked ? 0.0024 : 0.0045;
      yawPitchRef.current.yaw -= dx * sensitivity;
      yawPitchRef.current.pitch = THREE.MathUtils.clamp(
        yawPitchRef.current.pitch - dy * sensitivity,
        -1.15,
        0.95
      );
      invalidate();
    };
    const onPointerUp = () => {
      draggingRef.current = false;
    };
    const onLockChange = () => {
      onPointerLockChange?.(document.pointerLockElement === dom);
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    dom.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    document.addEventListener('pointerlockchange', onLockChange);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      dom.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      document.removeEventListener('pointerlockchange', onLockChange);
    };
  }, [enabled, gl, invalidate, onPointerLockChange]);

  useFrame((_, delta) => {
    if (!enabled) return;

    const dt = Math.min(delta, 0.05);
    const keys = keysRef.current;
    const ext = walkInputRef?.current;

    const forwardVec = forwardVecRef.current;
    const rightVec = rightVecRef.current;
    const desiredVel = desiredVelRef.current;
    const raycaster = raycasterRef.current;
    const rayOrigin = rayOriginRef.current;
    const rayDir = rayDirRef.current;
    const downDir = downDirRef.current;
    const upDir = upDirRef.current;
    const camTarget = camTargetRef.current;
    const camDesired = camDesiredRef.current;
    const camRayDir = camRayDirRef.current;
    const normalMatrix = normalMatrixRef.current;
    const worldNormal = worldNormalRef.current;
    const euler = eulerRef.current;

    let moveF = ext ? ext.forward : 0;
    let moveS = ext ? ext.strafe : 0;
    let moveU = ext ? ext.up : 0;

    if (keys.has('KeyW') || keys.has('ArrowUp')) moveF += 1;
    if (keys.has('KeyS') || keys.has('ArrowDown')) moveF -= 1;
    if (keys.has('KeyD') || keys.has('ArrowRight')) moveS += 1;
    if (keys.has('KeyA') || keys.has('ArrowLeft')) moveS -= 1;
    if (flyMode) {
      if (keys.has('KeyE') || keys.has('Space')) moveU += 1;
      if (keys.has('KeyQ') || keys.has('KeyC')) moveU -= 1;
    }

    const sprint = keys.has('ShiftLeft') || keys.has('ShiftRight') ? 1.8 : 1;
    const maxSpeed = 4.4 * sprint;

    forwardVec.set(-Math.sin(yawPitchRef.current.yaw), 0, -Math.cos(yawPitchRef.current.yaw));
    rightVec.set(Math.cos(yawPitchRef.current.yaw), 0, -Math.sin(yawPitchRef.current.yaw));

    desiredVel.set(0, 0, 0);
    if (moveF !== 0 || moveS !== 0) {
      desiredVel
        .addScaledVector(forwardVec, moveF)
        .addScaledVector(rightVec, moveS)
        .normalize()
        .multiplyScalar(maxSpeed);
    }

    // Horizontal acceleration & ground/air friction
    const accelRate = groundedRef.current || flyMode ? 14 : 5;
    const accelFactor = 1 - Math.exp(-accelRate * dt);
    const vel = velocityRef.current;
    vel.x = THREE.MathUtils.lerp(vel.x, desiredVel.x, accelFactor);
    vel.z = THREE.MathUtils.lerp(vel.z, desiredVel.z, accelFactor);

    const pos = walkerPosRef.current;
    const solidMeshes = solidMeshesRef.current;
    if (flyMode) {
      solidMeshes.length = 0;
    } else {
      collectSolidMeshes(buildingGroupRef.current, solidMeshes);
    }

    // 1. Sub-stepped horizontal movement + 3-height 8-way capsule wall collision & sliding
    const totalDx = vel.x * dt;
    const totalDz = vel.z * dt;
    const totalHorizDist = Math.hypot(totalDx, totalDz);
    const substeps = Math.max(1, Math.ceil(totalHorizDist / MAX_SUBSTEP));
    const stepDx = totalDx / substeps;
    const stepDz = totalDz / substeps;

    for (let s = 0; s < substeps; s++) {
      pos.x = THREE.MathUtils.clamp(pos.x + stepDx, -36, 36);
      pos.z = THREE.MathUtils.clamp(pos.z + stepDz, -36, 36);

      if (!flyMode && solidMeshes.length > 0) {
        // Resolve penetrations against walls/furniture at shin, waist, and chest heights
        for (let p = 0; p < PROBE_HEIGHTS.length; p++) {
          const probeY = pos.y + PROBE_HEIGHTS[p];
          for (let d = 0; d < RADIAL_DIRS.length; d++) {
            const [rx, rz] = RADIAL_DIRS[d];
            rayOrigin.set(pos.x, probeY, pos.z);
            rayDir.set(rx, 0, rz);
            raycaster.set(rayOrigin, rayDir);
            raycaster.far = BODY_RADIUS;
            const hits = raycaster.intersectObjects(solidMeshes, false);
            if (hits.length > 0) {
              const hit = hits[0];
              // Compute horizontal push-out normal
              let nx = -rx;
              let nz = -rz;
              if (hit.face) {
                normalMatrix.getNormalMatrix(hit.object.matrixWorld);
                worldNormal.copy(hit.face.normal).applyMatrix3(normalMatrix).normalize();
                const horizLen = Math.hypot(worldNormal.x, worldNormal.z);
                if (horizLen > 0.25) {
                  nx = worldNormal.x / horizLen;
                  nz = worldNormal.z / horizLen;
                }
              }
              // Only push outward if normal opposes the ray direction
              if (nx * rx + nz * rz > 0) {
                nx = -rx;
                nz = -rz;
              }
              const push = BODY_RADIUS - hit.distance + 0.002;
              pos.x += nx * push;
              pos.z += nz * push;

              // Cancel velocity component going into the wall so player slides cleanly
              const vDotN = vel.x * nx + vel.z * nz;
              if (vDotN < 0) {
                vel.x -= vDotN * nx;
                vel.z -= vDotN * nz;
              }
            }
          }
        }
      }
    }

    // 2. Vertical real-world physics: Gravity, Jump, Ceiling check, Stair/Floor support
    if (flyMode) {
      vel.y = THREE.MathUtils.lerp(vel.y, moveU * 4.2 * sprint, 1 - Math.exp(-10 * dt));
      pos.y = THREE.MathUtils.clamp(pos.y + vel.y * dt, 0, 22);
      groundedRef.current = false;
    } else {
      // Jump impulse when grounded
      if (groundedRef.current && (keys.has('Space') || moveU > 0)) {
        vel.y = JUMP_SPEED;
        groundedRef.current = false;
      } else if (!groundedRef.current) {
        vel.y -= GRAVITY * dt;
      }

      // Apply vertical displacement with ceiling check if rising
      if (vel.y > 0 && solidMeshes.length > 0) {
        rayOrigin.set(pos.x, pos.y + BODY_HEIGHT - 0.25, pos.z);
        raycaster.set(rayOrigin, upDir);
        raycaster.far = vel.y * dt + 0.28;
        const ceilHits = raycaster.intersectObjects(solidMeshes, false);
        if (ceilHits.length > 0) {
          vel.y = 0;
        }
      }

      pos.y += vel.y * dt;

      // Ground & Stair detection across footprint
      let highestWalkableY = 0;
      if (solidMeshes.length > 0) {
        const probeStartY = pos.y + STEP_HEIGHT;
        for (let f = 0; f < FOOT_OFFSETS.length; f++) {
          const [ox, oz] = FOOT_OFFSETS[f];
          rayOrigin.set(pos.x + ox, probeStartY, pos.z + oz);
          raycaster.set(rayOrigin, downDir);
          raycaster.far = 12.0;
          const downHits = raycaster.intersectObjects(solidMeshes, false);
          for (let h = 0; h < downHits.length; h++) {
            const hit = downHits[h];
            // Only stand on walkable horizontal/sloped surfaces (not vertical wall edges)
            if (hit.face) {
              normalMatrix.getNormalMatrix(hit.object.matrixWorld);
              worldNormal.copy(hit.face.normal).applyMatrix3(normalMatrix).normalize();
              if (worldNormal.y < 0.55) continue;
            }
            if (hit.point.y <= pos.y + STEP_HEIGHT && hit.point.y > highestWalkableY) {
              highestWalkableY = hit.point.y;
            }
            break;
          }
        }
      }

      // Land / stay grounded vs fall under gravity
      if (vel.y <= 0 && pos.y <= highestWalkableY + 0.08) {
        pos.y = highestWalkableY;
        vel.y = 0;
        groundedRef.current = true;
      } else if (pos.y <= 0) {
        pos.y = 0;
        vel.y = 0;
        groundedRef.current = true;
      } else {
        groundedRef.current = false;
      }
    }

    // 3. Stride, Head-Bob & Avatar Pose
    const horizSpeed = Math.hypot(vel.x, vel.z);
    const isMoving = horizSpeed > 0.14;

    if (isMoving && (groundedRef.current || flyMode)) {
      stridePhaseRef.current += dt * horizSpeed * 2.6;
      const moveAngle = Math.atan2(-vel.x, -vel.z);
      let diff = moveAngle - avatarYawRef.current;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      avatarYawRef.current += diff * Math.min(1, dt * 14);
    } else {
      stridePhaseRef.current = 0;
    }

    const bob =
      isMoving && groundedRef.current ? Math.sin(stridePhaseRef.current * 2) * 0.04 : 0;

    if (perspective === 'third' && avatarRef.current) {
      avatarRef.current.position.set(pos.x, pos.y, pos.z);
      avatarRef.current.rotation.y = avatarYawRef.current;

      const swing = isMoving && groundedRef.current ? Math.sin(stridePhaseRef.current) * 0.55 : 0;
      if (leftLegRef.current) leftLegRef.current.rotation.x = swing;
      if (rightLegRef.current) rightLegRef.current.rotation.x = -swing;
      if (leftArmRef.current) leftArmRef.current.rotation.x = -swing * 0.75;
      if (rightArmRef.current) rightArmRef.current.rotation.x = swing * 0.75;
    }

    // 4. Camera Placement (with camera-wall obstacle pull-in in 3rd Person)
    if (perspective === 'first') {
      camera.position.set(pos.x, pos.y + EYE_HEIGHT + bob, pos.z);
      euler.set(yawPitchRef.current.pitch, yawPitchRef.current.yaw, 0, 'YXZ');
      camera.quaternion.setFromEuler(euler);
    } else {
      const targetDist = 4.4;
      const camYaw = yawPitchRef.current.yaw;
      const camPitch = THREE.MathUtils.clamp(yawPitchRef.current.pitch, -0.85, 0.25);

      const horizDist = targetDist * Math.cos(camPitch);
      const vertOffset = 1.85 - targetDist * Math.sin(camPitch);

      camTarget.set(pos.x, pos.y + 1.38, pos.z);
      camDesired.set(
        pos.x + Math.sin(camYaw) * horizDist,
        Math.max(0.55, pos.y + vertOffset),
        pos.z + Math.cos(camYaw) * horizDist
      );

      if (!flyMode && solidMeshes.length > 0) {
        camRayDir.subVectors(camDesired, camTarget);
        const camDist = camRayDir.length();
        if (camDist > 0.1) {
          camRayDir.divideScalar(camDist);
          raycaster.set(camTarget, camRayDir);
          raycaster.far = camDist;
          const camHits = raycaster.intersectObjects(solidMeshes, false);
          if (camHits.length > 0) {
            const safeDist = Math.max(0.7, camHits[0].distance - 0.25);
            camDesired.copy(camTarget).addScaledVector(camRayDir, safeDist);
          }
        }
      }

      camera.position.lerp(camDesired, Math.min(1, dt * 14));
      camera.lookAt(camTarget);
    }

    if (
      isMoving ||
      !groundedRef.current ||
      Math.abs(vel.y) > 0.02 ||
      draggingRef.current
    ) {
      invalidate();
    }
  });

  if (!enabled || perspective !== 'third') return null;

  return (
    <WalkerAvatar
      avatarRef={avatarRef}
      leftLegRef={leftLegRef}
      rightLegRef={rightLegRef}
      leftArmRef={leftArmRef}
      rightArmRef={rightArmRef}
      accentColor={accentColor}
    />
  );
}
