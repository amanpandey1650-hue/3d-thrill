import React, { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { DioramaType } from '../../data/adventures';
import { CanvasLoadingFallback, SceneErrorBoundary } from './SceneErrorBoundary';

interface AdventureDiorama3DProps {
  activeDiorama: DioramaType;
  paused: boolean;
  cameraResetTrigger: number;
}

const DIORAMA_CAMERA_PRESETS: Record<
  DioramaType,
  { position: [number, number, number]; target: [number, number, number] }
> = {
  bungee: { position: [4.6, 1.35, 5.8], target: [0, 0.1, 0] },
  rafting: { position: [4.4, 2.8, 5.0], target: [0, 0.1, 0.2] },
  paragliding: { position: [0.4, 2.6, 6.2], target: [0, 1.1, 0] },
  scuba: { position: [4.2, 1.6, 4.9], target: [0, 0.3, 0] },
};

function DioramaCameraController({
  activeDiorama,
  cameraResetTrigger,
}: {
  activeDiorama: DioramaType;
  cameraResetTrigger: number;
}) {
  const { camera } = useThree();
  const controlsRef = useRef<React.ElementRef<typeof OrbitControls>>(null);

  useEffect(() => {
    const preset = DIORAMA_CAMERA_PRESETS[activeDiorama];
    camera.position.set(...preset.position);
    if (controlsRef.current) {
      controlsRef.current.target.set(...preset.target);
      controlsRef.current.update();
    }
  }, [activeDiorama, cameraResetTrigger, camera]);

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enableDamping
      dampingFactor={0.08}
      minDistance={3.0}
      maxDistance={10.5}
      minPolarAngle={0.25}
      maxPolarAngle={Math.PI / 2 - 0.04}
      enablePan={false}
    />
  );
}

/* -------------------------------------------------------------------------- */
/* 1. BUNGEE JUMPING DIORAMA (DAYLIGHT)                                       */
/* -------------------------------------------------------------------------- */

const CORD_SEGMENTS = 24;

