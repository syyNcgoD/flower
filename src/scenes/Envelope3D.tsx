import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { Flower } from '../three/Flower';
import { PALETTE } from '../config/experience';

interface Envelope3DProps {
  active: boolean;
  opened: boolean;
  onEnvelopeTap: () => void;
  reducedMotion: boolean;
}

function createWaxSealTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(110, 102, 16, 128, 128, 124);
    grad.addColorStop(0, '#E8D3A6');
    grad.addColorStop(0.62, '#CFAF7A');
    grad.addColorStop(1, '#A78855');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);

    ctx.strokeStyle = 'rgba(255, 246, 224, 0.55)';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(128, 128, 92, 0, Math.PI * 2);
    ctx.stroke();

    ctx.save();
    ctx.translate(128, 128);
    ctx.fillStyle = 'rgba(255, 247, 232, 0.65)';
    for (let i = 0; i < 5; i++) {
      ctx.rotate((Math.PI * 2) / 5);
      ctx.beginPath();
      ctx.ellipse(0, -34, 15, 26, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.beginPath();
    ctx.arc(0, 0, 12, 0, Math.PI * 2);
    ctx.fillStyle = '#B4935E';
    ctx.fill();
    ctx.restore();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export const Envelope3D: React.FC<Envelope3DProps> = ({
  active,
  opened,
  onEnvelopeTap,
  reducedMotion,
}) => {
  const rootRef = useRef<THREE.Group>(null);
  const envRef = useRef<THREE.Group>(null);
  const flapRef = useRef<THREE.Group>(null);
  const letterCardRef = useRef<THREE.Mesh>(null);
  const sealRef = useRef<THREE.Group>(null);
  const visScale = useRef(active ? 1 : 0);
  const openProgress = useRef(0);

  const { flapGeo, waxTex } = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(-0.92, 0);
    shape.lineTo(0.92, 0);
    shape.lineTo(0.08, -0.56);
    shape.quadraticCurveTo(0, -0.61, -0.08, -0.56);
    shape.closePath();

    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.012,
      bevelEnabled: true,
      bevelThickness: 0.004,
      bevelSize: 0.004,
      bevelSegments: 2,
    });
    const tex = createWaxSealTexture();
    return { flapGeo: geo, waxTex: tex };
  }, []);

  useEffect(() => {
    return () => {
      flapGeo.dispose();
      waxTex.dispose();
    };
  }, [flapGeo, waxTex]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;

    const targetScale = active ? 1 : 0;
    visScale.current = THREE.MathUtils.lerp(visScale.current, targetScale, 1 - Math.exp(-dt * 7.5));
    if (rootRef.current) {
      const show = visScale.current > 0.04;
      rootRef.current.visible = show;
      if (show) rootRef.current.scale.setScalar(visScale.current);
    }

    openProgress.current = THREE.MathUtils.lerp(
      openProgress.current,
      opened ? 1 : 0,
      1 - Math.exp(-dt * 4.2)
    );
    const p = openProgress.current;

    if (envRef.current) {
      const floatY = reducedMotion ? 0 : Math.sin(t * 1.35) * 0.06;
      const swayZ = reducedMotion ? 0 : Math.sin(t * 0.9) * 0.03;
      envRef.current.position.y = 0.78 + floatY;
      envRef.current.rotation.z = swayZ;
      envRef.current.rotation.y = (reducedMotion ? 0 : Math.sin(t * 0.65) * 0.09) * (1 - p * 0.6);
      envRef.current.rotation.x = -0.1 + p * 0.14;
    }

    if (flapRef.current) {
      flapRef.current.rotation.x = -p * 2.35;
    }

    if (sealRef.current) {
      sealRef.current.scale.setScalar(Math.max(0.001, 1 - p * 1.4));
      sealRef.current.position.z = 0.045 + p * 0.12;
    }

    if (letterCardRef.current) {
      const slideP = THREE.MathUtils.clamp((p - 0.28) / 0.72, 0, 1);
      letterCardRef.current.position.y = 0.02 + slideP * 0.66;
      letterCardRef.current.position.z = 0.008 + slideP * 0.05;
    }
  });

  return (
    <group ref={rootRef}>
      <group position={[0, -0.92, 0]}>
        <Flower species="peony" position={[-1.45, -0.1, -0.25]} headTilt={[0.34, 0, 0]} scale={1.15} stemHeight={0.95} bloomProgress={1} color="#F3C7D5" accentColor="#D891A8" windPhase={0.4} reducedMotion={reducedMotion} />
        <Flower species="tulip" position={[-0.75, -0.12, 0.25]} headTilt={[0.28, 0, 0]} scale={1.0} stemHeight={0.85} bloomProgress={1} color="#FFFBF4" accentColor="#EBD0D9" windPhase={1.2} reducedMotion={reducedMotion} />
        <Flower species="daisy" position={[0.02, -0.14, 0.4]} headTilt={[0.42, 0, 0]} scale={0.92} stemHeight={0.78} bloomProgress={1} windPhase={2.1} reducedMotion={reducedMotion} />
        <Flower species="peony" position={[0.88, -0.1, 0.18]} headTilt={[0.34, 0, 0]} scale={1.1} stemHeight={0.92} bloomProgress={1} color="#F8DAE4" accentColor="#DF9DB2" windPhase={2.9} reducedMotion={reducedMotion} />
        <Flower species="lavender" position={[1.55, -0.12, -0.2]} scale={1.05} stemHeight={1.12} bloomProgress={1} windPhase={3.6} reducedMotion={reducedMotion} />
        <Flower species="eucalyptus" position={[-1.85, -0.15, -0.6]} scale={1.0} stemHeight={1.15} windPhase={1.8} reducedMotion={reducedMotion} />
        <Flower species="eucalyptus" position={[1.85, -0.15, -0.6]} scale={1.0} stemHeight={1.15} windPhase={4.1} reducedMotion={reducedMotion} />
      </group>

      <group
        ref={envRef}
        position={[0, 0.78, 0.2]}
        onClick={(e) => {
          e.stopPropagation();
          onEnvelopeTap();
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          document.body.style.cursor = 'auto';
        }}
      >
        <mesh castShadow receiveShadow>
          <boxGeometry args={[1.86, 1.18, 0.045]} />
          <meshStandardMaterial color={PALETTE.paperCream} emissive="#FFF5E6" emissiveIntensity={0.12} roughness={0.82} />
        </mesh>

        <mesh position={[0, 0, 0.015]}>
          <boxGeometry args={[1.76, 1.08, 0.02]} />
          <meshStandardMaterial color="#EFE3CE" roughness={0.88} />
        </mesh>

        <mesh ref={letterCardRef} position={[0, 0.02, 0.008]} castShadow>
          <boxGeometry args={[1.66, 0.98, 0.014]} />
          <meshStandardMaterial color="#FFFDF8" emissive="#FFF8EC" emissiveIntensity={0.12} roughness={0.78} />
        </mesh>

        <mesh position={[0, -0.16, 0.028]} receiveShadow>
          <boxGeometry args={[1.84, 0.84, 0.014]} />
          <meshStandardMaterial color="#FCF6EA" emissive="#FFF5E6" emissiveIntensity={0.12} roughness={0.8} />
        </mesh>

        <group ref={flapRef} position={[0, 0.59, 0.028]}>
          <mesh geometry={flapGeo} castShadow receiveShadow>
            <meshStandardMaterial color="#FFFBF2" emissive="#FFF5E6" emissiveIntensity={0.14} roughness={0.78} />
          </mesh>
        </group>

        <group ref={sealRef} position={[0, 0.03, 0.048]}>
          <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
            <cylinderGeometry args={[0.165, 0.18, 0.036, 24]} />
            <meshStandardMaterial map={waxTex} roughness={0.36} metalness={0.24} />
          </mesh>
        </group>
      </group>
    </group>
  );
};
