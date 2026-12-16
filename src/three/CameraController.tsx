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
  orbitSpeed?: number;
  orbitAmp?: number;
}

const DESKTOP_SHOTS: Record<ChapterId, CameraShot> = {
  // 01: Quiet Beginning — hero peony bud framed serenely in open center-lower space below Persian greeting
  0: { pos: [0.0, 0.92, 4.15], target: [0.0, 0.34, 0.0], fov: 36, orbitSpeed: 0.14, orbitAmp: 0.14 },
  // 02: Secret Garden — lush sweeping botanical meadow below headline
  1: { pos: [0.15, 1.48, 5.45], target: [0.0, 0.42, -0.2], fov: 40, orbitSpeed: 0.16, orbitAmp: 0.38 },
  // 03: Make Something Bloom — clean panoramic view of all 5 blooms with zero edge cropping
  2: { pos: [0.0, 1.62, 6.25], target: [0.0, 0.42, 0.05], fov: 40, orbitSpeed: 0.1, orbitAmp: 0.14 },
  // 04: Bouquet Made for Atena — museum perfume-editorial framing with generous breathing room top & bottom
  3: { pos: [0.0, 1.26, 5.45], target: [0.0, 0.56, 0.0], fov: 36, orbitSpeed: 0.0, orbitAmp: 0.0 },
  // 05: Butterfly Surprise — balanced view for bouquet + luminous ATENA particle constellation
  4: { pos: [0.0, 1.45, 5.75], target: [0.0, 0.88, 0.0], fov: 40, orbitSpeed: 0.12, orbitAmp: 0.2 },
  // 06: Letter in the Garden — floating ivory envelope framed cleanly above sunlit blooms
  5: { pos: [0.0, 1.12, 4.45], target: [0.0, 0.65, 0.0], fov: 38, orbitSpeed: 0.11, orbitAmp: 0.15 },
  // 07: Golden-Hour Ending — serene wide golden meadow vista
  6: { pos: [0.0, 1.62, 6.1], target: [0.0, 0.48, -0.2], fov: 42, orbitSpeed: 0.1, orbitAmp: 0.42 },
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
  const lookTarget = useRef(new THREE.Vector3(0, 0.34, 0));
  const desiredPos = useRef(new THREE.Vector3(0, 0.92, 4.15));
  const desiredTarget = useRef(new THREE.Vector3(0, 0.34, 0));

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
    const shot = DESKTOP_SHOTS[chapter];

    // Responsive aspect-aware distance framing for narrow mobile screens (360x800, 375x667, 390x844)
    const portraitCompensation = aspect < 0.85 ? (0.85 - aspect) * 4.5 : 0;
    const chapterExtraPull =
      chapter === 2
        ? portraitCompensation * 1.35
        : chapter === 3
          ? portraitCompensation * 1.05
          : portraitCompensation * 0.82;
    const zoomOffset = chapter === 3 ? bouquetZoom : 0;

    const mobileYShift = isMobile ? (chapter === 3 ? 0.04 : -0.04) : 0;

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

    const parallaxFactor = reducedMotion ? 0 : chapter === 3 ? 0.07 : isMobile ? 0.12 : 0.25;
    const orbitX =
      reducedMotion || !shot.orbitAmp
        ? 0
        : Math.sin(t * (shot.orbitSpeed ?? 0.14)) * shot.orbitAmp;
    const breatheY = reducedMotion ? 0 : Math.sin(t * 0.52) * 0.04;

    desiredPos.current.set(
      shot.pos[0] + orbitX + smoothPointer.current.x * parallaxFactor,
      shot.pos[1] + breatheY - smoothPointer.current.y * parallaxFactor * 0.5,
      shot.pos[2] + chapterExtraPull + zoomOffset
    );

    desiredTarget.current.set(
      shot.target[0] + smoothPointer.current.x * parallaxFactor * 0.18,
      shot.target[1] + mobileYShift,
      shot.target[2]
    );

    const lerpRate = reducedMotion ? 1 - Math.exp(-dt * 8) : 1 - Math.exp(-dt * 2.8);
    camera.position.lerp(desiredPos.current, lerpRate);
    lookTarget.current.lerp(desiredTarget.current, lerpRate);
    camera.lookAt(lookTarget.current);

    if (camera instanceof THREE.PerspectiveCamera) {
      const targetFov = shot.fov + (isMobile ? 4 : 0);
      if (Math.abs(camera.fov - targetFov) > 0.05) {
        camera.fov = THREE.MathUtils.lerp(camera.fov, targetFov, lerpRate);
        camera.updateProjectionMatrix();
      }
    }
  });

  return null;
};
