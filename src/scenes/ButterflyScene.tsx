import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { EXPERIENCE_CONFIG } from '../config/experience';
import { Butterfly } from '../three/Butterfly';
import { Flower } from '../three/Flower';
import { createLeafGeometry, createPetalGeometry } from '../three/PetalGeometry';

interface ButterflySceneProps {
  active: boolean;
  /** Incrementing trigger to replay the swirling petal-gathering assembly */
  magicTriggerCount: number;
  onButterflyTap: () => void;
  reducedMotion: boolean;
}

interface FloralPoint {
  target: THREE.Vector3;
  start: THREE.Vector3;
  pos: THREE.Vector3;
  vel: THREE.Vector3;
  rot: THREE.Euler;
  scale: number;
  phase: number;
  color: THREE.Color;
  kind: 'petal' | 'leaf' | 'pearl';
}

/**
 * Samples high-precision botanical sculpture positions for "ATENA" using refined serif letterforms.
 */
function sampleFloralWord(word: string, maxPetals = 260): FloralPoint[] {
  const canvas = document.createElement('canvas');
  canvas.width = 700;
  canvas.height = 180;
  const ctx = canvas.getContext('2d');
  if (!ctx) return [];

  ctx.fillStyle = '#000000';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '600 132px Georgia, "Times New Roman", serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(word.split('').join(' '), canvas.width / 2, canvas.height / 2 + 8);

  const img = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
  const raw: [number, number][] = [];
  const step = 4;

  for (let y = 0; y < canvas.height; y += step) {
    for (let x = 0; x < canvas.width; x += step) {
      const idx = (y * canvas.width + x) * 4;
      if (img[idx] > 145) raw.push([x, y]);
    }
  }

  // Rich high-contrast botanical palette readable in both ivory daylight and evening mode
  const rosePalette = [
    '#C9738F', // deep dusty rose
    '#DF96AE', // blush rose
    '#E9B5C5', // pale peony
    '#B5A2DA', // soft lavender
    '#D9B886', // warm champagne
    '#D5849F', // antique rose
  ];

  const points: FloralPoint[] = [];
  const stride = Math.max(1, raw.length / maxPetals);

  for (let i = 0; i < maxPetals && Math.floor(i * stride) < raw.length; i++) {
    const [px, py] = raw[Math.floor(i * stride)];
    const tx = (px / canvas.width - 0.5) * 3.85;
    const ty = -(py / canvas.height - 0.5) * 1.08 + 0.88;
    const tz = Math.sin(i * 1.9) * 0.09;

    // Gather from surrounding garden directions in an organic swirling spiral
    const gatherAngle = (i / maxPetals) * Math.PI * 6;
    const gatherR = 2.8 + (i % 9) * 0.35;
    const sx = Math.cos(gatherAngle) * gatherR;
    const sy = -0.7 + ((i % 13) / 13) * 3.2;
    const sz = Math.sin(gatherAngle) * 1.6 - 0.8;

    const kind: FloralPoint['kind'] =
      i % 7 === 0 ? 'leaf' : i % 9 === 0 ? 'pearl' : 'petal';

    points.push({
      target: new THREE.Vector3(tx, ty, tz),
      start: new THREE.Vector3(sx, sy, sz),
      pos: new THREE.Vector3(sx, sy, sz),
      vel: new THREE.Vector3(),
      rot: new THREE.Euler(
        (Math.sin(i * 3.1) - 0.2) * 0.7,
        Math.cos(i * 2.3) * 0.8,
        i * 2.399
      ),
      scale: kind === 'pearl' ? 0.65 + (i % 3) * 0.22 : 0.78 + (i % 5) * 0.14,
      phase: i * 0.43,
      color: new THREE.Color(rosePalette[i % rosePalette.length]),
      kind,
    });
  }

  return points;
}

/**
 * Chapter 05: 3D Floral Name Sculpture ("ATENA") constructed from sculpted petals, micro-leaves,
 * and golden stamen pearls that gather organically from the garden and interactively scatter
 * & spring back when touched or brushed by the cursor/finger.
 */
