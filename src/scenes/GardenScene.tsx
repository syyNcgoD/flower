import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { Flower } from '../three/Flower';
import { Butterfly } from '../three/Butterfly';
import { Foliage } from '../three/Foliage';
import { createLeafGeometry, createSeamlessGroundMaterial } from '../three/PetalGeometry';
import { FlowerSpecies } from '../config/experience';

interface GardenSceneProps {
  active: boolean;
  grassCount: number;
  onLadybugFound: () => void;
  onHiddenFlowerFound: (worldPos: THREE.Vector3) => void;
  onAmbientFlowerTap?: (worldPos: THREE.Vector3, color: string) => void;
  ladybugFound: boolean;
  hiddenFlowerFound: boolean;
  reducedMotion: boolean;
}

interface GardenFlowerItem {
  species: FlowerSpecies;
  position: [number, number, number];
  scale: number;
  stemHeight: number;
  stemBend: [number, number];
  color?: string;
  accentColor?: string;
  rotationY: number;
  windPhase: number;
  windStrength?: number;
  tiltX?: number;
}

const GARDEN_FLOWERS: GardenFlowerItem[] = [
  // Foreground rich botanical variety
  { species: 'tulip', position: [-2.48, -0.94, 0.72], scale: 1.08, stemHeight: 1.24, stemBend: [-0.09, 0.05], color: '#FFFBF5', accentColor: '#E5A6B8', rotationY: 0.4, windPhase: 0.2, windStrength: 0.9, tiltX: 0.28 },
  { species: 'rose', position: [-1.85, -0.95, 1.08], scale: 1.08, stemHeight: 1.06, stemBend: [0.06, -0.03], color: '#F2BFD0', accentColor: '#C8728E', rotationY: 1.1, windPhase: 0.9, windStrength: 0.75, tiltX: 0.36 },
  { species: 'peony', position: [-1.18, -0.92, 0.2], scale: 1.22, stemHeight: 1.26, stemBend: [0.07, 0.04], color: '#F4C3D2', accentColor: '#D17F9B', rotationY: 0.7, windPhase: 1.4, windStrength: 0.85, tiltX: 0.36 },
  { species: 'daisy', position: [-0.58, -0.96, 1.24], scale: 0.96, stemHeight: 0.94, stemBend: [-0.04, 0.06], rotationY: 0.2, windPhase: 2.1, windStrength: 1.1, tiltX: 0.42 },
  { species: 'gypsophila', position: [-0.22, -0.95, 0.55], scale: 0.96, stemHeight: 1.12, stemBend: [0.04, 0.03], rotationY: 0.9, windPhase: 2.5, windStrength: 1.25 },
  { species: 'lavender', position: [-0.14, -0.94, -0.62], scale: 1.15, stemHeight: 1.48, stemBend: [0.08, -0.05], rotationY: 1.8, windPhase: 2.8, windStrength: 1.2 },
  { species: 'lavender', position: [0.24, -0.96, -0.92], scale: 1.08, stemHeight: 1.38, stemBend: [-0.07, 0.03], rotationY: 0.5, windPhase: 3.1, windStrength: 1.15 },
  { species: 'tulip', position: [0.76, -0.94, 0.52], scale: 1.12, stemHeight: 1.26, stemBend: [-0.06, 0.04], color: '#FFFDF9', accentColor: '#EFC9D5', rotationY: -0.6, windPhase: 3.6, windStrength: 0.85, tiltX: 0.3 },
  { species: 'rose', position: [1.48, -0.92, 0.14], scale: 1.2, stemHeight: 1.24, stemBend: [0.09, -0.03], color: '#F6CEDB', accentColor: '#CF7D98', rotationY: 1.9, windPhase: 4.1, windStrength: 0.8, tiltX: 0.36 },
  { species: 'daisy', position: [2.15, -0.96, 0.98], scale: 0.96, stemHeight: 1.0, stemBend: [0.05, 0.05], rotationY: 0.9, windPhase: 4.5, windStrength: 1.05, tiltX: 0.42 },
  { species: 'tulip', position: [2.52, -0.94, 0.32], scale: 1.04, stemHeight: 1.2, stemBend: [-0.08, -0.04], color: '#F2C1D0', accentColor: '#D1829B', rotationY: 2.4, windPhase: 5.0, windStrength: 0.9, tiltX: 0.3 },

  // Midground & atmospheric background depth
  { species: 'eucalyptus', position: [-2.85, -0.96, -0.75], scale: 1.18, stemHeight: 1.56, stemBend: [-0.14, 0.06], rotationY: 0.3, windPhase: 0.6, windStrength: 0.95 },
  { species: 'lavender', position: [-1.82, -0.96, -1.35], scale: 1.18, stemHeight: 1.5, stemBend: [0.09, -0.04], rotationY: 1.2, windPhase: 1.9, windStrength: 1.2 },
  { species: 'peony', position: [-0.72, -0.94, -1.52], scale: 1.15, stemHeight: 1.32, stemBend: [-0.06, 0.05], color: '#F3C4D3', accentColor: '#D4859E', rotationY: 2.1, windPhase: 2.5, windStrength: 0.8, tiltX: 0.32 },
  { species: 'daisy', position: [0.45, -0.96, -1.62], scale: 1.02, stemHeight: 1.15, stemBend: [0.06, -0.04], rotationY: 0.4, windPhase: 3.4, windStrength: 1.1, tiltX: 0.36 },
  { species: 'tulip', position: [1.35, -0.96, -1.36], scale: 1.08, stemHeight: 1.38, stemBend: [-0.07, 0.03], color: '#FFFBF5', accentColor: '#EBD1D9', rotationY: 1.7, windPhase: 4.2, windStrength: 0.85, tiltX: 0.28 },
  { species: 'eucalyptus', position: [2.75, -0.96, -0.88], scale: 1.2, stemHeight: 1.58, stemBend: [0.15, 0.05], rotationY: -0.9, windPhase: 4.9, windStrength: 0.95 },
  { species: 'daisy', position: [-1.15, -0.96, 1.52], scale: 0.86, stemHeight: 0.84, stemBend: [-0.05, 0.04], rotationY: 0.8, windPhase: 5.5, windStrength: 1.1, tiltX: 0.45 },
  { species: 'gypsophila', position: [1.18, -0.95, 1.24], scale: 0.94, stemHeight: 1.12, stemBend: [0.07, 0.04], rotationY: 2.6, windPhase: 1.1, windStrength: 1.3 },
];

