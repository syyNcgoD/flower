import React, { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { ChapterId } from '../config/experience';

interface CameraControllerProps {
  chapter: ChapterId;
  bouquetZoom?: number;
  reducedMotion?: boolean;
  isMobile: boolean;
  aspect: number;
}

interface CameraShot {
  pos: [number, number, number];
  target: [number, number, number];
  fov: number;
  orbitSpeed: number;
  orbitAmp: number;
}

// Carefully composed landscape desktop framing
const DESKTOP_SHOTS: Record<ChapterId, CameraShot> = {
  0: { pos: [0.0, 0.88, 4.15], target: [0.0, 0.28, 0.0], fov: 36, orbitSpeed: 0.14, orbitAmp: 0.16 },
  1: { pos: [0.15, 1.48, 5.45], target: [0.0, 0.42, -0.2], fov: 40, orbitSpeed: 0.16, orbitAmp: 0.42 },
  2: { pos: [0.0, 1.62, 6.25], target: [0.0, 0.44, 0.05], fov: 40, orbitSpeed: 0.1, orbitAmp: 0.14 },
  3: { pos: [0.0, 1.18, 5.75], target: [0.0, 0.46, 0.0], fov: 35, orbitSpeed: 0.0, orbitAmp: 0.0 },
  4: { pos: [0.0, 1.12, 5.65], target: [0.0, 0.74, 0.0], fov: 38, orbitSpeed: 0.12, orbitAmp: 0.18 },
  5: { pos: [0.0, 1.05, 4.55], target: [0.0, 0.56, 0.0], fov: 37, orbitSpeed: 0.11, orbitAmp: 0.15 },
  6: { pos: [0.0, 1.62, 6.2], target: [0.0, 0.58, -0.2], fov: 42, orbitSpeed: 0.1, orbitAmp: 0.42 },
};

// Dedicated portrait mobile framing (calibrated for 360x800, 375x667, 390x844, 430x932)
const MOBILE_SHOTS: Record<ChapterId, CameraShot> = {
  0: { pos: [0.0, 0.82, 5.45], target: [0.0, 0.24, 0.0], fov: 40, orbitSpeed: 0.14, orbitAmp: 0.12 },
  1: { pos: [0.0, 1.45, 7.15], target: [0.0, 0.36, -0.2], fov: 44, orbitSpeed: 0.15, orbitAmp: 0.28 },
  2: { pos: [0.0, 1.68, 8.65], target: [0.0, 0.42, 0.05], fov: 44, orbitSpeed: 0.1, orbitAmp: 0.1 },
  3: { pos: [0.0, 1.14, 7.25], target: [0.0, 0.44, 0.0], fov: 40, orbitSpeed: 0.0, orbitAmp: 0.0 },
  4: { pos: [0.0, 1.05, 8.45], target: [0.0, 0.68, 0.0], fov: 42, orbitSpeed: 0.11, orbitAmp: 0.14 },
  5: { pos: [0.0, 0.98, 6.15], target: [0.0, 0.52, 0.0], fov: 41, orbitSpeed: 0.1, orbitAmp: 0.12 },
  6: { pos: [0.0, 1.58, 7.75], target: [0.0, 0.58, -0.2], fov: 45, orbitSpeed: 0.09, orbitAmp: 0.28 },
};

export const CameraController: React.FC<CameraControllerProps> = ({
  chapter,
  bouquetZoom = 0,
  reducedMotion = false,
  isMobile,
  aspect,
}) => {
  const { camera } = useThree();
  const pointer = useRef({ x: 0, y: 0 });
  const smoothPointer = useRef({ x: 0, y: 0 });
  const lookTarget = useRef(new THREE.Vector3(0, 0.28, 0));
  const desiredPos = useRef(new THREE.Vector3(0, 0.88, 4.15));
  const desiredTarget = useRef(new THREE.Vector3(0, 0.28, 0));

  // Smooth curved camera glide impulse on chapter transitions
  const prevChapter = useRef<ChapterId>(chapter);
  const transitionArc = useRef(0);
  const transitionDir = useRef(1);

  useEffect(() => {
    if (chapter !== prevChapter.current) {
      transitionDir.current = chapter > prevChapter.current ? 1 : -1;
      transitionArc.current = reducedMotion ? 0 : 1;
      prevChapter.current = chapter;
    }
  }, [chapter, reducedMotion]);

  useEffect(() => {
    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch' && chapter === 3) return;
      const nx = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
      const ny = (e.clientY / Math.max(1, window.innerHeight)) * 2 - 1;
      pointer.current.x = THREE.MathUtils.clamp(nx, -1, 1);
      pointer.current.y = THREE.MathUtils.clamp(ny, -1, 1);
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    return () => window.removeEventListener('pointermove', onPointerMove);
  }, [chapter]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const isPortrait = aspect < 0.85;
    const shot = isPortrait ? MOBILE_SHOTS[chapter] : DESKTOP_SHOTS[chapter];

    // Fine aspect adjustment for extra-narrow phones (360x800) or tablets (768x1024)
    const extraNarrowPull = isPortrait && aspect < 0.5 ? (0.5 - aspect) * 6.5 : 0;
    const zoomOffset = chapter === 3 ? bouquetZoom : 0;

    // Decay curved spline transition arc smoothly
    transitionArc.current = Math.max(0, transitionArc.current - dt * 1.15);
    const arcWave = Math.sin(transitionArc.current * Math.PI);

    smoothPointer.current.x = THREE.MathUtils.lerp(
      smoothPointer.current.x,
      pointer.current.x,
      1 - Math.exp(-dt * 3.5)
    );
    smoothPointer.current.y = THREE.MathUtils.lerp(
      smoothPointer.current.y,
      pointer.current.y,
      1 - Math.exp(-dt * 3.5)
    );

    const parallaxFactor = reducedMotion ? 0 : chapter === 3 ? 0.06 : isMobile ? 0.12 : 0.24;
    const orbitX =
      reducedMotion || !shot.orbitAmp
        ? 0
        : Math.sin(t * shot.orbitSpeed) * shot.orbitAmp;
    const breatheY = reducedMotion ? 0 : Math.sin(t * 0.52) * 0.038;

    desiredPos.current.set(
      shot.pos[0] + orbitX + smoothPointer.current.x * parallaxFactor + arcWave * 0.52 * transitionDir.current,
      shot.pos[1] + breatheY - smoothPointer.current.y * parallaxFactor * 0.45 + arcWave * 0.16,
      shot.pos[2] + extraNarrowPull + zoomOffset - arcWave * 0.35
    );

    desiredTarget.current.set(
      shot.target[0] + smoothPointer.current.x * parallaxFactor * 0.16,
      shot.target[1],
      shot.target[2]
    );

    const lerpRate = reducedMotion ? 1 - Math.exp(-dt * 8) : 1 - Math.exp(-dt * 2.8);
    camera.position.lerp(desiredPos.current, lerpRate);
    lookTarget.current.lerp(desiredTarget.current, lerpRate);
    camera.lookAt(lookTarget.current);

    if (camera instanceof THREE.PerspectiveCamera) {
      if (Math.abs(camera.fov - shot.fov) > 0.05) {
        camera.fov = THREE.MathUtils.lerp(camera.fov, shot.fov, lerpRate);
        camera.updateProjectionMatrix();
      }
    }
  });

  return null;
};
