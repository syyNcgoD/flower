import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { EXPERIENCE_CONFIG } from '../config/experience';
import { Butterfly } from '../three/Butterfly';
import { createMiniBlossomGeometry, createPetalGeometry } from '../three/PetalGeometry';

interface ButterflySceneProps {
  active: boolean;
  magicTriggerCount: number;
  onButterflyTap: () => void;
  reducedMotion: boolean;
}

interface FloralGlyphPoint {
  target: THREE.Vector3;
  start: THREE.Vector3;
  pos: THREE.Vector3;
  vel: THREE.Vector3;
  rot: THREE.Euler;
  scale: number;
  phase: number;
  color: THREE.Color;
  kind: 'rosette' | 'petal';
}

/**
 * High-precision contour + blue-noise interior sampling of crisp serif "ATENA" letterforms:
 * 1. Traces outer stroke edges first so every serif and stem of A-T-E-N-A is razor-sharp & immediately readable.
 * 2. Fills interiors uniformly with minimum-distance Poisson filtering (zero striping, zero oversized clumping).
 */
function sampleCrispFloralTypography(word: string): FloralGlyphPoint[] {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 240;
  const ctx = canvas.getContext('2d');
  if (!ctx) return [];

  ctx.fillStyle = '#000000';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 156px Georgia, "Times New Roman", serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  // Wide, balanced architectural letter spacing for unmistakable silhouette clarity
  const chars = word.split('');
  const spacing = 174;
  const startX = canvas.width * 0.5 - ((chars.length - 1) * spacing) * 0.5;
  chars.forEach((ch, idx) => {
    ctx.fillText(ch, startX + idx * spacing, canvas.height * 0.5 + 8);
  });

  const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
  const isInk = (x: number, y: number) => {
    if (x < 0 || y < 0 || x >= canvas.width || y >= canvas.height) return false;
    return data[(y * canvas.width + x) * 4] > 140;
  };

  const contourCandidates: [number, number][] = [];
  const interiorCandidates: [number, number][] = [];

  for (let y = 2; y < canvas.height - 2; y += 2) {
    for (let x = 2; x < canvas.width - 2; x += 2) {
      if (!isInk(x, y)) continue;
      const edge =
        !isInk(x - 2, y) || !isInk(x + 2, y) || !isInk(x, y - 2) || !isInk(x, y + 2);
      if (edge) contourCandidates.push([x, y]);
      else interiorCandidates.push([x, y]);
    }
  }

  // Deterministic pseudo-random shuffle so sampling is balanced & artifact-free
  let seed = 42019;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  const shuffle = (arr: [number, number][]) => {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      const tmp = arr[i];
      arr[i] = arr[j];
      arr[j] = tmp;
    }
  };
  shuffle(contourCandidates);
  shuffle(interiorCandidates);

  // Spatial-hash Poisson-disc filter for crisp uniform botanical spacing
  const accepted: { x: number; y: number; isEdge: boolean }[] = [];
  const cellSize = 10;
  const grid = new Map<string, [number, number][]>();

  const tryAccept = (x: number, y: number, minDist: number, isEdge: boolean): boolean => {
    const gx = Math.floor(x / cellSize);
    const gy = Math.floor(y / cellSize);
    const minSq = minDist * minDist;
    for (let dx = -2; dx <= 2; dx++) {
      for (let dy = -2; dy <= 2; dy++) {
        const bucket = grid.get(`${gx + dx},${gy + dy}`);
        if (!bucket) continue;
        for (let i = 0; i < bucket.length; i++) {
          const ddx = bucket[i][0] - x;
          const ddy = bucket[i][1] - y;
          if (ddx * ddx + ddy * ddy < minSq) return false;
        }
      }
    }
    const key = `${gx},${gy}`;
    if (!grid.has(key)) grid.set(key, []);
    grid.get(key)!.push([x, y]);
    accepted.push({ x, y, isEdge });
    return true;
  };

  // Pass 1: Trace sharp letter silhouette contours first
  for (let i = 0; i < contourCandidates.length && accepted.length < 360; i++) {
    const [cx, cy] = contourCandidates[i];
    tryAccept(cx, cy, 8.8, true);
  }
  // Pass 2: Fill letter stroke interiors evenly with plush miniature blossoms
  for (let i = 0; i < interiorCandidates.length && accepted.length < 620; i++) {
    const [ix, iy] = interiorCandidates[i];
    tryAccept(ix, iy, 10.6, false);
  }

  // Luminous haute-couture botanical color palette (high contrast against deep emerald-slate backdrop!)
  const palette = [
    '#F4C2D2', // blush peony
    '#E89EB6', // dusty rose
    '#FFF6ED', // creamy ivory
    '#D5C8F0', // soft lavender
    '#F5DFB6', // warm champagne
    '#EFB4C8', // petal pink
  ];

  const worldW = 3.65;
  const worldH = (canvas.height / canvas.width) * worldW;

  return accepted.map((pt, i) => {
    const tx = (pt.x / canvas.width - 0.5) * worldW;
    const ty = -(pt.y / canvas.height - 0.5) * worldH + 0.52;
    const tz = (pt.isEdge ? 0.0 : 0.03) + (rand() - 0.5) * 0.04;

    // Swirling garden wind origin around the perimeter
    const a = (i / Math.max(1, accepted.length)) * Math.PI * 6 + rand() * 0.4;
    const r = 2.6 + rand() * 1.6;
    const sx = Math.cos(a) * r;
    const sy = -0.5 + rand() * 2.4;
    const sz = Math.sin(a) * 1.4 - 0.6;

    const kind: 'rosette' | 'petal' = pt.isEdge
      ? i % 3 === 0
        ? 'petal'
        : 'rosette'
      : i % 2 === 0
        ? 'rosette'
        : 'petal';

    return {
      target: new THREE.Vector3(tx, ty, tz),
      start: new THREE.Vector3(sx, sy, sz),
      pos: new THREE.Vector3(sx, sy, sz),
      vel: new THREE.Vector3(),
      // Face cleanly toward the viewer (+Z) with subtle gentle botanical angle variation
      rot: new THREE.Euler(
        (rand() - 0.5) * 0.28,
        (rand() - 0.5) * 0.28,
        rand() * Math.PI * 2
      ),
      scale: kind === 'rosette' ? 0.78 + rand() * 0.36 : 0.72 + rand() * 0.34,
      phase: i * 0.31,
      color: new THREE.Color(palette[i % palette.length]),
      kind,
    };
  });
}