function BungeeDiorama({ paused }: { paused: boolean }) {
  const jumperRef = useRef<THREE.Group>(null);
  const cordMeshRef = useRef<THREE.InstancedMesh>(null);
  const riverRef = useRef<THREE.Mesh>(null);

  const physicsRef = useRef({
    y: 2.7,
    vy: 0,
    x: -0.15,
    cycleTime: 0,
  });

  const dummyObj = useMemo(() => new THREE.Object3D(), []);
  const upVec = useMemo(() => new THREE.Vector3(0, 1, 0), []);
  const dirVec = useMemo(() => new THREE.Vector3(), []);
  const startPt = useMemo(() => new THREE.Vector3(0.1, 2.58, 0), []);
  const endPt = useMemo(() => new THREE.Vector3(), []);
  const pA = useMemo(() => new THREE.Vector3(), []);
  const pB = useMemo(() => new THREE.Vector3(), []);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.04);
    const state = physicsRef.current;

    if (!paused) {
      state.cycleTime = (state.cycleTime + dt) % 7.5;
      const t = state.cycleTime;

      const anchorY = 2.58;
      const unstretchedLen = 1.95;

      if (t < 0.75) {
        const p = t / 0.75;
        state.x = THREE.MathUtils.lerp(-0.25, 0.14, p);
        state.y = THREE.MathUtils.lerp(2.74, 2.66, p);
        state.vy = -0.35;
      } else if (t < 5.7) {
        state.x = 0.14 + Math.sin(t * 1.8) * 0.06;
        const subSteps = 3;
        const subDt = dt / subSteps;
        for (let s = 0; s < subSteps; s++) {
          const ext = anchorY - state.y - unstretchedLen;
          const springAccel = ext > 0 ? 27.5 * ext : 0;
          const dampingAccel = ext > 0 ? -1.45 * state.vy : -0.12 * state.vy;
          const ay = -9.8 + springAccel + dampingAccel;
          state.vy += ay * subDt;
          state.y += state.vy * subDt;
          if (state.y < -1.85) {
            state.y = -1.85;
            state.vy = Math.abs(state.vy) * 0.4;
          }
        }
      } else {
        const p = (t - 5.7) / 1.8;
        const ease = p * p * (3 - 2 * p);
        state.y = THREE.MathUtils.lerp(state.y, 2.74, ease * 0.14 + 0.04);
        state.x = THREE.MathUtils.lerp(state.x, -0.25, ease * 0.14 + 0.04);
        state.vy = 0;
      }

      if (riverRef.current) {
        riverRef.current.position.y = -2.35 + Math.sin(t * 2.5) * 0.025;
      }
    }

    if (jumperRef.current) {
      jumperRef.current.position.set(state.x, state.y, 0);
      const isFalling = state.cycleTime >= 0.7 && state.cycleTime < 5.7;
      const targetRotZ = isFalling ? Math.PI * 0.92 : -0.12;
      jumperRef.current.rotation.z = THREE.MathUtils.lerp(
        jumperRef.current.rotation.z,
        targetRotZ,
        0.18
      );
      jumperRef.current.rotation.y = isFalling ? Math.sin(state.cycleTime * 2.1) * 0.35 : 0;
    }

    if (cordMeshRef.current) {
      endPt.set(
        state.x,
        state.y + (state.cycleTime >= 0.7 && state.cycleTime < 5.7 ? 0.28 : -0.16),
        0
      );
      const dist = startPt.distanceTo(endPt);
      const slack = Math.max(0, 1.95 - dist);

      for (let i = 0; i < CORD_SEGMENTS; i++) {
        const u0 = i / CORD_SEGMENTS;
        const u1 = (i + 1) / CORD_SEGMENTS;

        pA.lerpVectors(startPt, endPt, u0);
        pB.lerpVectors(startPt, endPt, u1);

        if (slack > 0.05) {
          pA.x += Math.sin(u0 * Math.PI) * slack * 0.32;
          pB.x += Math.sin(u1 * Math.PI) * slack * 0.32;
          pA.z += Math.sin(u0 * Math.PI) * slack * 0.15;
          pB.z += Math.sin(u1 * Math.PI) * slack * 0.15;
        }

        const segLen = pA.distanceTo(pB);
        dummyObj.position.copy(pA).add(pB).multiplyScalar(0.5);
        dirVec.copy(pB).sub(pA).normalize();
        dummyObj.quaternion.setFromUnitVectors(upVec, dirVec);
        const thickness = THREE.MathUtils.clamp(1.2 - dist * 0.08, 0.55, 1.15);
        dummyObj.scale.set(thickness, Math.max(0.02, segLen * 1.04), thickness);
        dummyObj.updateMatrix();
        cordMeshRef.current.setMatrixAt(i, dummyObj.matrix);
      }
      cordMeshRef.current.instanceMatrix.needsUpdate = true;
    }
  });

  return (
    <group>
      <color attach="background" args={['#E0F2FE']} />
      <fog attach="fog" args={['#E0F2FE', 10, 22]} />
      <ambientLight intensity={1.15} color="#FFFFFF" />
      <directionalLight position={[-6, 10, 6]} intensity={1.6} color="#FFFDF7" />
      <hemisphereLight args={['#FFFFFF', '#BAE6FD', 0.85]} />

      {/* Left & Right Canyon Cliffs (Daylight Stone & Sage Green) */}
      <mesh position={[-3.3, -0.4, -0.2]} rotation={[0, 0.4, 0]}>
        <coneGeometry args={[2.8, 5.4, 6]} />
        <meshStandardMaterial color="#64748B" roughness={0.88} flatShading />
      </mesh>
      <mesh position={[-2.2, 0.7, 0.4]} rotation={[0.1, -0.3, -0.1]}>
        <boxGeometry args={[2.2, 4.2, 3.2]} />
        <meshStandardMaterial color="#475569" roughness={0.85} flatShading />
      </mesh>
      <mesh position={[3.4, -0.3, -0.3]} rotation={[0, -0.5, 0]}>
        <coneGeometry args={[2.9, 5.6, 6]} />
        <meshStandardMaterial color="#64748B" roughness={0.88} flatShading />
      </mesh>
      <mesh position={[2.9, 0.6, 1.3]} rotation={[0, 0.2, 0.08]}>
        <coneGeometry args={[1.6, 3.5, 5]} />
        <meshStandardMaterial color="#0D9488" roughness={0.82} flatShading />
      </mesh>

      {/* Sunlit Himalayan Teal Ganga River */}
      <mesh ref={riverRef} rotation={[-Math.PI / 2, 0, 0]} position={[0.2, -2.35, 0]}>
        <planeGeometry args={[5.5, 9]} />
        <meshStandardMaterial color="#0D9488" roughness={0.28} metalness={0.18} />
      </mesh>

      {/* Cantilever Bungee Platform */}
      <group position={[-1.2, 2.55, 0]}>
        <mesh position={[0.5, 0, 0]}>
          <boxGeometry args={[2.3, 0.14, 0.85]} />
          <meshStandardMaterial color="#334155" metalness={0.45} roughness={0.35} />
        </mesh>
        <mesh position={[1.45, 0.02, 0]}>
          <boxGeometry args={[0.42, 0.16, 0.92]} />
          <meshStandardMaterial color="#EA580C" roughness={0.3} />
        </mesh>
        <mesh position={[0.45, -0.65, 0.3]} rotation={[0, 0, 0.65]}>
          <cylinderGeometry args={[0.045, 0.045, 1.9, 8]} />
          <meshStandardMaterial color="#94A3B8" metalness={0.55} roughness={0.3} />
        </mesh>
        <mesh position={[0.45, -0.65, -0.3]} rotation={[0, 0, 0.65]}>
          <cylinderGeometry args={[0.045, 0.045, 1.9, 8]} />
          <meshStandardMaterial color="#94A3B8" metalness={0.55} roughness={0.3} />
        </mesh>
        <mesh position={[0.5, 0.42, 0.38]}>
          <boxGeometry args={[2.1, 0.04, 0.04]} />
          <meshStandardMaterial color="#CBD5E1" metalness={0.4} />
        </mesh>
        <mesh position={[0.5, 0.42, -0.38]}>
          <boxGeometry args={[2.1, 0.04, 0.04]} />
          <meshStandardMaterial color="#CBD5E1" metalness={0.4} />
        </mesh>
      </group>

      {/* Dynamic Elastic Sunset Orange Bungee Cord */}
      <instancedMesh ref={cordMeshRef} args={[undefined, undefined, CORD_SEGMENTS]}>
        <cylinderGeometry args={[0.026, 0.026, 1, 8]} />
        <meshStandardMaterial color="#EA580C" roughness={0.4} />
      </instancedMesh>

      {/* Stylized 3D Bungee Jumper */}
      <group ref={jumperRef} position={[-0.25, 2.74, 0]}>
        <mesh position={[0, 0.25, 0]}>
          <sphereGeometry args={[0.1, 14, 14]} />
          <meshStandardMaterial color="#FFFFFF" roughness={0.3} />
        </mesh>
        <mesh position={[0, 0.04, 0]}>
          <capsuleGeometry args={[0.09, 0.2, 6, 10]} />
          <meshStandardMaterial color="#EA580C" roughness={0.45} />
        </mesh>
        <mesh position={[0.16, 0.1, 0.14]} rotation={[0.4, 0, -0.9]}>
          <capsuleGeometry args={[0.035, 0.18, 4, 8]} />
          <meshStandardMaterial color="#FFFFFF" />
        </mesh>
        <mesh position={[-0.16, 0.1, -0.14]} rotation={[-0.4, 0, 0.9]}>
          <capsuleGeometry args={[0.035, 0.18, 4, 8]} />
          <meshStandardMaterial color="#FFFFFF" />
        </mesh>
        <mesh position={[0, -0.18, 0.05]}>
          <capsuleGeometry args={[0.04, 0.18, 4, 8]} />
          <meshStandardMaterial color="#0F172A" />
        </mesh>
        <mesh position={[0, -0.18, -0.05]}>
          <capsuleGeometry args={[0.04, 0.18, 4, 8]} />
          <meshStandardMaterial color="#0F172A" />
        </mesh>
      </group>
    </group>
  );
}