const LadybugEasterEgg: React.FC<{
  found: boolean;
  onTap: () => void;
  reducedMotion: boolean;
}> = ({ found, onTap, reducedMotion }) => {
  const bugRef = useRef<THREE.Group>(null);
  const walkProgress = useRef(0);

  const perchLeafGeo = useMemo(
    () =>
      createLeafGeometry({
        length: 0.56,
        width: 0.29,
        arch: 0.14,
        fold: 0.022,
        rounded: true,
        baseColor: '#547056',
        tipColor: '#9AB094',
      }),
    []
  );

  useEffect(() => () => perchLeafGeo.dispose(), [perchLeafGeo]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    if (found) walkProgress.current = Math.min(1, walkProgress.current + dt * 0.55);
    else walkProgress.current = Math.max(0, walkProgress.current - dt * 1.5);

    if (bugRef.current) {
      const p = walkProgress.current;
      const wiggle =
        !reducedMotion && p > 0 && p < 0.98 ? Math.sin(state.clock.elapsedTime * 22) * 0.06 : 0;
      bugRef.current.position.set(
        0.02 + p * 0.24,
        0.24 + p * 0.26,
        0.06 + Math.sin(p * Math.PI) * 0.06
      );
      bugRef.current.rotation.y = 0.55 + wiggle;
      bugRef.current.scale.setScalar(1 - p * 0.35);
    }
  });

  return (
    <group position={[1.42, -0.78, 1.48]} rotation={[0.42, -0.45, 0.14]}>
      <mesh geometry={perchLeafGeo} receiveShadow castShadow>
        <meshStandardMaterial vertexColors roughness={0.62} side={THREE.DoubleSide} />
      </mesh>

      <group
        ref={bugRef}
        position={[0.02, 0.24, 0.06]}
        rotation={[0.45, 0.55, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onTap();
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          document.body.style.cursor = 'auto';
        }}
      >
        <mesh>
          <sphereGeometry args={[0.25, 8, 8]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>

        <mesh scale={[1, 0.68, 1.2]} castShadow>
          <sphereGeometry args={[0.06, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.58]} />
          <meshStandardMaterial color="#C84B47" roughness={0.28} metalness={0.08} />
        </mesh>
        <mesh position={[0, 0.015, 0.068]}>
          <sphereGeometry args={[0.026, 10, 8]} />
          <meshStandardMaterial color="#252322" roughness={0.4} />
        </mesh>
        {[
          [0.025, 0.03, 0.014],
          [-0.025, 0.03, 0.014],
          [0.028, 0.024, -0.028],
          [-0.028, 0.024, -0.028],
          [0, 0.039, -0.01],
        ].map((pos, i) => (
          <mesh key={i} position={pos as [number, number, number]}>
            <sphereGeometry args={[0.01, 6, 6]} />
            <meshStandardMaterial color="#22201F" roughness={0.5} />
          </mesh>
        ))}
      </group>
    </group>
  );
};

