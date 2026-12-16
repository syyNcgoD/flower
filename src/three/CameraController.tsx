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

interface ChapterFramingSpec {
  /** World-space focal center of the subject */
  target: [number, number, number];
  /** Actual bounding width & height of the primary subject in world units */
  boundsW: number;
  boundsH: number;
  /** Depth padding so front-most petals/tag stay comfortably inside frustum */
  depthMargin: number;
  /** Vertical fraction of viewport reserved for the 3D subject (leaving clean UI safe areas top & bottom) */
  safeFracH: number;
  safeFracW: number;
  /** Viewing direction angles (elevation in radians above horizon, yaw in radians) */
  elevation: number;
  yaw: number;
  fovDesktop: number;
  fovMobile: number;
  orbitSpeed: number;
  orbitAmp: number;
}

/**
 * Physically derived camera framing per chapter using actual 3D subject bounds,
 * viewport aspect ratio, and reserved top/bottom UI safe zones (zero cropping or text overlap!).
 */
const CHAPTER_FRAMING: Record<ChapterId, ChapterFramingSpec> = {
  // Ch 01: Macro conservatory rosebud & mossy ledge
  0: {
    target: [0.0, 0.14, 0.0],
    boundsW: 2.35,
    boundsH: 1.65,
    depthMargin: 0.75,
    safeFracH: 0.56,
    safeFracW: 0.84,
    elevation: 0.17,
    yaw: 0.04,
    fovDesktop: 35,
    fovMobile: 40,
    orbitSpeed: 0.14,
    orbitAmp: 0.14,
  },
  // Ch 02: Sunlit secret garden path & receding sanctuary hedges
  1: {
    target: [0.0, 0.25, -0.35],
    boundsW: 4.2,
    boundsH: 2.25,
    depthMargin: 1.15,
    safeFracH: 0.62,
    safeFracW: 0.88,
    elevation: 0.2,
    yaw: 0.03,
    fovDesktop: 39,
    fovMobile: 44,
    orbitSpeed: 0.15,
    orbitAmp: 0.34,
  },
  // Ch 03: Staggered botanical clearing with 5 interactive flower buds
  2: {
    target: [0.0, 0.28, 0.05],
    boundsW: 4.15,
    boundsH: 1.95,
    depthMargin: 0.95,
    safeFracH: 0.56,
    safeFracW: 0.88,
    elevation: 0.22,
    yaw: 0.0,
    fovDesktop: 38,
    fovMobile: 43,
    orbitSpeed: 0.1,
    orbitAmp: 0.14,
  },
  // Ch 04: Couture Parisian Bouquet (exact bounds -> top lavender to bottom silk tails always inside safe frame!)
  3: {
    target: [0.0, 0.18, 0.0],
    boundsW: 1.75,
    boundsH: 2.18,
    depthMargin: 0.65,
    safeFracH: 0.55,
    safeFracW: 0.82,
    elevation: 0.14,
    yaw: 0.06,
    fovDesktop: 34,
    fovMobile: 39,
    orbitSpeed: 0.0,
    orbitAmp: 0.0,
  },
  // Ch 05: Crisp 3D Floral ATENA Sculpture (guaranteed full 5-letter fit even on 360px portrait phones!)
  4: {
    target: [0.0, 0.52, 0.0],
    boundsW: 3.9,
    boundsH: 1.15,
    depthMargin: 0.55,
    safeFracH: 0.52,
    safeFracW: 0.86,
    elevation: 0.04,
    yaw: 0.0,
    fovDesktop: 36,
    fovMobile: 42,
    orbitSpeed: 0.12,
    orbitAmp: 0.12,
  },
  // Ch 06: Three-quarter elevated stationery desk & thick wax-sealed cotton envelope
  5: {
    target: [0.0, 0.04, 0.05],
    boundsW: 2.65,
    boundsH: 1.75,
    depthMargin: 0.75,
    safeFracH: 0.56,
    safeFracW: 0.84,
    elevation: 0.62,
    yaw: -0.22,
    fovDesktop: 35,
    fovMobile: 40,
    orbitSpeed: 0.1,
    orbitAmp: 0.14,
  },
  // Ch 07: Golden-hour to starry midnight meadow & ATENA constellation
  6: {
    target: [0.0, 0.45, -0.35],
    boundsW: 4.5,
    boundsH: 2.55,
    depthMargin: 1.15,
    safeFracH: 0.62,
    safeFracW: 0.88,
    elevation: 0.18,
    yaw: 0.0,
    fovDesktop: 40,
    fovMobile: 45,
    orbitSpeed: 0.09,
    orbitAmp: 0.32,
  },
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
  const lookTarget = useRef(new THREE.Vector3(0, 0.14, 0));
  const desiredPos = useRef(new THREE.Vector3(0, 0.85, 4.6));
  const desiredTarget = useRef(new THREE.Vector3(0, 0.14, 0));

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
    const spec = CHAPTER_FRAMING[chapter];
    const isPortrait = aspect < 0.85;
    const targetFov = isPortrait ? spec.fovMobile : spec.fovDesktop;
    const fovRad = THREE.MathUtils.degToRad(targetFov);
    const tanHalfFov = Math.tan(fovRad * 0.5);

    // Exact bounding-box camera distance so both width and height fit cleanly within safe viewport margins
    const distV = (spec.boundsH * 0.5) / (tanHalfFov * spec.safeFracH);
    const distH = (spec.boundsW * 0.5) / (tanHalfFov * Math.max(0.35, aspect) * spec.safeFracW);
    const baseDist = Math.max(distV, distH) + spec.depthMargin;
    const zoomOffset = chapter === 3 ? bouquetZoom : 0;
    const dist = Math.max(2.6, baseDist + zoomOffset);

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

    const parallax = reducedMotion ? 0 : chapter === 3 ? 0.05 : isMobile ? 0.1 : 0.22;
    const orbitYaw =
      reducedMotion || !spec.orbitAmp
        ? 0
        : Math.sin(t * spec.orbitSpeed) * spec.orbitAmp * 0.14;
    const breatheY = reducedMotion ? 0 : Math.sin(t * 0.5) * 0.03;

    const totalYaw = spec.yaw + orbitYaw + smoothPointer.current.x * parallax * 0.16;
    const horizDist = Math.cos(spec.elevation) * dist;
    const vertOffset = Math.sin(spec.elevation) * dist;

    desiredPos.current.set(
      spec.target[0] + Math.sin(totalYaw) * horizDist + arcWave * 0.45 * transitionDir.current,
      spec.target[1] + vertOffset + breatheY - smoothPointer.current.y * parallax * 0.35 + arcWave * 0.14,
      spec.target[2] + Math.cos(totalYaw) * horizDist - arcWave * 0.3
    );

    desiredTarget.current.set(
      spec.target[0] + smoothPointer.current.x * parallax * 0.12,
      spec.target[1],
      spec.target[2]
    );

    const lerpRate = reducedMotion ? 1 - Math.exp(-dt * 8) : 1 - Math.exp(-dt * 2.8);
    camera.position.lerp(desiredPos.current, lerpRate);
    lookTarget.current.lerp(desiredTarget.current, lerpRate);
    camera.lookAt(lookTarget.current);

    if (camera instanceof THREE.PerspectiveCamera) {
      if (Math.abs(camera.fov - targetFov) > 0.05) {
        camera.fov = THREE.MathUtils.lerp(camera.fov, targetFov, lerpRate);
        camera.updateProjectionMatrix();
      }
    }
  });

  return null;
};