/* -------------------------------------------------------------------------- */
/* 2. RIVER RAFTING DIORAMA (DAYLIGHT)                                        */
/* -------------------------------------------------------------------------- */

function getRapidWaveHeight(x: number, z: number, t: number): number {
  const flowWave = Math.sin(z * 1.45 - t * 4.2 + x * 0.45) * 0.19;
  const crossChop = Math.cos(x * 2.1 + z * 0.8 - t * 3.1) * 0.11;
  const standingRapid = Math.sin(z * 2.4 + Math.cos(x * 1.6)) * 0.12;
  return flowWave + crossChop + standingRapid;
}

function RaftingWaterMesh({
  waterColors,
  waterGeoRef,
}: {
  waterColors: Float32Array;
  waterGeoRef: React.RefObject<THREE.BufferGeometry>;
}) {
  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(5.6, 9.6, 36, 52);
    g.rotateX(-Math.PI / 2);
    g.setAttribute('color', new THREE.BufferAttribute(waterColors, 3));
    return g;
  }, [waterColors]);

  useEffect(() => {
    (waterGeoRef as React.MutableRefObject<THREE.BufferGeometry | null>).current = geo;
    return () => {
      geo.dispose();
    };
  }, [geo, waterGeoRef]);

  return (
    <mesh geometry={geo}>
      <meshStandardMaterial vertexColors roughness={0.25} metalness={0.12} />
    </mesh>
  );
}