export const GardenScene: React.FC<GardenSceneProps> = ({
  active,
  grassCount,
  onLadybugFound,
  onHiddenFlowerFound,
  onAmbientFlowerTap,
  ladybugFound,
  hiddenFlowerFound,
  reducedMotion,
}) => {
  const groupRef = useRef<THREE.Group>(null);
  const visScale = useRef(active ? 1 : 0);
  const [hiddenHover, setHiddenHover] = useState(false);

  const groundMat = useMemo(
    () => createSeamlessGroundMaterial('#DCE2D3', '#F5ECE0'),
    []
  );

  useEffect(() => () => groundMat.dispose(), [groundMat]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const target = active ? 1 : 0;
    visScale.current = THREE.MathUtils.lerp(visScale.current, target, 1 - Math.exp(-dt * 6.8));
    if (groupRef.current) {
      const show = visScale.current > 0.03;
      groupRef.current.visible = show;
      if (show) groupRef.current.scale.setScalar(visScale.current);
    }
  });

  return (
    <group ref={groupRef}>
      <mesh position={[0, -0.98, -0.25]} rotation={[-Math.PI / 2, 0, 0]} material={groundMat}>
        <circleGeometry args={[8.8, 48]} />
      </mesh>

      <Foliage count={grassCount} radius={4.8} center={[0, -0.96, -0.1]} reducedMotion={reducedMotion} />

      {GARDEN_FLOWERS.map((f, idx) => (
        <Flower
          key={idx}
          species={f.species}
          position={f.position}
          rotation={[0, f.rotationY, 0]}
          headTilt={[f.tiltX ?? 0.24, 0, 0]}
          scale={f.scale}
          stemHeight={f.stemHeight}
          stemBend={f.stemBend}
          color={f.color}
          accentColor={f.accentColor}
          bloomProgress={1}
          windStrength={f.windStrength ?? 0.95}
          windPhase={f.windPhase}
          interactive={f.species !== 'eucalyptus' && f.species !== 'gypsophila'}
          onClick={(wp) => onAmbientFlowerTap?.(wp, f.accentColor ?? '#E8B7C5')}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* Easter Egg A: Ladybug on organic curved leaf */}
      <LadybugEasterEgg
        found={ladybugFound}
        onTap={onLadybugFound}
        reducedMotion={reducedMotion}
      />

      {/* Easter Egg D: Hidden shy golden-champagne rose */}
      <group position={[-2.25, -0.94, -0.32]}>
        <Flower
          species="rose"
          scale={0.94}
          stemHeight={1.06}
          stemBend={[-0.08, 0.06]}
          headTilt={[0.32, 0, 0]}
          color="#F7E4B8"
          accentColor="#CFAF73"
          bloomProgress={hiddenFlowerFound ? 1 : 0.22}
          windStrength={0.85}
          windPhase={2.3}
          interactive
          hovered={hiddenHover}
          onPointerOver={() => setHiddenHover(true)}
          onPointerOut={() => setHiddenHover(false)}
          onClick={(wp) => onHiddenFlowerFound(wp)}
          reducedMotion={reducedMotion}
        />
        {!hiddenFlowerFound && (
          <mesh position={[-0.08, 1.24, 0.06]}>
            <octahedronGeometry args={[0.04, 0]} />
            <meshBasicMaterial color="#F2D79A" transparent opacity={0.82} />
          </mesh>
        )}
      </group>

      {/* Three gracefully colored living butterflies */}
      <Butterfly
        center={[-0.6, 1.0, 0.25]}
        orbitRadius={[1.6, 0.36, 1.1]}
        speed={0.48}
        phase={0.3}
        scale={0.88}
        primaryColor="#F4C7D5"
        accentColor="#D9C49A"
        reducedMotion={reducedMotion}
        visible={active}
      />
      <Butterfly
        center={[1.1, 1.2, -0.35]}
        orbitRadius={[1.35, 0.3, 1.0]}
        speed={0.44}
        phase={2.5}
        scale={0.78}
        primaryColor="#D7CCF2"
        accentColor="#B9A9DF"
        reducedMotion={reducedMotion}
        visible={active}
      />
      <Butterfly
        center={[0.1, 1.55, -0.85]}
        orbitRadius={[1.8, 0.28, 0.85]}
        speed={0.38}
        phase={4.2}
        scale={0.72}
        primaryColor="#FFF5E6"
        accentColor="#E8B7C5"
        reducedMotion={reducedMotion}
        visible={active}
      />
    </group>
  );
};