export const ButterflyScene: React.FC<ButterflySceneProps> = ({
  active,
  magicTriggerCount,
  onButterflyTap,
  reducedMotion,
}) => {
  const groupRef = useRef<THREE.Group>(null);
  const petalMeshRef = useRef<THREE.InstancedMesh>(null);
  const leafMeshRef = useRef<THREE.InstancedMesh>(null);
  const pearlMeshRef = useRef<THREE.InstancedMesh>(null);

  const { camera } = useThree();
  const pointerNdc = useRef(new THREE.Vector2(99, 99));
  const raycaster = useMemo(() => new THREE.Raycaster(), []);
  const planeZ = useMemo(() => new THREE.Plane(new THREE.Vector3(0, 0, 1), 0), []);
  const pointerWorld = useRef(new THREE.Vector3(99, 99, 0));

  const gatherClock = useRef(0);
  const wasActive = useRef(false);
  const lastTrigger = useRef(0);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const tmpDiff = useMemo(() => new THREE.Vector3(), []);

  const { allPoints, petalPoints, leafPoints, pearlPoints, petalGeo, leafGeo, pearlGeo, petalMat, leafMat, pearlMat } =
    useMemo(() => {
      const pts = sampleFloralWord(EXPERIENCE_CONFIG.chapter5.particleName, 265);
      const pPts = pts.filter((p) => p.kind === 'petal');
      const lPts = pts.filter((p) => p.kind === 'leaf');
      const gPts = pts.filter((p) => p.kind === 'pearl');

      const pGeo = createPetalGeometry({
        length: 0.145,
        width: 0.115,
        cupDepth: 0.032,
        archCurve: 0.035,
        tipCurl: 0.015,
        baseColor: '#FFFFFF',
        midColor: '#FFFFFF',
        tipColor: '#FFFFFF',
        throatShadow: 0.9,
        segmentsU: 6,
        segmentsV: 6,
      });

      const lGeo = createLeafGeometry({
        length: 0.15,
        width: 0.068,
        arch: 0.04,
        fold: 0.01,
        baseColor: '#4D6A54',
        tipColor: '#98B092',
      });

      const gGeo = new THREE.OctahedronGeometry(0.026, 0);

      const pMat = new THREE.MeshStandardMaterial({
        roughness: 0.44,
        metalness: 0.04,
        emissive: '#B86A84',
        emissiveIntensity: 0.14,
        side: THREE.DoubleSide,
      });

      const lMat = new THREE.MeshStandardMaterial({
        vertexColors: true,
        roughness: 0.56,
        side: THREE.DoubleSide,
      });

      const gMat = new THREE.MeshStandardMaterial({
        color: '#F2D694',
        emissive: '#E5BD67',
        emissiveIntensity: 0.45,
        roughness: 0.3,
        metalness: 0.35,
      });

      return {
        allPoints: pts,
        petalPoints: pPts,
        leafPoints: lPts,
        pearlPoints: gPts,
        petalGeo: pGeo,
        leafGeo: lGeo,
        pearlGeo: gGeo,
        petalMat: pMat,
        leafMat: lMat,
        pearlMat: gMat,
      };
    }, []);

  // Apply rich botanical color palette to petal instances once
  useEffect(() => {
    if (petalMeshRef.current) {
      for (let i = 0; i < petalPoints.length; i++) {
        petalMeshRef.current.setColorAt(i, petalPoints[i].color);
      }
      if (petalMeshRef.current.instanceColor) {
        petalMeshRef.current.instanceColor.needsUpdate = true;
      }
    }
  }, [petalPoints]);

  useEffect(() => {
    return () => {
      petalGeo.dispose();
      leafGeo.dispose();
      pearlGeo.dispose();
      petalMat.dispose();
      leafMat.dispose();
      pearlMat.dispose();
    };
  }, [petalGeo, leafGeo, pearlGeo, petalMat, leafMat, pearlMat]);

  // Listen to pointer/touch movement so Atena can brush & scatter the floral petals smoothly
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      if (!active) return;
      pointerNdc.current.set(
        (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1,
        -(e.clientY / Math.max(1, window.innerHeight)) * 2 + 1
      );
    };
    const onLeave = () => pointerNdc.current.set(99, 99);
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerup', onLeave, { passive: true });
    window.addEventListener('pointerleave', onLeave, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onLeave);
      window.removeEventListener('pointerleave', onLeave);
    };
  }, [active]);

  // Trigger a joyful wind-scatter impulse whenever the butterfly or button is clicked
  useEffect(() => {
    if (magicTriggerCount > lastTrigger.current) {
      lastTrigger.current = magicTriggerCount;
      for (let i = 0; i < allPoints.length; i++) {
        const p = allPoints[i];
        const a = p.phase * 3.1;
        p.vel.set(
          Math.cos(a) * (1.8 + (i % 5) * 0.35),
          Math.sin(a * 1.4) * 1.4 + 0.45,
          Math.sin(a) * 1.2
        );
      }
    }
  }, [magicTriggerCount, allPoints]);

  useFrame((state, delta) => {
    if (!groupRef.current) return;
    groupRef.current.visible = active;
    if (!active) {
      wasActive.current = false;
      return;
    }

    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;

    if (!wasActive.current) {
      wasActive.current = true;
      gatherClock.current = reducedMotion ? 3.0 : 0;
      for (let i = 0; i < allPoints.length; i++) {
        allPoints[i].pos.copy(reducedMotion ? allPoints[i].target : allPoints[i].start);
        allPoints[i].vel.set(0, 0, 0);
      }
    }

    gatherClock.current = Math.min(5, gatherClock.current + dt);

    // Intersect pointer ray with the z=0 floral sculpture plane for smooth touch/mouse petal disturbance
    let pointerActive = false;
    if (Math.abs(pointerNdc.current.x) <= 1.1 && Math.abs(pointerNdc.current.y) <= 1.1) {
      raycaster.setFromCamera(pointerNdc.current, camera);
      if (raycaster.ray.intersectPlane(planeZ, pointerWorld.current)) {
        pointerActive = true;
      }
    }

    const updateList = (list: FloralPoint[], mesh: THREE.InstancedMesh | null, isPearl = false) => {
      if (!mesh) return;
      for (let i = 0; i < list.length; i++) {
        const p = list[i];
        const stagger = (i / Math.max(1, list.length)) * 0.75;
        const gP = THREE.MathUtils.clamp((gatherClock.current - stagger) / 1.35, 0, 1);
        const gEase = 1 - Math.pow(1 - gP, 3);

        if (gP < 1 && !reducedMotion) {
          // Graceful swirling arrival into letter positions
          const swirl = (1 - gEase) * 0.75;
          p.pos.lerpVectors(p.start, p.target, gEase);
          p.pos.x += Math.sin(p.phase + t * 2.2) * swirl;
          p.pos.y += Math.cos(p.phase + t * 1.8) * swirl * 0.6;
        } else {
          // Spring-damped return to letter target + gentle organic breathing
          const breatheX = reducedMotion ? 0 : Math.sin(t * 1.4 + p.phase) * 0.014;
          const breatheY = reducedMotion ? 0 : Math.cos(t * 1.2 + p.phase) * 0.016;
          const goalX = p.target.x + breatheX;
          const goalY = p.target.y + breatheY;
          const goalZ = p.target.z;

          // Local radial repulsion when user's finger or cursor brushes over the letters
          if (pointerActive && !reducedMotion) {
            tmpDiff.set(p.pos.x - pointerWorld.current.x, p.pos.y - pointerWorld.current.y, p.pos.z);
            const distSq = tmpDiff.x * tmpDiff.x + tmpDiff.y * tmpDiff.y;
            const radius = 0.68;
            if (distSq < radius * radius && distSq > 0.0001) {
              const dist = Math.sqrt(distSq);
              const force = (1 - dist / radius) * 14.5 * dt;
              p.vel.x += (tmpDiff.x / dist) * force;
              p.vel.y += (tmpDiff.y / dist) * force;
              p.vel.z += (Math.sin(p.phase) * 0.6 + 0.5) * force;
            }
          }

          // Smooth spring force back to exact letter position
          const stiffness = 6.2;
          const damping = Math.exp(-dt * 4.4);
          p.vel.x = (p.vel.x + (goalX - p.pos.x) * stiffness * dt) * damping;
          p.vel.y = (p.vel.y + (goalY - p.pos.y) * stiffness * dt) * damping;
          p.vel.z = (p.vel.z + (goalZ - p.pos.z) * stiffness * dt) * damping;

          p.pos.x += p.vel.x * dt * 2.1;
          p.pos.y += p.vel.y * dt * 2.1;
          p.pos.z += p.vel.z * dt * 2.1;
        }

        const speedTilt = Math.min(1.4, p.vel.length() * 0.45);
        dummy.position.copy(p.pos);
        dummy.rotation.set(
          p.rot.x + speedTilt + (reducedMotion ? 0 : Math.sin(t * 1.2 + p.phase) * 0.14),
          p.rot.y + speedTilt * 0.8 + (isPearl ? t * 0.9 : 0),
          p.rot.z + (reducedMotion ? 0 : Math.cos(t * 0.9 + p.phase) * 0.12)
        );
        const s = p.scale * (0.35 + gEase * 0.65);
        dummy.scale.setScalar(s);
        dummy.updateMatrix();
        mesh.setMatrixAt(i, dummy.matrix);
      }
      mesh.instanceMatrix.needsUpdate = true;
    };

    updateList(petalPoints, petalMeshRef.current, false);
    updateList(leafPoints, leafMeshRef.current, false);
    updateList(pearlPoints, pearlMeshRef.current, true);
  });

  return (
    <group ref={groupRef}>
      {/* Low subtle meadow garden border beneath the suspended floral ATENA sculpture */}
      <group position={[0, -1.18, -0.4]}>
        <Flower species="rose" position={[-1.7, 0, 0.1]} headTilt={[0.26, 0.2, 0]} scale={0.9} stemHeight={0.85} color="#F2C1D0" accentColor="#C9738F" windPhase={0.4} reducedMotion={reducedMotion} />
        <Flower species="lavender" position={[-0.9, 0, -0.3]} scale={0.92} stemHeight={1.08} windPhase={1.2} reducedMotion={reducedMotion} />
        <Flower species="tulip" position={[0.0, 0, -0.25]} headTilt={[0.2, 0, 0]} scale={0.88} stemHeight={0.92} color="#FFFBF4" accentColor="#E8B7C5" windPhase={2.1} reducedMotion={reducedMotion} />
        <Flower species="lavender" position={[0.92, 0, -0.28]} scale={0.9} stemHeight={1.05} windPhase={2.8} reducedMotion={reducedMotion} />
        <Flower species="peony" position={[1.72, 0, 0.12]} headTilt={[0.26, -0.2, 0]} scale={0.92} stemHeight={0.84} color="#F6D0DC" accentColor="#D2829C" windPhase={3.4} reducedMotion={reducedMotion} />
      </group>

      {/* 3D Botanical Sculpture: ATENA */}
      <instancedMesh
        ref={petalMeshRef}
        args={[petalGeo, petalMat, petalPoints.length]}
        frustumCulled={false}
      />
      <instancedMesh
        ref={leafMeshRef}
        args={[leafGeo, leafMat, leafPoints.length]}
        frustumCulled={false}
      />
      <instancedMesh
        ref={pearlMeshRef}
        args={[pearlGeo, pearlMat, pearlPoints.length]}
        frustumCulled={false}
      />

      {/* Interactive Butterfly orbiting & dancing gracefully around the floral letters */}
      <Butterfly
        center={[0.0, 1.25, 0.55]}
        orbitRadius={[1.85, 0.42, 0.65]}
        speed={0.56}
        phase={0.5}
        scale={0.95}
        primaryColor="#F5C9D7"
        accentColor="#DFC48D"
        interactive
        onClick={() => onButterflyTap()}
        reducedMotion={reducedMotion}
        visible={active}
      />
      <Butterfly
        center={[-1.4, 1.45, -0.45]}
        orbitRadius={[0.95, 0.28, 0.55]}
        speed={0.42}
        phase={3.1}
        scale={0.72}
        primaryColor="#DCD2F4"
        accentColor="#D9C49A"
        reducedMotion={reducedMotion}
        visible={active}
      />
    </group>
  );
};