function RaftingDiorama({ paused }: { paused: boolean }) {
  const waterGeoRef = useRef<THREE.BufferGeometry>(null);
  const raftRef = useRef<THREE.Group>(null);
  const foamRef = useRef<THREE.Points>(null);
  const timeRef = useRef(0);

  const foamCount = 180;
  const { basePositions, foamPositions, foamVelocities, waterColors } = useMemo(() => {
    const g = new THREE.PlaneGeometry(5.6, 9.6, 36, 52);
    g.rotateX(-Math.PI / 2);
    const pos = g.attributes.position.array as Float32Array;
    const base = new Float32Array(pos.length);
    base.set(pos);
    const colors = new Float32Array(g.attributes.position.count * 3);
    g.dispose();

    const fPos = new Float32Array(foamCount * 3);
    const fVel = new Float32Array(foamCount);
    for (let i = 0; i < foamCount; i++) {
      fPos[i * 3] = (Math.random() - 0.5) * 3.8;
      fPos[i * 3 + 1] = Math.random() * 0.35;
      fPos[i * 3 + 2] = (Math.random() - 0.5) * 8.5;
      fVel[i] = 1.6 + Math.random() * 2.2;
    }
    return {
      basePositions: base,
      foamPositions: fPos,
      foamVelocities: fVel,
      waterColors: colors,
    };
  }, []);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.04);
    if (!paused) {
      timeRef.current += dt;
    }
    const t = timeRef.current;

    if (waterGeoRef.current) {
      const posAttr = waterGeoRef.current.attributes.position as THREE.BufferAttribute;
      const colorAttr = waterGeoRef.current.attributes.color as THREE.BufferAttribute;
      const arr = posAttr.array as Float32Array;
      const cArr = colorAttr.array as Float32Array;

      for (let i = 0; i < posAttr.count; i++) {
        const bx = basePositions[i * 3];
        const bz = basePositions[i * 3 + 2];
        const h = getRapidWaveHeight(bx, bz, t);
        arr[i * 3 + 1] = h;

        // Crisp Himalayan Teal (#0D9488) to sunlit White foam (#FFFFFF)
        const foamFactor = THREE.MathUtils.clamp((h + 0.14) / 0.44, 0, 1);
        cArr[i * 3] = THREE.MathUtils.lerp(0.05, 0.98, foamFactor * foamFactor);
        cArr[i * 3 + 1] = THREE.MathUtils.lerp(0.58, 0.99, foamFactor);
        cArr[i * 3 + 2] = THREE.MathUtils.lerp(0.54, 1.0, foamFactor);
      }
      posAttr.needsUpdate = true;
      colorAttr.needsUpdate = true;
      waterGeoRef.current.computeVertexNormals();
    }

    if (raftRef.current) {
      const rx = Math.sin(t * 1.1) * 0.32;
      const rz = 0.15 + Math.cos(t * 0.9) * 0.18;
      const hCenter = getRapidWaveHeight(rx, rz, t);
      const hBow = getRapidWaveHeight(rx, rz + 0.55, t);
      const hStern = getRapidWaveHeight(rx, rz - 0.55, t);
      const hLeft = getRapidWaveHeight(rx - 0.42, rz, t);
      const hRight = getRapidWaveHeight(rx + 0.42, rz, t);

      raftRef.current.position.set(rx, hCenter + 0.11, rz);
      raftRef.current.rotation.x = Math.atan2(hStern - hBow, 1.1) * 0.95;
      raftRef.current.rotation.z = Math.atan2(hLeft - hRight, 0.84) * 0.95;
      raftRef.current.rotation.y = Math.sin(t * 1.3) * 0.16;
    }

    if (foamRef.current && !paused) {
      const posAttr = foamRef.current.geometry.attributes.position as THREE.BufferAttribute;
      const arr = posAttr.array as Float32Array;
      for (let i = 0; i < foamCount; i++) {
        let z = arr[i * 3 + 2] + foamVelocities[i] * dt;
        if (z > 4.4) {
          z = -4.4;
          arr[i * 3] = (Math.random() - 0.5) * 3.6;
        }
        const x = arr[i * 3];
        arr[i * 3 + 2] = z;
        arr[i * 3 + 1] = getRapidWaveHeight(x, z, t) + 0.08 + Math.abs(Math.sin(t * 5 + i)) * 0.18;
      }
      posAttr.needsUpdate = true;
    }
  });

  return (
    <group>
      <color attach="background" args={['#E0F2FE']} />
      <fog attach="fog" args={['#E0F2FE', 10, 22]} />
      <ambientLight intensity={1.15} color="#FFFFFF" />
      <directionalLight position={[-6, 9, 5]} intensity={1.55} color="#FFFDF7" />
      <hemisphereLight args={['#FFFFFF', '#BAE6FD', 0.85]} />

      <RaftingWaterMesh waterColors={waterColors} waterGeoRef={waterGeoRef} />

      {/* Natural Daylight Gorge Banks */}
      <mesh position={[-3.3, 0.4, -1.2]} rotation={[0.1, 0.3, -0.2]}>
        <dodecahedronGeometry args={[1.6, 0]} />
        <meshStandardMaterial color="#64748B" roughness={0.88} flatShading />
      </mesh>
      <mesh position={[-3.2, 0.3, 2.0]} rotation={[0.2, -0.4, 0.1]}>
        <dodecahedronGeometry args={[1.5, 0]} />
        <meshStandardMaterial color="#475569" roughness={0.88} flatShading />
      </mesh>
      <mesh position={[3.3, 0.45, -1.8]} rotation={[-0.1, 0.5, 0.2]}>
        <dodecahedronGeometry args={[1.7, 0]} />
        <meshStandardMaterial color="#64748B" roughness={0.88} flatShading />
      </mesh>
      <mesh position={[3.2, 0.35, 1.7]} rotation={[0.3, -0.2, -0.1]}>
        <dodecahedronGeometry args={[1.45, 0]} />
        <meshStandardMaterial color="#0F766E" roughness={0.85} flatShading />
      </mesh>

      {/* River boulders */}
      <mesh position={[-1.4, -0.05, 1.5]}>
        <dodecahedronGeometry args={[0.45, 0]} />
        <meshStandardMaterial color="#475569" roughness={0.85} flatShading />
      </mesh>
      <mesh position={[1.55, -0.08, -1.1]}>
        <dodecahedronGeometry args={[0.52, 0]} />
        <meshStandardMaterial color="#475569" roughness={0.85} flatShading />
      </mesh>

      {/* White Foam Spray Particles */}
      <points ref={foamRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={foamCount}
            array={foamPositions}
            itemSize={3}
          />
        </bufferGeometry>
        <pointsMaterial color="#FFFFFF" size={0.095} transparent opacity={0.9} />
      </points>

      {/* 3D Inflatable Sunset Orange Expedition Raft */}
      <group ref={raftRef} position={[0, 0.12, 0.15]}>
        <mesh rotation={[Math.PI / 2, 0, 0]} scale={[0.72, 1.15, 1]}>
          <torusGeometry args={[0.62, 0.16, 14, 28]} />
          <meshStandardMaterial color="#EA580C" roughness={0.42} metalness={0.05} />
        </mesh>
        <mesh position={[0, -0.05, 0]} scale={[0.72, 1, 1.15]}>
          <cylinderGeometry args={[0.56, 0.56, 0.08, 20]} />
          <meshStandardMaterial color="#0F172A" roughness={0.75} />
        </mesh>
        <mesh position={[0, 0.04, 0.22]} rotation={[0, 0, Math.PI / 2]}>
          <capsuleGeometry args={[0.07, 0.52, 6, 10]} />
          <meshStandardMaterial color="#C2410C" roughness={0.45} />
        </mesh>
        <mesh position={[0, 0.04, -0.22]} rotation={[0, 0, Math.PI / 2]}>
          <capsuleGeometry args={[0.07, 0.52, 6, 10]} />
          <meshStandardMaterial color="#C2410C" roughness={0.45} />
        </mesh>
        {[
          [-0.36, 0.25],
          [0.36, 0.25],
          [-0.36, -0.25],
          [0.36, -0.25],
        ].map(([px, pz], idx) => (
          <group key={idx} position={[px, 0.24, pz]}>
            <mesh>
              <capsuleGeometry args={[0.075, 0.16, 4, 8]} />
              <meshStandardMaterial color="#0D9488" />
            </mesh>
            <mesh position={[0, 0.19, 0]}>
              <sphereGeometry args={[0.075, 10, 10]} />
              <meshStandardMaterial color="#FFFFFF" />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  );
}

/* -------------------------------------------------------------------------- */
/* 3. PARAGLIDING DIORAMA (DAYLIGHT)                                          */
/* -------------------------------------------------------------------------- */

const TRAIL_POINTS = 48;

function ParaglidingDiorama({ paused }: { paused: boolean }) {
  const gliderRef = useRef<THREE.Group>(null);
  const timeRef = useRef(0);

  const leftTrailArray = useMemo(() => new Float32Array(TRAIL_POINTS * 3), []);
  const rightTrailArray = useMemo(() => new Float32Array(TRAIL_POINTS * 3), []);

  const trailObjects = useMemo(() => {
    const leftGeo = new THREE.BufferGeometry();
    leftGeo.setAttribute('position', new THREE.BufferAttribute(leftTrailArray, 3));
    const rightGeo = new THREE.BufferGeometry();
    rightGeo.setAttribute('position', new THREE.BufferAttribute(rightTrailArray, 3));
    const mat = new THREE.LineBasicMaterial({
      color: '#0D9488',
      transparent: true,
      opacity: 0.45,
    });
    const leftLine = new THREE.Line(leftGeo, mat);
    const rightLine = new THREE.Line(rightGeo, mat);
    return { leftLine, rightLine, leftGeo, rightGeo, mat };
  }, [leftTrailArray, rightTrailArray]);

  useEffect(() => {
    for (let i = 0; i < TRAIL_POINTS; i++) {
      leftTrailArray[i * 3] = -0.6;
      leftTrailArray[i * 3 + 1] = 2.0;
      leftTrailArray[i * 3 + 2] = 0;
      rightTrailArray[i * 3] = 0.6;
      rightTrailArray[i * 3 + 1] = 2.0;
      rightTrailArray[i * 3 + 2] = 0;
    }
    return () => {
      trailObjects.leftGeo.dispose();
      trailObjects.rightGeo.dispose();
      trailObjects.mat.dispose();
    };
  }, [leftTrailArray, rightTrailArray, trailObjects]);

  const riserGeo = useMemo(() => {
    const pts: number[] = [];
    const wingSpanAttach = [-0.62, -0.32, 0.32, 0.62];
    for (const wx of wingSpanAttach) {
      const wy = Math.cos((wx / 0.7) * 1.1) * 0.25 + 0.18;
      pts.push(wx, wy, 0.12, 0, -0.58, 0);
      pts.push(wx, wy, -0.12, 0, -0.58, 0);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
    return g;
  }, []);

  const riserObj = useMemo(() => {
    const m = new THREE.LineBasicMaterial({ color: '#475569', transparent: true, opacity: 0.8 });
    return new THREE.LineSegments(riserGeo, m);
  }, [riserGeo]);

  useEffect(() => {
    return () => {
      riserGeo.dispose();
      (riserObj.material as THREE.Material).dispose();
    };
  }, [riserGeo, riserObj]);

  const getPathPos = (tau: number, out: THREE.Vector3) => {
    const x = Math.sin(tau) * 2.55;
    const z = Math.sin(tau * 2) * 1.45;
    const y = 1.9 + Math.cos(tau) * 0.28 + Math.sin(tau * 2) * 0.12;
    out.set(x, y, z);
  };

  const posNow = useMemo(() => new THREE.Vector3(), []);
  const posNext = useMemo(() => new THREE.Vector3(), []);
  const velVec = useMemo(() => new THREE.Vector3(), []);
  const tipL = useMemo(() => new THREE.Vector3(), []);
  const tipR = useMemo(() => new THREE.Vector3(), []);

  useFrame((_, delta) => {
    if (!paused) {
      timeRef.current += Math.min(delta, 0.04) * 0.75;
    }
    const tau = timeRef.current;

    if (gliderRef.current) {
      getPathPos(tau, posNow);
      getPathPos(tau + 0.05, posNext);
      velVec.copy(posNext).sub(posNow).normalize();

      gliderRef.current.position.copy(posNow);
      const yaw = Math.atan2(velVec.x, velVec.z);
      const bank = Math.cos(tau * 2) * 0.42;
      gliderRef.current.rotation.set(0.06, yaw, bank);

      if (!paused) {
        tipL.set(-0.75, 0.08, -0.1).applyEuler(gliderRef.current.rotation).add(posNow);
        tipR.set(0.75, 0.08, -0.1).applyEuler(gliderRef.current.rotation).add(posNow);

        for (let i = TRAIL_POINTS - 1; i > 0; i--) {
          leftTrailArray[i * 3] = leftTrailArray[(i - 1) * 3];
          leftTrailArray[i * 3 + 1] = leftTrailArray[(i - 1) * 3 + 1];
          leftTrailArray[i * 3 + 2] = leftTrailArray[(i - 1) * 3 + 2];

          rightTrailArray[i * 3] = rightTrailArray[(i - 1) * 3];
          rightTrailArray[i * 3 + 1] = rightTrailArray[(i - 1) * 3 + 1];
          rightTrailArray[i * 3 + 2] = rightTrailArray[(i - 1) * 3 + 2];
        }
        leftTrailArray[0] = tipL.x;
        leftTrailArray[1] = tipL.y;
        leftTrailArray[2] = tipL.z;
        rightTrailArray[0] = tipR.x;
        rightTrailArray[1] = tipR.y;
        rightTrailArray[2] = tipR.z;

        trailObjects.leftGeo.attributes.position.needsUpdate = true;
        trailObjects.rightGeo.attributes.position.needsUpdate = true;
      }
    }
  });

  // Cohesive Sunset Orange, Pure White & Deep Teal paraglider canopy
  const wingCells = useMemo(() => {
    const colors = [
      '#0D9488',
      '#EA580C',
      '#FFFFFF',
      '#EA580C',
      '#FFFFFF',
      '#EA580C',
      '#FFFFFF',
      '#EA580C',
      '#0D9488',
    ];
    return colors.map((color, idx) => {
      const t = (idx - 4) / 4;
      const x = t * 0.72;
      const y = Math.cos(t * 1.15) * 0.24 + 0.16;
      const roll = -t * 0.58;
      return { color, x, y, roll };
    });
  }, []);

  return (
    <group>
      <color attach="background" args={['#E0F2FE']} />
      <fog attach="fog" args={['#E0F2FE', 10, 22]} />
      <ambientLight intensity={1.15} color="#FFFFFF" />
      <directionalLight position={[-6, 10, 6]} intensity={1.6} color="#FFFDF7" />
      <hemisphereLight args={['#FFFFFF', '#BAE6FD', 0.9]} />

      {/* Emerald Valley Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.6, 0]}>
        <circleGeometry args={[9.5, 48]} />
        <meshStandardMaterial color="#10B981" roughness={0.88} />
      </mesh>

      {/* Layered Sunlit Himalayan Mountain Peaks */}
      {[
        { pos: [-2.8, -0.35, -2.5] as [number, number, number], r: 2.0, h: 3.1, color: '#475569', snow: true },
        { pos: [0.2, -0.1, -3.2] as [number, number, number], r: 2.3, h: 3.7, color: '#64748B', snow: true },
        { pos: [3.1, -0.45, -2.2] as [number, number, number], r: 1.9, h: 2.9, color: '#475569', snow: true },
        { pos: [-1.4, -0.8, 0.8] as [number, number, number], r: 1.6, h: 1.8, color: '#0D9488', snow: false },
        { pos: [1.8, -0.85, 1.3] as [number, number, number], r: 1.5, h: 1.7, color: '#0F766E', snow: false },
      ].map((m, idx) => (
        <group key={idx} position={m.pos}>
          <mesh>
            <coneGeometry args={[m.r, m.h, 6]} />
            <meshStandardMaterial color={m.color} roughness={0.84} flatShading />
          </mesh>
          {m.snow && (
            <mesh position={[0, m.h * 0.28, 0]}>
              <coneGeometry args={[m.r * 0.48, m.h * 0.48, 6]} />
              <meshStandardMaterial color="#FFFFFF" roughness={0.55} flatShading />
            </mesh>
          )}
        </group>
      ))}

      {/* Soft White Valley Clouds */}
      {[
        [-2.2, 0.65, -0.4],
        [2.1, 0.85, -0.9],
        [0.4, 0.55, 1.4],
      ].map(([cx, cy, cz], idx) => (
        <group key={idx} position={[cx, cy, cz]}>
          <mesh>
            <sphereGeometry args={[0.42, 12, 12]} />
            <meshStandardMaterial color="#FFFFFF" transparent opacity={0.72} depthWrite={false} />
          </mesh>
          <mesh position={[0.32, -0.05, 0.08]}>
            <sphereGeometry args={[0.32, 12, 12]} />
            <meshStandardMaterial color="#FFFFFF" transparent opacity={0.65} depthWrite={false} />
          </mesh>
        </group>
      ))}

      {/* Wingtip Wind Trails */}
      <primitive object={trailObjects.leftLine} />
      <primitive object={trailObjects.rightLine} />

      {/* Curved Paraglider + Pilot */}
      <group ref={gliderRef} position={[0, 2.0, 0]}>
        {wingCells.map((cell, idx) => (
          <mesh key={idx} position={[cell.x, cell.y, 0]} rotation={[0, 0, cell.roll]}>
            <boxGeometry args={[0.21, 0.075, 0.46]} />
            <meshStandardMaterial color={cell.color} roughness={0.42} />
          </mesh>
        ))}

        <primitive object={riserObj} />

        <group position={[0, -0.64, 0]}>
          <mesh rotation={[0.25, 0, 0]}>
            <capsuleGeometry args={[0.08, 0.2, 6, 10]} />
            <meshStandardMaterial color="#0F172A" roughness={0.5} />
          </mesh>
          <mesh position={[0, 0.14, 0.08]}>
            <sphereGeometry args={[0.075, 10, 10]} />
            <meshStandardMaterial color="#EA580C" />
          </mesh>
        </group>
      </group>
    </group>
  );
}

/* -------------------------------------------------------------------------- */
/* 4. SCUBA DIVING DIORAMA (TROPICAL DAYLIGHT)                                */
/* -------------------------------------------------------------------------- */

const BUBBLE_COUNT = 95;
const FISH_COUNT = 16;

const UNDERWATER_SHAFTS = [
  { pos: [-1.25, 1.55, -0.75] as [number, number, number], tilt: 0.14, topR: 0.24, botR: 1.05, opacity: 0.1 },
  { pos: [0.85, 1.65, -0.35] as [number, number, number], tilt: -0.16, topR: 0.2, botR: 0.95, opacity: 0.09 },
  { pos: [-0.15, 1.6, 0.95] as [number, number, number], tilt: 0.09, topR: 0.26, botR: 1.12, opacity: 0.11 },
  { pos: [1.55, 1.55, 0.85] as [number, number, number], tilt: -0.11, topR: 0.18, botR: 0.88, opacity: 0.085 },
];

function ScubaDiorama({ paused }: { paused: boolean }) {
  const bubblesRef = useRef<THREE.InstancedMesh>(null);
  const fishesRef = useRef<THREE.Group>(null);
  const diverRef = useRef<THREE.Group>(null);
  const shaftsRef = useRef<THREE.Group>(null);
  const surfaceRef = useRef<THREE.Mesh>(null);
  const timeRef = useRef(0);

  const dummy = useMemo(() => new THREE.Object3D(), []);

  // Tropical Andaman underwater depth dome (#0EA5C6 sunlit upper water -> #074E73 deep marine blue)
  const underwaterDomeMaterial = useMemo(() => {
    return new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
      uniforms: {
        uTopColor: { value: new THREE.Color('#0EA5C6') },
        uMidColor: { value: new THREE.Color('#0A6C94') },
        uBottomColor: { value: new THREE.Color('#074E73') },
      },
      vertexShader: /* glsl */ `
        varying float vWorldY;
        void main() {
          vec4 worldPosition = modelMatrix * vec4(position, 1.0);
          vWorldY = worldPosition.y;
          gl_Position = projectionMatrix * viewMatrix * worldPosition;
        }
      `,
      fragmentShader: /* glsl */ `
        uniform vec3 uTopColor;
        uniform vec3 uMidColor;
        uniform vec3 uBottomColor;
        varying float vWorldY;
        void main() {
          float upperMix = smoothstep(-0.5, 6.5, vWorldY);
          float lowerMix = smoothstep(-6.0, 0.5, vWorldY);
          vec3 col = mix(uBottomColor, uMidColor, lowerMix);
          col = mix(col, uTopColor, upperMix);
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });
  }, []);

  React.useEffect(() => {
    return () => {
      underwaterDomeMaterial.dispose();
    };
  }, [underwaterDomeMaterial]);

  const bubbles = useMemo(
    () =>
      Array.from({ length: BUBBLE_COUNT }, () => ({
        x: (Math.random() - 0.5) * 4.8,
        y: Math.random() * 4.2 - 1.4,
        z: (Math.random() - 0.5) * 4.8,
        speed: 0.35 + Math.random() * 0.55,
        scale: 0.025 + Math.random() * 0.045,
        phase: Math.random() * Math.PI * 2,
      })),
    []
  );

  const fishSpecs = useMemo(
    () =>
      Array.from({ length: FISH_COUNT }, (_, idx) => ({
        radius: 1.2 + (idx % 4) * 0.48,
        speed: 0.45 + (idx % 3) * 0.18,
        height: -0.4 + (idx % 5) * 0.42,
        phase: (idx / FISH_COUNT) * Math.PI * 2,
        color: idx % 3 === 0 ? '#EA580C' : idx % 3 === 1 ? '#FFFFFF' : '#FDE68A',
        scale: 0.8 + (idx % 3) * 0.22,
      })),
    []
  );

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.04);
    if (!paused) {
      timeRef.current += dt;
    }
    const t = timeRef.current;

    if (bubblesRef.current) {
      bubbles.forEach((b, i) => {
        if (!paused) {
          b.y += b.speed * dt;
          if (b.y > 2.8) b.y = -1.4;
        }
        const wobbleX = Math.sin(t * 2.2 + b.phase) * 0.08;
        const wobbleZ = Math.cos(t * 1.9 + b.phase) * 0.08;
        dummy.position.set(b.x + wobbleX, b.y, b.z + wobbleZ);
        dummy.scale.setScalar(b.scale);
        dummy.updateMatrix();
        bubblesRef.current!.setMatrixAt(i, dummy.matrix);
      });
      bubblesRef.current.instanceMatrix.needsUpdate = true;
    }

    if (fishesRef.current) {
      fishesRef.current.children.forEach((fishGroup, idx) => {
        const spec = fishSpecs[idx];
        if (!spec) return;
        const angle = t * spec.speed + spec.phase;
        const x = Math.cos(angle) * spec.radius;
        const z = Math.sin(angle) * spec.radius;
        const y = spec.height + Math.sin(t * 2 + spec.phase) * 0.14;
        fishGroup.position.set(x, y, z);
        fishGroup.rotation.y = -angle;
        const tail = fishGroup.children[1];
        if (tail) {
          tail.rotation.y = Math.sin(t * 9 + spec.phase) * 0.45;
        }
      });
    }

    if (diverRef.current && !paused) {
      diverRef.current.position.y = 0.55 + Math.sin(t * 1.4) * 0.12;
      diverRef.current.rotation.z = Math.sin(t * 0.9) * 0.06;
    }

    if (shaftsRef.current && !paused) {
      shaftsRef.current.children.forEach((child, idx) => {
        const spec = UNDERWATER_SHAFTS[idx];
        if (!spec) return;
        child.rotation.z = spec.tilt + Math.sin(t * 0.65 + idx * 1.3) * 0.035;
      });
    }

    if (surfaceRef.current && !paused) {
      surfaceRef.current.rotation.z = t * 0.04;
      surfaceRef.current.position.y = 4.1 + Math.sin(t * 1.2) * 0.05;
    }
  });

  return (
    <group>
      {/* Rich Tropical Andaman Underwater Blue + Smooth Depth Fog */}
      <color attach="background" args={['#0A6C94']} />
      <fog attach="fog" args={['#0A6C94', 7, 22]} />
      <mesh material={underwaterDomeMaterial} renderOrder={-5}>
        <sphereGeometry args={[20, 32, 24]} />
      </mesh>

      {/* Cool Submerged Aquatic Lighting */}
      <ambientLight intensity={0.9} color="#38BDF8" />
      <hemisphereLight args={['#7DD3FC', '#083344', 1.1]} />
      <directionalLight position={[2, 9, 3]} intensity={1.5} color="#E0F7FA" />

      {/* Faint Shimmering Water Surface Above the Diver */}
      <mesh ref={surfaceRef} position={[0, 4.1, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <circleGeometry args={[12, 48]} />
        <meshBasicMaterial
          color="#7DD3FC"
          transparent
          opacity={0.2}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>

      {/* Subtle Angled Underwater Sunbeams / Light Shafts */}
      <group ref={shaftsRef}>
        {UNDERWATER_SHAFTS.map((shaft, idx) => (
          <mesh key={idx} position={shaft.pos} rotation={[0, 0, shaft.tilt]}>
            <cylinderGeometry args={[shaft.topR, shaft.botR, 5.8, 20, 1, true]} />
            <meshBasicMaterial
              color="#BAE6FD"
              transparent
              opacity={shaft.opacity}
              blending={THREE.AdditiveBlending}
              side={THREE.DoubleSide}
              depthWrite={false}
            />
          </mesh>
        ))}
      </group>

      {/* Blue-Filtered Wet Submerged Seabed */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.45, 0]}>
        <circleGeometry args={[14, 56]} />
        <meshStandardMaterial color="#67A7B5" roughness={0.9} metalness={0.02} />
      </mesh>

      {/* Coral Reef Formations */}
      {[
        { pos: [-1.2, -1.1, 0.4] as [number, number, number], color: '#EA580C', scale: 1.0 },
        { pos: [1.3, -1.15, -0.5] as [number, number, number], color: '#0D9488', scale: 0.9 },
        { pos: [0.1, -1.2, -1.4] as [number, number, number], color: '#10B981', scale: 1.15 },
        { pos: [-0.6, -1.2, -0.6] as [number, number, number], color: '#EA580C', scale: 0.8 },
      ].map((coral, idx) => (
        <group key={idx} position={coral.pos} scale={coral.scale}>
          <mesh position={[0, 0.28, 0]}>
            <cylinderGeometry args={[0.07, 0.12, 0.65, 8]} />
            <meshStandardMaterial color={coral.color} roughness={0.65} />
          </mesh>
          <mesh position={[0.16, 0.45, 0.05]} rotation={[0, 0, -0.55]}>
            <cylinderGeometry args={[0.045, 0.075, 0.45, 7]} />
            <meshStandardMaterial color={coral.color} roughness={0.65} />
          </mesh>
          <mesh position={[-0.16, 0.42, -0.06]} rotation={[0.2, 0, 0.55]}>
            <cylinderGeometry args={[0.045, 0.075, 0.42, 7]} />
            <meshStandardMaterial color={coral.color} roughness={0.65} />
          </mesh>
          <mesh position={[0.35, -0.1, 0.25]}>
            <icosahedronGeometry args={[0.26, 1]} />
            <meshStandardMaterial color="#0F766E" roughness={0.78} flatShading />
          </mesh>
        </group>
      ))}

      {/* Scuba Diver */}
      <group ref={diverRef} position={[-0.4, 0.55, 0.2]} rotation={[0, 0.5, 0]}>
        <mesh rotation={[0, 0, Math.PI / 2.2]}>
          <capsuleGeometry args={[0.1, 0.42, 6, 10]} />
          <meshStandardMaterial color="#0F172A" roughness={0.45} />
        </mesh>
        <mesh position={[-0.06, 0.14, 0]} rotation={[0, 0, Math.PI / 2.2]}>
          <cylinderGeometry args={[0.06, 0.06, 0.34, 10]} />
          <meshStandardMaterial color="#FFFFFF" metalness={0.2} roughness={0.35} />
        </mesh>
        <mesh position={[0.28, 0.06, 0]}>
          <sphereGeometry args={[0.095, 12, 12]} />
          <meshStandardMaterial color="#E0F2FE" roughness={0.2} />
        </mesh>
        <mesh position={[-0.36, -0.1, 0.07]} rotation={[0, 0, 0.2]}>
          <boxGeometry args={[0.24, 0.03, 0.1]} />
          <meshStandardMaterial color="#EA580C" />
        </mesh>
        <mesh position={[-0.36, -0.1, -0.07]} rotation={[0, 0, 0.2]}>
          <boxGeometry args={[0.24, 0.03, 0.1]} />
          <meshStandardMaterial color="#EA580C" />
        </mesh>
      </group>

      {/* Crisp Rising Oxygen Bubbles */}
      <instancedMesh ref={bubblesRef} args={[undefined, undefined, BUBBLE_COUNT]}>
        <sphereGeometry args={[1, 10, 10]} />
        <meshStandardMaterial
          color="#E0F7FA"
          transparent
          opacity={0.75}
          roughness={0.1}
          metalness={0.1}
        />
      </instancedMesh>

      {/* Swimming Reef Fish Schools */}
      <group ref={fishesRef}>
        {fishSpecs.map((spec, idx) => (
          <group key={idx} scale={spec.scale}>
            <mesh rotation={[0, 0, Math.PI / 2]} scale={[0.6, 1, 0.45]}>
              <coneGeometry args={[0.1, 0.28, 8]} />
              <meshStandardMaterial color={spec.color} roughness={0.35} />
            </mesh>
            <mesh position={[0, 0, -0.16]} rotation={[Math.PI / 2, 0, 0]}>
              <coneGeometry args={[0.06, 0.1, 4]} />
              <meshStandardMaterial color={spec.color} roughness={0.4} />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  );
}

/* -------------------------------------------------------------------------- */
/* MAIN DIORAMA CANVAS WRAPPER                                                */
/* -------------------------------------------------------------------------- */

export function AdventureDiorama3D({
  activeDiorama,
  paused,
  cameraResetTrigger,
}: AdventureDiorama3DProps) {
  return (
    <SceneErrorBoundary sceneName="Adventure Thrill Diorama">
      <React.Suspense fallback={<CanvasLoadingFallback label="Loading Daylight 3D Thrill Studio..." />}>
        <Canvas
          dpr={[1, 2]}
          camera={{ position: [4.6, 1.35, 5.8], fov: 45, near: 0.1, far: 45 }}
          gl={{ antialias: true, powerPreference: 'high-performance' }}
          className="h-full w-full"
        >
          {activeDiorama === 'bungee' && <BungeeDiorama paused={paused} />}
          {activeDiorama === 'rafting' && <RaftingDiorama paused={paused} />}
          {activeDiorama === 'paragliding' && <ParaglidingDiorama paused={paused} />}
          {activeDiorama === 'scuba' && <ScubaDiorama paused={paused} />}
          <DioramaCameraController
            activeDiorama={activeDiorama}
            cameraResetTrigger={cameraResetTrigger}
          />
        </Canvas>
      </React.Suspense>
    </SceneErrorBoundary>
  );
}
