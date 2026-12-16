import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { Flower } from '../three/Flower';
import { Butterfly } from '../three/Butterfly';
import { createLeafGeometry, createSeamlessGroundMaterial } from '../three/PetalGeometry';

interface IntroSceneProps {
  active: boolean;
  budOpening: boolean;
  onBudClick: () => void;
  reducedMotion: boolean;
}

function createGardenSignTexture(label: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 192;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#FBF5E8';
    ctx.fillRect(0, 0, 512, 192);
    ctx.strokeStyle = '#CFAE79';
    ctx.lineWidth = 4;
    ctx.strokeRect(14, 14, 484, 164);
    ctx.lineWidth = 1.2;
    ctx.strokeRect(24, 24, 464, 144);
    ctx.fillStyle = '#34483C';
    ctx.font = '400 44px Georgia, "Times New Roman", serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, 256, 98);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export const IntroScene: React.FC<IntroSceneProps> = ({
  active,
  budOpening,
  onBudClick,
  reducedMotion,
}) => {
  const groupRef = useRef<THREE.Group>(null);
  const visibilityScale = useRef(active ? 1 : 0);

  const { groundMat, fgLeafGeo, fgLeafMat, signTex } = useMemo(() => {
    const gMat = createSeamlessGroundMaterial('#EAE2D4', '#FAF2E6');
    const lGeo = createLeafGeometry({
      length: 0.95,
      width: 0.24,
      arch: 0.3,
      fold: 0.032,
      baseColor: '#3C5343',
      tipColor: '#9BB095',
    });
    const lMat = new THREE.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.62,
      transparent: true,
      opacity: 0.88,
      side: THREE.DoubleSide,
    });
    const sTex = createGardenSignTexture('ATENA');
    return { groundMat: gMat, fgLeafGeo: lGeo, fgLeafMat: lMat, signTex: sTex };
  }, []);

  useEffect(() => {
    return () => {
      groundMat.dispose();
      fgLeafGeo.dispose();
      fgLeafMat.dispose();
      signTex.dispose();
    };
  }, [groundMat, fgLeafGeo, fgLeafMat, signTex]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const target = active ? 1 : 0;
    visibilityScale.current = THREE.MathUtils.lerp(
      visibilityScale.current,
      target,
      1 - Math.exp(-dt * 6.8)
    );
    if (groupRef.current) {
      const show = visibilityScale.current > 0.03;
      groupRef.current.visible = show;
      if (show) groupRef.current.scale.setScalar(visibilityScale.current);
    }
  });

  return (
    <group ref={groupRef} position={[0, -0.88, 0]}>
      {/* Seamless sunlit morning mist floor */}
      <mesh position={[0, -0.05, 0]} rotation={[-Math.PI / 2, 0, 0]} material={groundMat}>
        <circleGeometry args={[6.2, 42]} />
      </mesh>

      {/* HERO CENTERPIECE: Sculpted English Garden Rose bud (smooth teardrop when closed, lush swirl when opened) */}
      <Flower
        species="rose"
        position={[0, -0.04, 0.05]}
        headTilt={[0.26, 0, 0]}
        scale={1.34}
        stemHeight={0.94}
        stemBend={[0.04, 0.02]}
        bloomProgress={budOpening ? 0.98 : 0.12}
        color="#F3C1D1"
        accentColor="#C9738F"
        windStrength={0.55}
        windPhase={0.3}
        interactive
        onClick={() => onBudClick()}
        reducedMotion={reducedMotion}
      />

      {/* Harmonious companion cluster framing the hero rosebud */}
      <Flower
        species="tulip"
        position={[-0.64, -0.06, -0.18]}
        rotation={[0.05, 0.35, 0.14]}
        headTilt={[0.22, 0, 0]}
        scale={0.92}
        stemHeight={0.86}
        stemBend={[-0.1, 0.04]}
        color="#FFFBF5"
        accentColor="#E8B2C2"
        bloomProgress={budOpening ? 0.95 : 0.35}
        windStrength={0.75}
        windPhase={1.2}
        reducedMotion={reducedMotion}
      />
      <Flower
        species="lavender"
        position={[0.68, -0.06, -0.24]}
        rotation={[-0.04, -0.28, -0.14]}
        scale={0.9}
        stemHeight={1.04}
        stemBend={[0.11, -0.03]}
        bloomProgress={budOpening ? 1 : 0.78}
        windStrength={0.85}
        windPhase={2.2}
        reducedMotion={reducedMotion}
      />
      <Flower
        species="gypsophila"
        position={[-0.36, -0.06, -0.32]}
        rotation={[0, 0.4, 0.12]}
        scale={0.95}
        stemHeight={0.98}
        stemBend={[-0.08, -0.04]}
        windStrength={0.9}
        windPhase={2.8}
        reducedMotion={reducedMotion}
      />
      <Flower
        species="eucalyptus"
        position={[0.42, -0.06, -0.44]}
        rotation={[-0.08, -0.5, -0.18]}
        scale={0.96}
        stemHeight={1.12}
        stemBend={[0.12, -0.06]}
        windStrength={0.75}
        windPhase={0.9}
        reducedMotion={reducedMotion}
      />

      {/* Misty background botanical depth layer */}
      <Flower
        species="eucalyptus"
        position={[-1.45, -0.12, -1.4]}
        rotation={[0.05, 0.6, 0.2]}
        scale={1.08}
        stemHeight={1.38}
        stemBend={[-0.14, 0.05]}
        windStrength={0.65}
        windPhase={3.5}
        reducedMotion={reducedMotion}
      />
      <Flower
        species="lavender"
        position={[1.48, -0.12, -1.35]}
        rotation={[-0.04, -0.4, -0.15]}
        scale={1.05}
        stemHeight={1.4}
        stemBend={[0.12, -0.04]}
        windStrength={0.7}
        windPhase={4.1}
        reducedMotion={reducedMotion}
      />
      <Flower
        species="peony"
        position={[-1.15, -0.12, -1.1]}
        headTilt={[0.25, 0.25, 0]}
        scale={0.86}
        stemHeight={1.02}
        color="#F5D3DE"
        accentColor="#D488A1"
        bloomProgress={0.72}
        windStrength={0.6}
        windPhase={1.9}
        reducedMotion={reducedMotion}
      />

      {/* Foreground cinematic depth framing leaves (lower corners, creating lush lens parallax) */}
      <mesh
        geometry={fgLeafGeo}
        material={fgLeafMat}
        position={[-1.65, -0.25, 1.55]}
        rotation={[0.45, 0.72, -0.42]}
      />
      <mesh
        geometry={fgLeafGeo}
        material={fgLeafMat}
        position={[1.68, -0.28, 1.5]}
        rotation={[0.48, -0.82, 0.45]}
        scale={0.92}
      />

      {/* Subtle engraved miniature brass-and-ivory garden stake sign: "ATENA" */}
      <group position={[-0.96, 0.0, 0.42]} rotation={[0.06, 0.32, 0.04]}>
        <mesh position={[0, 0.16, 0]}>
          <cylinderGeometry args={[0.009, 0.011, 0.38, 6]} />
          <meshStandardMaterial color="#BFA272" roughness={0.42} metalness={0.45} />
        </mesh>
        <mesh position={[0, 0.34, 0.008]} castShadow>
          <boxGeometry args={[0.38, 0.145, 0.012]} />
          <meshStandardMaterial map={signTex} roughness={0.68} metalness={0.08} />
        </mesh>
      </group>

      {/* Graceful butterfly gliding gently in the morning sunbeam */}
      <Butterfly
        center={[0.98, 1.32, -0.45]}
        orbitRadius={[0.85, 0.24, 0.52]}
        speed={0.42}
        phase={1.1}
        scale={0.82}
        primaryColor="#F3C1D1"
        accentColor="#D9C49A"
        reducedMotion={reducedMotion}
        visible={active}
      />
    </group>
  );
};
