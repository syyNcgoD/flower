import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { EXPERIENCE_CONFIG } from '../config/experience';
import { Butterfly } from '../three/Butterfly';
import { createPetalGeometry } from '../three/PetalGeometry';

interface ButterflySceneProps {
  active: boolean;
  /** Incrementing trigger counter whenever user taps the butterfly or accessible CTA */
  magicTriggerCount: number;
  onButterflyTap: () => void;
  reducedMotion: boolean;
}

/**
 * Samples crisp 3D constellation target points for "ATENA" from an offscreen canvas.
 */
function sampleWordPoints(word: string, maxPoints = 180): THREE.Vector3[] {
  const canvas = document.createElement('canvas');
  canvas.width = 520;
  canvas.height = 140;
  const ctx = canvas.getContext('2d');
  if (!ctx) return [];

  ctx.fillStyle = '#000000';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '300 96px Georgia, "Times New Roman", serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(word.split('').join(' '), canvas.width / 2, canvas.height / 2 + 4);

  const img = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
  const raw: [number, number][] = [];
  const step = 4;

  for (let y = 0; y < canvas.height; y += step) {
    for (let x = 0; x < canvas.width; x += step) {
      const idx = (y * canvas.width + x) * 4;
      if (img[idx] > 140) {
        raw.push([x, y]);
      }
    }
  }

  // Uniformly downsample to maxPoints
  const result: THREE.Vector3[] = [];
  const stride = Math.max(1, raw.length / maxPoints);
  for (let i = 0; i < maxPoints && Math.floor(i * stride) < raw.length; i++) {
    const [px, py] = raw[Math.floor(i * stride)];
    const nx = (px / canvas.width - 0.5) * 3.1;
    const ny = -(py / canvas.height - 0.5) * 0.92 + 1.68;
    const nz = (Math.sin(i * 1.7) * 0.06) + 0.35;
    result.push(new THREE.Vector3(nx, ny, nz));
  }
  return result;
}

