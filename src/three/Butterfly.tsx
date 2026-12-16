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

function createWingTexture(primary: string, accent: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, 256, 256);

    const grad = ctx.createRadialGradient(36, 130, 10, 128, 128, 180);
    grad.addColorStop(0, '#FFFDF9');
    grad.addColorStop(0.4, primary);
    grad.addColorStop(0.78, accent);
    grad.addColorStop(1, '#584840');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);

    // Delicate botanical wing venation
    ctx.strokeStyle = 'rgba(72, 56, 48, 0.42)';
    ctx.lineWidth = 2.8;
    for (let i = 0; i < 7; i++) {
      ctx.beginPath();
      ctx.moveTo(8, 132);
      const endY = 22 + i * 36;
      ctx.quadraticCurveTo(118, (132 + endY) * 0.5 - 12, 248, endY);
      ctx.stroke();
    }

    // Soft pearl-ivory edge spots
    ctx.fillStyle = 'rgba(255, 251, 245, 0.86)';
    for (let i = 0; i < 6; i++) {
      ctx.beginPath();
      ctx.arc(218 - Math.abs(i - 2.5) * 6, 42 + i * 35, 7, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export const Butterfly: React.FC<ButterflyProps> = ({
  center = [0, 1.0, 0],
  orbitRadius = [1.4, 0.42, 1.1],
  speed = 0.55,
  phase = 0,
  scale = 1,
  primaryColor = '#F3C7D5',
  accentColor = '#D9C49A',
  settled = false,
  settledPosition,
  interactive = false,
  onClick,
  reducedMotion = false,
  visible = true,
}) => {
  const groupRef = useRef<THREE.Group>(null);
  const leftWingRef = useRef<THREE.Group>(null);
  const rightWingRef = useRef<THREE.Group>(null);
  const prevPos = useRef(new THREE.Vector3(...center));
  const curPos = useRef(new THREE.Vector3(...center));
  const flutterBoost = useRef(0);

  const { foreGeo, hindGeo, wingMat, bodyMat, wingTex } = useMemo(() => {
    const fg = createButterflyWingGeometry(true);
    const hg = createButterflyWingGeometry(false);
    const tex = createWingTexture(primaryColor, accentColor);
    const wMat = new THREE.MeshStandardMaterial({
      map: tex,
      roughness: 0.36,
      metalness: 0.08,
      emissive: new THREE.Color(primaryColor),
      emissiveIntensity: 0.24,
      transparent: true,
      opacity: 0.96,
      side: THREE.DoubleSide,
    });
    const bMat = new THREE.MeshStandardMaterial({
      color: '#463A35',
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
      groupRef.current.rotation.y = THREE.MathUtils.lerp(groupRef.current.rotation.y, 0.35 + phase * 0.3, dt * 2);
      groupRef.current.rotation.x = THREE.MathUtils.lerp(groupRef.current.rotation.x, -0.35, dt * 2);
      groupRef.current.rotation.z = THREE.MathUtils.lerp(groupRef.current.rotation.z, 0.08, dt * 2);
    } else if (!reducedMotion) {
      const a = t * speed + phase;
      const targetX = center[0] + Math.sin(a) * orbitRadius[0] + Math.cos(a * 0.5) * 0.22;
      const targetY =
        center[1] +
        Math.sin(a * 1.7 + 0.5) * orbitRadius[1] +
        Math.sin(t * 4.5 + phase) * 0.045;
      const targetZ = center[2] + Math.cos(a * 0.85) * orbitRadius[2];

      prevPos.current.copy(groupRef.current.position);
      curPos.current.set(targetX, targetY, targetZ);
      groupRef.current.position.lerp(curPos.current, 1 - Math.exp(-dt * 4.5));

      const vel = curPos.current.clone().sub(prevPos.current);
      if (vel.lengthSq() > 0.00001) {
        const yaw = Math.atan2(vel.x, vel.z) * 0.55;
        groupRef.current.rotation.y = THREE.MathUtils.lerp(groupRef.current.rotation.y, yaw, dt * 4);
        groupRef.current.rotation.z = THREE.MathUtils.clamp(-vel.x * 1.3, -0.32, 0.32);
        // Pitch slightly upward so the painted wings catch camera & sunlight beautifully
        groupRef.current.rotation.x = -0.32 + THREE.MathUtils.clamp(-vel.y * 1.1, -0.25, 0.25);
      }
    } else {
      groupRef.current.position.set(center[0], center[1], center[2]);
      groupRef.current.rotation.set(-0.32, 0.2, 0);
    }

    const flapFreq = settled ? 1.5 : 9.8 + flutterBoost.current * 8;
    const flapAmp = settled ? 0.36 : 0.85;
    const baseAngle = settled ? 0.55 : 0.32;
    const flap = reducedMotion
      ? 0.42
      : baseAngle + Math.sin(t * flapFreq + phase * 3) * flapAmp;

    if (leftWingRef.current && rightWingRef.current) {
      rightWingRef.current.rotation.y = -flap;
      leftWingRef.current.rotation.y = flap;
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

      {/* Slender vertical-tilted thorax & antennae */}
      <mesh material={bodyMat}>
        <capsuleGeometry args={[0.015, 0.16, 4, 8]} />
      </mesh>
      <mesh position={[0.018, 0.12, 0.02]} rotation={[0.25, 0, -0.35]} material={bodyMat}>
        <cylinderGeometry args={[0.002, 0.003, 0.085, 4]} />
      </mesh>
      <mesh position={[-0.018, 0.12, 0.02]} rotation={[0.25, 0, 0.35]} material={bodyMat}>
        <cylinderGeometry args={[0.002, 0.003, 0.085, 4]} />
      </mesh>

      {/* Upright sculpted right & left wings facing the camera organically */}
      <group ref={rightWingRef}>
        <mesh geometry={foreGeo} material={wingMat} />
        <mesh geometry={hindGeo} material={wingMat} position={[0, 0, -0.003]} />
      </group>

      <group ref={leftWingRef} scale={[-1, 1, 1]}>
        <mesh geometry={foreGeo} material={wingMat} />
        <mesh geometry={hindGeo} material={wingMat} position={[0, 0, -0.003]} />
      </group>
    </group>
  );
};
