import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { Flower } from '../three/Flower';
import { Butterfly } from '../three/Butterfly';
import {
  createLeafGeometry,
  createTerrainGeometry,
  getMeadowGroundTexture,
} from '../three/PetalGeometry';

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

  const { terrainGeo, terrainMat, fgLeafGeo, fgLeafMat, signTex } = useMemo(() => {
    const tGeo = createTerrainGeometry(7.2, 0.24);
    const tTex = getMeadowGroundTexture(false);
    const tMat = new THREE.MeshStandardMaterial({
      map: tTex,
      color: '#C7D3BE',
      roughness: 0.94,
      metalness: 0,
    });
    const lGeo = createLeafGeometry({
      length: 0.92,
      width: 0.22,
      arch: 0.3,
      fold: 0.03,
      twist: 0.2,
      baseColor: '#354D3C',
      tipColor: '#8CA38A',
    });
    const lMat = new THREE.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.65,
      side: THREE.DoubleSide,
    });
    const sTex = createGardenSignTexture('ATENA');
    return { terrainGeo: tGeo, terrainMat: tMat, fgLeafGeo: lGeo, fgLeafMat: lMat, signTex: sTex };
  }, []);

  useEffect(() => {
    return () => {
      terrainGeo.dispose();
      terrainMat.dispose();
      fgLeafGeo.dispose();
      fgLeafMat.dispose();
      signTex.dispose();
    };
  }, [terrainGeo, terrainMat, fgLeafGeo, fgLeafMat, signTex]);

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
    <group ref={groupRef} position={[0, -0.82, 0]}>
      {/* Real sculpted mossy garden terrain receiving directional shadows (stems deeply rooted!) */}
      <mesh
        geometry={terrainGeo}
        material={terrainMat}
        position={[0, -0.1, -0.4]}
        rotation={[-Math.PI / 2, 0, 0]}
        receiveShadow
      />

      {/* Natural mossy flat garden stones grounding the hero rosebud */}
      <mesh position={[-0.42, 0.1, 0.34]} scale={[1.3, 0.32, 0.9]} receiveShadow castShadow>
        <dodecahedronGeometry args={[0.16, 1]} />
        <meshStandardMaterial color="#D8D2C5" roughness={0.92} />
      </mesh>
      <mesh position={[0.48, 0.08, 0.28]} scale={[1.1, 0.28, 0.8]} receiveShadow>
        <dodecahedronGeometry args={[0.13, 1]} />
        <meshStandardMaterial color="#CFC9BC" roughness={0.92} />
      </mesh>

      {/* HERO CENTERPIECE: Sculpted dew-kissed English Garden Rose bud */}
      <Flower
        species="rose"
        position={[0, 0.04, 0.06]}
        headTilt={[0.26, 0, 0]}
        scale={1.26}
        stemHeight={0.92}
        stemBend={[0.05, 0.03]}
        bloomProgress={budOpening ? 0.96 : 0.16}
        color="#EBA9BE"
        accentColor="#B95C7C"
        showDewdrops
        windStrength={0.5}
        windPhase={0.3}
        interactive
        onClick={() => onBudClick()}
        reducedMotion={reducedMotion}
      />

      {/* Companion blooms rooted cleanly in the mossy mound */}
      <Flower
        species="tulip"
        position={[-0.62, 0.02, -0.18]}
        rotation={[0.05, 0.35, 0.12]}
        headTilt={[0.2, 0, 0]}
        scale={0.88}
        stemHeight={0.86}
        stemBend={[-0.1, 0.04]}
        color="#FBF3E8"
        accentColor="#DF96AE"
        bloomProgress={budOpening ? 0.94 : 0.32}
        windStrength={0.72}
        windPhase={1.2}
        reducedMotion={reducedMotion}
      />
      <Flower
        species="lavender"
        position={[0.66, 0.02, -0.22]}
        rotation={[-0.04, -0.28, -0.12]}
        scale={0.88}
        stemHeight={1.02}
        stemBend={[0.11, -0.03]}
        bloomProgress={budOpening ? 1 : 0.78}
        windStrength={0.82}
        windPhase={2.2}
        reducedMotion={reducedMotion}
      />
      <Flower
        species="gypsophila"
        position={[-0.36, 0.02, -0.3]}
        rotation={[0, 0.4, 0.1]}
        scale={0.9}
        stemHeight={0.96}
        stemBend={[-0.08, -0.04]}
        windStrength={0.85}
        windPhase={2.8}
        reducedMotion={reducedMotion}
      />
      <Flower
        species="eucalyptus"
        position={[0.42, 0.0, -0.42]}
        rotation={[-0.08, -0.5, -0.16]}
        scale={0.92}
        stemHeight={1.1}
        stemBend={[0.12, -0.06]}
        windStrength={0.72}
        windPhase={0.9}
        reducedMotion={reducedMotion}
      />

      {/* Misty background botanical depth */}
      <Flower
        species="eucalyptus"
        position={[-1.45, -0.05, -1.45]}
        rotation={[0.05, 0.6, 0.18]}
        scale={1.06}
        stemHeight={1.36}
        stemBend={[-0.14, 0.05]}
        windStrength={0.62}
        windPhase={3.5}
        reducedMotion={reducedMotion}
      />
      <Flower
        species="lavender"
        position={[1.46, -0.05, -1.4]}
        rotation={[-0.04, -0.4, -0.14]}
        scale={1.04}
        stemHeight={1.38}
        stemBend={[0.12, -0.04]}
        windStrength={0.68}
        windPhase={4.1}
        reducedMotion={reducedMotion}
      />
      <Flower
        species="peony"
        position={[-1.12, -0.04, -1.12]}
        headTilt={[0.26, 0.25, 0]}
        scale={0.84}
        stemHeight={1.02}
        color="#EEB6C8"
        accentColor="#C46B8A"
        bloomProgress={0.76}
        windStrength={0.58}
        windPhase={1.9}
        reducedMotion={reducedMotion}
      />

      {/* Foreground depth framing leaves */}
      <mesh
        geometry={fgLeafGeo}
        material={fgLeafMat}
        position={[-1.65, -0.12, 1.55]}
        rotation={[0.45, 0.72, -0.42]}
      />
      <mesh
        geometry={fgLeafGeo}
        material={fgLeafMat}
        position={[1.68, -0.14, 1.5]}
        rotation={[0.48, -0.82, 0.45]}
        scale={0.92}
      />

      {/* Handcrafted brass & ivory garden marker rooted in moss: "ATENA" */}
      <group position={[-0.96, 0.06, 0.42]} rotation={[0.06, 0.34, 0.04]}>
        <mesh position={[0, 0.16, 0]} castShadow>
          <cylinderGeometry args={[0.009, 0.011, 0.38, 6]} />
          <meshStandardMaterial color="#BFA272" roughness={0.42} metalness={0.45} />
        </mesh>
        <mesh position={[0, 0.34, 0.008]} castShadow>
          <boxGeometry args={[0.38, 0.145, 0.012]} />
          <meshStandardMaterial map={signTex} roughness={0.68} metalness={0.06} />
        </mesh>
      </group>

      {/* Restrained delicate butterfly */}
      <Butterfly
        center={[0.96, 1.24, -0.42]}
        orbitRadius={[0.8, 0.22, 0.48]}
        speed={0.4}
        phase={1.1}
        scale={0.56}
        primaryColor="#EFC0D0"
        accentColor="#D4BC8B"
        reducedMotion={reducedMotion}
        visible={active}
      />
    </group>
  );
};