export const ButterflyScene: React.FC<ButterflySceneProps> = ({
  active,
  magicTriggerCount,
  onButterflyTap,
  reducedMotion,
}) => {
  const groupRef = useRef<THREE.Group>(null);
  const sparkMeshRef = useRef<THREE.InstancedMesh>(null);
  const petalMeshRef = useRef<THREE.InstancedMesh>(null);
  const animClock = useRef(-1);
  const lastTrigger = useRef(0);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const wordPoints = useMemo(
    () => sampleWordPoints(EXPERIENCE_CONFIG.chapter5.particleName, 175),
    []
  );

  const { sparkGeo, sparkMat, dissolvePetalGeo, dissolvePetalMat, seeds } = useMemo(() => {
    const sg = new THREE.OctahedronGeometry(0.028, 0);
    const sm = new THREE.MeshBasicMaterial({
      color: '#F3DC9F',
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const pg = createPetalGeometry({
      length: 0.13,
      width: 0.088,
      cupDepth: 0.02,
      archCurve: 0.03,
      baseColor: '#F3C8D5',
      midColor: '#E8B7C5',
      tipColor: '#FFF9F4',
      segmentsU: 4,
      segmentsV: 5,
    });
    const pm = new THREE.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.48,
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
    });
    const s = Array.from({ length: 175 }, (_, i) => ({
      angle: (i / 175) * Math.PI * 2 * 3,
      radius: 0.35 + (i % 7) * 0.12,
      driftX: (Math.sin(i * 4.7) * 0.55),
      driftY: -(0.35 + (i % 5) * 0.18),
      driftZ: Math.cos(i * 3.1) * 0.45,
      rotSpeed: 0.9 + (i % 4) * 0.45,
    }));
    return {
      sparkGeo: sg,
      sparkMat: sm,
      dissolvePetalGeo: pg,
      dissolvePetalMat: pm,
      seeds: s,
    };
  }, []);

  useEffect(() => {
    return () => {
      sparkGeo.dispose();
      sparkMat.dispose();
      dissolvePetalGeo.dispose();
      dissolvePetalMat.dispose();
    };
  }, [sparkGeo, sparkMat, dissolvePetalGeo, dissolvePetalMat]);

  useEffect(() => {
    if (magicTriggerCount > lastTrigger.current) {
      lastTrigger.current = magicTriggerCount;
      animClock.current = 0;
    }
  }, [magicTriggerCount]);

  useFrame((state, delta) => {
    if (!groupRef.current) return;
    groupRef.current.visible = active;
    if (!active) {
      animClock.current = -1;
      return;
    }

    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;

    if (animClock.current >= 0) {
      animClock.current += dt;
    }

    const elapsed = animClock.current;
    const count = wordPoints.length;

    if (elapsed < 0 || elapsed > 8.2) {
      sparkMat.opacity = 0;
      dissolvePetalMat.opacity = 0;
      return;
    }

    // Phase 1 (0..1.4s): Luminous trail swirls into "ATENA"
    // Phase 2 (1.4..4.6s): Sparkling "ATENA" holds & glimmers peacefully
    // Phase 3 (4.6..8.0s): Dissolves smoothly into gently floating pink & ivory petals
    const formP = THREE.MathUtils.clamp(elapsed / 1.45, 0, 1);
    const formEase = 1 - Math.pow(1 - formP, 3);
    const dissolveP = THREE.MathUtils.clamp((elapsed - 4.6) / 3.2, 0, 1);

    sparkMat.opacity =
      dissolveP > 0
        ? Math.max(0, (1 - dissolveP * 1.45) * 0.95)
        : Math.min(0.95, formP * 1.25);

    dissolvePetalMat.opacity =
      dissolveP > 0
        ? Math.sin(Math.min(1, dissolveP) * Math.PI) * 0.92
        : 0;

    if (sparkMeshRef.current && petalMeshRef.current) {
      for (let i = 0; i < count; i++) {
        const target = wordPoints[i];
        const seed = seeds[i % seeds.length];

        // Spiral emergence origin around hero butterfly orbit
        const startX = Math.cos(seed.angle + elapsed * 1.6) * seed.radius * (1 - formEase);
        const startY = 1.55 + Math.sin(seed.angle) * 0.35 * (1 - formEase);
        const startZ = 0.55 + Math.sin(seed.angle) * seed.radius * (1 - formEase);

        const shimmer = reducedMotion ? 0 : Math.sin(t * 3.4 + i * 0.5) * 0.018;
        const x = THREE.MathUtils.lerp(startX, target.x, formEase) + seed.driftX * dissolveP * 1.45;
        const y = THREE.MathUtils.lerp(startY, target.y, formEase) + shimmer + seed.driftY * dissolveP * 1.6;
        const z = THREE.MathUtils.lerp(startZ, target.z, formEase) + seed.driftZ * dissolveP * 1.2;

        // Luminous gold particle
        dummy.position.set(x, y, z);
        const pulse = 0.78 + Math.sin(t * 5 + i) * 0.3;
        dummy.scale.setScalar((0.55 + formEase * 0.65) * pulse * Math.max(0, 1 - dissolveP * 1.2));
        dummy.rotation.set(t + i, t * 0.8, 0);
        dummy.updateMatrix();
        sparkMeshRef.current.setMatrixAt(i, dummy.matrix);

        // Floating petal emerging as sparks dissolve
        dummy.position.set(x, y, z);
        dummy.rotation.set(
          elapsed * seed.rotSpeed + i,
          elapsed * seed.rotSpeed * 0.8,
          Math.sin(t + i) * 0.6
        );
        const pScale = dissolveP > 0 ? Math.sin(Math.min(1, dissolveP) * Math.PI) * 0.9 : 0.0001;
        dummy.scale.setScalar(pScale);
        dummy.updateMatrix();
        petalMeshRef.current.setMatrixAt(i, dummy.matrix);
      }

      sparkMeshRef.current.instanceMatrix.needsUpdate = true;
      petalMeshRef.current.instanceMatrix.needsUpdate = true;
    }
  });

  return (
    <group ref={groupRef}>
      {/* Hero interactive butterfly dancing around the bouquet */}
      <Butterfly
        center={[0.0, 1.45, 0.35]}
        orbitRadius={[1.25, 0.36, 0.95]}
        speed={0.62}
        phase={0.6}
        scale={1.18}
        primaryColor="#F6D4DF"
        accentColor="#DFC48D"
        interactive
        onClick={() => onButterflyTap()}
        reducedMotion={reducedMotion}
        visible={active}
      />

      {/* Secondary gentle companion butterfly in background depth */}
      <Butterfly
        center={[-1.4, 1.9, -0.7]}
        orbitRadius={[0.9, 0.25, 0.7]}
        speed={0.42}
        phase={3.2}
        scale={0.72}
        primaryColor="#DDD4F2"
        accentColor="#D9C49A"
        reducedMotion={reducedMotion}
        visible={active}
      />

      {/* Luminous "ATENA" particle constellation */}
      <instancedMesh
        ref={sparkMeshRef}
        args={[sparkGeo, sparkMat, wordPoints.length]}
        frustumCulled={false}
      />

      {/* Floating dissolving flower petals */}
      <instancedMesh
        ref={petalMeshRef}
        args={[dissolvePetalGeo, dissolvePetalMat, wordPoints.length]}
        frustumCulled={false}
      />
    </group>
  );
};