/**
 * Chapter 05: Museum-grade 3D Floral Typography Sculpture spelling "ATENA".
 * Constructed from ~600 crisp miniature 5-petal rosettes and delicate curved rose petals
 * with smooth wind gathering, interactive touch/pointer scattering, and spring-back physics.
 */
export const ButterflyScene: React.FC<ButterflySceneProps> = ({
  active,
  magicTriggerCount,
  onButterflyTap,
  reducedMotion,
}) => {
  const groupRef = useRef<THREE.Group>(null);
  const rosetteMeshRef = useRef<THREE.InstancedMesh>(null);
  const petalMeshRef = useRef<THREE.InstancedMesh>(null);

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

  const { allPoints, rosettePoints, petalPoints, rosetteGeo, petalGeo, rosetteMat, petalMat } =
    useMemo(() => {
      const pts = sampleCrispFloralTypography(EXPERIENCE_CONFIG.chapter5.particleName);
      const rPts = pts.filter((p) => p.kind === 'rosette');
      const pPts = pts.filter((p) => p.kind === 'petal');

      // Dainty 5-petal botanical rosettes facing +Z
      const rGeo = createMiniBlossomGeometry(0.046);
      // Small delicate cupped rose petals oriented cleanly toward viewer
      const pGeo = createPetalGeometry({
        length: 0.068,
        width: 0.056,
        cupDepth: 0.014,
        archBelly: 0.012,
        tipCurl: 0.004,
        baseColor: '#FFFFFF',
        midColor: '#FFFFFF',
        tipColor: '#FFFFFF',
        throatShadow: 0.88,
        segmentsU: 6,
        segmentsV: 6,
      });
      pGeo.translate(0, -0.034, 0);

      // Clean bright PBR material multiplying smoothly with instanceColor (zero vertexColor conflict!)
      const rMat = new THREE.MeshStandardMaterial({
        vertexColors: true,
        roughness: 0.45,
        metalness: 0.04,
        emissive: '#3B2830',
        emissiveIntensity: 0.22,
        side: THREE.DoubleSide,
      });

      const pMat = new THREE.MeshStandardMaterial({
        roughness: 0.48,
        metalness: 0.02,
        emissive: '#3A262E',
        emissiveIntensity: 0.2,
        side: THREE.DoubleSide,
      });

      return {
        allPoints: pts,
        rosettePoints: rPts,
        petalPoints: pPts,
        rosetteGeo: rGeo,
        petalGeo: pGeo,
        rosetteMat: rMat,
        petalMat: pMat,
      };
    }, []);

  useEffect(() => {
    if (rosetteMeshRef.current) {
      for (let i = 0; i < rosettePoints.length; i++) {
        rosetteMeshRef.current.setColorAt(i, rosettePoints[i].color);
      }
      if (rosetteMeshRef.current.instanceColor) {
        rosetteMeshRef.current.instanceColor.needsUpdate = true;
      }
    }
    if (petalMeshRef.current) {
      for (let i = 0; i < petalPoints.length; i++) {
        petalMeshRef.current.setColorAt(i, petalPoints[i].color);
      }
      if (petalMeshRef.current.instanceColor) {
        petalMeshRef.current.instanceColor.needsUpdate = true;
      }
    }
  }, [rosettePoints, petalPoints]);

  useEffect(() => {
    return () => {
      rosetteGeo.dispose();
      petalGeo.dispose();
      rosetteMat.dispose();
      petalMat.dispose();
    };
  }, [rosetteGeo, petalGeo, rosetteMat, petalMat]);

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

  useEffect(() => {
    if (magicTriggerCount > lastTrigger.current) {
      lastTrigger.current = magicTriggerCount;
      for (let i = 0; i < allPoints.length; i++) {
        const p = allPoints[i];
        const a = p.phase * 2.7;
        p.vel.set(
          Math.cos(a) * (1.45 + (i % 4) * 0.3),
          Math.sin(a * 1.3) * 1.15 + 0.35,
          Math.sin(a) * 0.9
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

    let pointerActive = false;
    if (Math.abs(pointerNdc.current.x) <= 1.05 && Math.abs(pointerNdc.current.y) <= 1.05) {
      raycaster.setFromCamera(pointerNdc.current, camera);
      if (raycaster.ray.intersectPlane(planeZ, pointerWorld.current)) {
        pointerActive = true;
      }
    }

    const updateGroup = (list: FloralGlyphPoint[], mesh: THREE.InstancedMesh | null) => {
      if (!mesh) return;
      for (let i = 0; i < list.length; i++) {
        const p = list[i];
        const stagger = (i / Math.max(1, list.length)) * 0.65;
        const gP = THREE.MathUtils.clamp((gatherClock.current - stagger) / 1.25, 0, 1);
        const gEase = 1 - Math.pow(1 - gP, 3);

        if (gP < 1 && !reducedMotion) {
          const swirl = (1 - gEase) * 0.65;
          p.pos.lerpVectors(p.start, p.target, gEase);
          p.pos.x += Math.sin(p.phase + t * 2.1) * swirl;
          p.pos.y += Math.cos(p.phase + t * 1.7) * swirl * 0.5;
        } else {
          const breatheX = reducedMotion ? 0 : Math.sin(t * 1.3 + p.phase) * 0.008;
          const breatheY = reducedMotion ? 0 : Math.cos(t * 1.1 + p.phase) * 0.01;
          const goalX = p.target.x + breatheX;
          const goalY = p.target.y + breatheY;
          const goalZ = p.target.z;

          if (pointerActive && !reducedMotion) {
            tmpDiff.set(p.pos.x - pointerWorld.current.x, p.pos.y - pointerWorld.current.y, p.pos.z);
            const distSq = tmpDiff.x * tmpDiff.x + tmpDiff.y * tmpDiff.y;
            const radius = 0.56;
            if (distSq < radius * radius && distSq > 0.0001) {
              const dist = Math.sqrt(distSq);
              const force = (1 - dist / radius) * 13.5 * dt;
              p.vel.x += (tmpDiff.x / dist) * force;
              p.vel.y += (tmpDiff.y / dist) * force;
              p.vel.z += (Math.sin(p.phase) * 0.5 + 0.45) * force;
            }
          }

          const stiffness = 7.2;
          const damping = Math.exp(-dt * 4.8);
          p.vel.x = (p.vel.x + (goalX - p.pos.x) * stiffness * dt) * damping;
          p.vel.y = (p.vel.y + (goalY - p.pos.y) * stiffness * dt) * damping;
          p.vel.z = (p.vel.z + (goalZ - p.pos.z) * stiffness * dt) * damping;

          p.pos.x += p.vel.x * dt * 2.0;
          p.pos.y += p.vel.y * dt * 2.0;
          p.pos.z += p.vel.z * dt * 2.0;
        }

        const velTilt = Math.min(1.2, p.vel.length() * 0.4);
        dummy.position.copy(p.pos);
        dummy.rotation.set(
          p.rot.x + velTilt,
          p.rot.y + velTilt * 0.7,
          p.rot.z + (reducedMotion ? 0 : Math.sin(t * 0.9 + p.phase) * 0.08)
        );
        dummy.scale.setScalar(p.scale * (0.3 + gEase * 0.7));
        dummy.updateMatrix();
        mesh.setMatrixAt(i, dummy.matrix);
      }
      mesh.instanceMatrix.needsUpdate = true;
    };

    updateGroup(rosettePoints, rosetteMeshRef.current);
    updateGroup(petalPoints, petalMeshRef.current);
  });

  return (
    <group ref={groupRef}>
      {/* Crisp 3D Floral Typography Sculpture: ATENA */}
      <instancedMesh
        ref={rosetteMeshRef}
        args={[rosetteGeo, rosetteMat, rosettePoints.length]}
        frustumCulled={false}
      />
      <instancedMesh
        ref={petalMeshRef}
        args={[petalGeo, petalMat, petalPoints.length]}
        frustumCulled={false}
      />

      {/* Restrained butterflies orbiting wide OUTSIDE the letter halo so ATENA is never obscured */}
      <Butterfly
        center={[0.0, 1.38, -0.35]}
        orbitRadius={[2.25, 0.24, 0.55]}
        speed={0.44}
        phase={0.5}
        scale={0.62}
        primaryColor="#F3C1D1"
        accentColor="#D8C28E"
        interactive
        onClick={() => onButterflyTap()}
        reducedMotion={reducedMotion}
        visible={active}
      />
      <Butterfly
        center={[0.0, -0.35, -0.5]}
        orbitRadius={[2.1, 0.18, 0.45]}
        speed={0.36}
        phase={3.4}
        scale={0.54}
        primaryColor="#D8CEF2"
        accentColor="#C6B5E8"
        reducedMotion={reducedMotion}
        visible={active}
      />
    </group>
  );
};
