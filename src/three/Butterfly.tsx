import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { createButterflyWingGeometry } from './PetalGeometry';

export interface ButterflyProps {
  center?: [number, number, number];
  orbitRadius?: [number, number, number];
  speed?: number;
  phase?: number;
  scale?: number;
  primaryColor?: string;
  accentColor?: string;
  settled?: boolean;
  settledPosition?: [number, number, number];
  interactive?: boolean;
  onClick?: (worldPos: THREE.Vector3) => void;
  reducedMotion?: boolean;
  visible?: boolean;
}

/**
 * Generates a delicate high-DPI painterly botanical butterfly wing texture with translucent blush/lavender
 * wing scales, fine anatomical dark venation, and a subtle scalloped charcoal-gold outer margin.
 */
function createWingTexture(primary: string, accent: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, 512, 512);

    // Rich botanical pigment wash from ivory thorax root to blush/lavender outer margin
    const grad = ctx.createRadialGradient(48, 260, 18, 240, 256, 390);
    grad.addColorStop(0, '#FFFDF9');
    grad.addColorStop(0.32, primary);
    grad.addColorStop(0.68, accent);
    grad.addColorStop(0.9, '#6C5A55');
    grad.addColorStop(1, '#3F3431');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 512);

    // Subtle iridescent scale shimmer bands
    const sheen = ctx.createLinearGradient(0, 80, 512, 420);
    sheen.addColorStop(0, 'rgba(255, 252, 246, 0.22)');
    sheen.addColorStop(0.45, 'rgba(255, 255, 255, 0)');
    sheen.addColorStop(0.7, 'rgba(236, 212, 168, 0.26)');
    sheen.addColorStop(1, 'rgba(72, 56, 52, 0.18)');
    ctx.fillStyle = sheen;
    ctx.fillRect(0, 0, 512, 512);

    // Fine branching anatomical wing veins
    ctx.strokeStyle = 'rgba(66, 52, 48, 0.48)';
    ctx.lineCap = 'round';
    for (let i = 0; i < 8; i++) {
      ctx.lineWidth = i === 2 || i === 4 ? 3.2 : 2.1;
      ctx.beginPath();
      ctx.moveTo(14, 262);
      const endY = 38 + i * 62;
      ctx.quadraticCurveTo(210, (262 + endY) * 0.5 - 18, 496, endY);
      ctx.stroke();

      // Secondary branching fork near outer third
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(270, (262 + endY) * 0.5 - 6);
      ctx.quadraticCurveTo(375, endY - 14, 490, endY + 24);
      ctx.stroke();
    }

    // Delicate pearl-ivory margin dots along dark scalloped wing border
    ctx.fillStyle = 'rgba(255, 251, 244, 0.88)';
    for (let i = 0; i < 7; i++) {
      ctx.beginPath();
      ctx.arc(432 - Math.abs(i - 3) * 10, 74 + i * 62, 11, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

export const Butterfly: React.FC<ButterflyProps> = ({
  center = [0, 1.0, 0],
  orbitRadius = [1.4, 0.42, 1.1],
  speed = 0.52,
  phase = 0,
  scale = 0.65,
  primaryColor = '#EFC2D1',
  accentColor = '#CBB6DF',
  settled = false,
  settledPosition,
  interactive = false,
  onClick,
  reducedMotion = false,
  visible = true,
}) => {
  const groupRef = useRef<THREE.Group>(null);
  const leftForeRef = useRef<THREE.Mesh>(null);
  const rightForeRef = useRef<THREE.Mesh>(null);
  const leftHindRef = useRef<THREE.Mesh>(null);
  const rightHindRef = useRef<THREE.Mesh>(null);

  const prevPos = useRef(new THREE.Vector3(...center));
  const curPos = useRef(new THREE.Vector3(...center));
  const flutterBoost = useRef(0);

  const { foreGeo, hindGeo, wingMat, bodyMat, wingTex } = useMemo(() => {
    const fg = createButterflyWingGeometry(true);
    const hg = createButterflyWingGeometry(false);
    const tex = createWingTexture(primaryColor, accentColor);
    const wMat = new THREE.MeshPhysicalMaterial({
      map: tex,
      roughness: 0.46,
      metalness: 0.04,
      sheen: 0.65,
      sheenRoughness: 0.45,
      sheenColor: new THREE.Color('#FFF4E4'),
      transparent: true,
      opacity: 0.9,
      side: THREE.DoubleSide,
    });
    const bMat = new THREE.MeshStandardMaterial({
      color: '#3B302C',
      roughness: 0.62,
    });
    return { foreGeo: fg, hindGeo: hg, wingMat: wMat, bodyMat: bMat, wingTex: tex };
  }, [primaryColor, accentColor]);

  useEffect(() => {
    return () => {
      foreGeo.dispose();
      hindGeo.dispose();
      wingTex.dispose();
      wingMat.dispose();
      bodyMat.dispose();
    };
  }, [foreGeo, hindGeo, wingTex, wingMat, bodyMat]);

  useFrame((state, delta) => {
    if (!visible || !groupRef.current) return;
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;

    flutterBoost.current = Math.max(0, flutterBoost.current - dt * 1.4);

    if (settled && settledPosition) {
      curPos.current.set(
        THREE.MathUtils.lerp(groupRef.current.position.x, settledPosition[0], 1 - Math.exp(-dt * 2.2)),
        THREE.MathUtils.lerp(groupRef.current.position.y, settledPosition[1], 1 - Math.exp(-dt * 2.2)),
        THREE.MathUtils.lerp(groupRef.current.position.z, settledPosition[2], 1 - Math.exp(-dt * 2.2))
      );
      groupRef.current.position.copy(curPos.current);
      groupRef.current.rotation.y = THREE.MathUtils.lerp(groupRef.current.rotation.y, 0.38 + phase * 0.25, dt * 2);
      groupRef.current.rotation.x = THREE.MathUtils.lerp(groupRef.current.rotation.x, -0.42, dt * 2);
      groupRef.current.rotation.z = THREE.MathUtils.lerp(groupRef.current.rotation.z, 0.08, dt * 2);
    } else if (!reducedMotion) {
      const a = t * speed + phase;
      const targetX = center[0] + Math.sin(a) * orbitRadius[0] + Math.cos(a * 0.45) * 0.24;
      const targetY =
        center[1] +
        Math.sin(a * 1.6 + 0.5) * orbitRadius[1] +
        Math.sin(t * 4.2 + phase) * 0.032;
      const targetZ = center[2] + Math.cos(a * 0.8) * orbitRadius[2];

      prevPos.current.copy(groupRef.current.position);
      curPos.current.set(targetX, targetY, targetZ);
      groupRef.current.position.lerp(curPos.current, 1 - Math.exp(-dt * 4.2));

      const vel = curPos.current.clone().sub(prevPos.current);
      if (vel.lengthSq() > 0.00001) {
        const yaw = Math.atan2(vel.x, vel.z) * 0.55;
        groupRef.current.rotation.y = THREE.MathUtils.lerp(groupRef.current.rotation.y, yaw, dt * 4);
        groupRef.current.rotation.z = THREE.MathUtils.clamp(-vel.x * 1.35, -0.35, 0.35);
        groupRef.current.rotation.x = -0.34 + THREE.MathUtils.clamp(-vel.y * 1.15, -0.24, 0.24);
      }
    } else {
      groupRef.current.position.set(center[0], center[1], center[2]);
      groupRef.current.rotation.set(-0.34, 0.22, 0);
    }

    // Natural butterfly wing cadence with periodic graceful gliding pauses + forewing/hindwing phase lag
    const glideCycle = Math.sin(t * 0.7 + phase * 1.9);
    const isGliding = !settled && glideCycle > 0.62 && flutterBoost.current < 0.2;
    const flapFreq = settled ? 1.35 : 9.2 + flutterBoost.current * 8.5;
    const flapAmp = settled ? 0.34 : isGliding ? 0.08 : 0.82;
    const baseAngle = settled ? 0.62 : isGliding ? 0.36 : 0.34;

    const foreFlap = reducedMotion
      ? 0.42
      : baseAngle + Math.sin(t * flapFreq + phase * 3) * flapAmp;
    const hindFlap = reducedMotion
      ? 0.4
      : baseAngle + Math.sin(t * flapFreq + phase * 3 - 0.32) * (flapAmp * 0.9);

    if (rightForeRef.current && leftForeRef.current) {
      rightForeRef.current.rotation.y = -foreFlap;
      leftForeRef.current.rotation.y = foreFlap;
    }
    if (rightHindRef.current && leftHindRef.current) {
      rightHindRef.current.rotation.y = -hindFlap;
      leftHindRef.current.rotation.y = hindFlap;
    }
  });

  if (!visible) return null;

  return (
    <group
      ref={groupRef}
      position={center}
      scale={scale}
      onClick={(e) => {
        if (!interactive || !onClick || !groupRef.current) return;
        e.stopPropagation();
        flutterBoost.current = 1.8;
        const worldPos = new THREE.Vector3();
        groupRef.current.getWorldPosition(worldPos);
        onClick(worldPos);
      }}
      onPointerOver={(e) => {
        if (!interactive) return;
        e.stopPropagation();
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={(e) => {
        if (!interactive) return;
        e.stopPropagation();
        document.body.style.cursor = 'auto';
      }}
    >
      {interactive && (
        <mesh>
          <sphereGeometry args={[0.56, 8, 8]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>
      )}

      {/* Anatomically proportioned head, thorax, slender abdomen & delicately curved antennae */}
      <mesh position={[0, 0.095, 0.005]} material={bodyMat}>
        <sphereGeometry args={[0.018, 8, 8]} />
      </mesh>
      <mesh position={[0, 0.03, 0]} scale={[1.15, 1.4, 1]} material={bodyMat}>
        <sphereGeometry args={[0.02, 8, 8]} />
      </mesh>
      <mesh position={[0, -0.075, -0.006]} material={bodyMat}>
        <capsuleGeometry args={[0.011, 0.13, 4, 8]} />
      </mesh>
      <mesh position={[0.022, 0.145, 0.025]} rotation={[0.32, 0, -0.4]} material={bodyMat}>
        <cylinderGeometry args={[0.0018, 0.0028, 0.095, 5]} />
      </mesh>
      <mesh position={[-0.022, 0.145, 0.025]} rotation={[0.32, 0, 0.4]} material={bodyMat}>
        <cylinderGeometry args={[0.0018, 0.0028, 0.095, 5]} />
      </mesh>

      {/* Independent right forewing & scalloped hindwing */}
      <mesh ref={rightForeRef} geometry={foreGeo} material={wingMat} position={[0.008, 0.025, 0]} />
      <mesh ref={rightHindRef} geometry={hindGeo} material={wingMat} position={[0.006, 0.015, -0.004]} />

      {/* Independent mirrored left forewing & scalloped hindwing */}
      <group scale={[-1, 1, 1]}>
        <mesh ref={leftForeRef} geometry={foreGeo} material={wingMat} position={[0.008, 0.025, 0]} />
        <mesh ref={leftHindRef} geometry={hindGeo} material={wingMat} position={[0.006, 0.015, -0.004]} />
      </group>
    </group>
  );
};
