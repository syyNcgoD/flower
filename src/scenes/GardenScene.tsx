import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { Flower } from '../three/Flower';
import { Butterfly } from '../three/Butterfly';
import { Foliage } from '../three/Foliage';
import {
  createLeafGeometry,
  createTerrainGeometry,
  getMeadowGroundTexture,
} from '../three/PetalGeometry';
import { FlowerSpecies } from '../config/experience';

interface GardenSceneProps {
  active: boolean;
  grassCount: number;
  onLadybugFound: () => void;
  onHiddenFlowerFound: (worldPos: THREE.Vector3) => void;
  onAmbientFlowerTap?: (worldPos: THREE.Vector3, color: string) => void;
  onGoldenKeyFound?: () => void;
  goldenKeyFound?: boolean;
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

// Asymmetric organic garden flanking the winding central flagstone path (open focal lane down the center!)
const GARDEN_FLOWERS: GardenFlowerItem[] = [
  // Left lush garden border
  { species: 'tulip', position: [-2.45, -0.88, 0.72], scale: 0.98, stemHeight: 1.18, stemBend: [-0.1, 0.05], color: '#FBF3E8', accentColor: '#DC92AA', rotationY: 0.4, windPhase: 0.2, windStrength: 0.85, tiltX: 0.28 },
  { species: 'rose', position: [-1.82, -0.88, 1.05], scale: 0.98, stemHeight: 1.02, stemBend: [0.06, -0.03], color: '#EBA8BD', accentColor: '#B85B7B', rotationY: 1.1, windPhase: 0.9, windStrength: 0.72, tiltX: 0.34 },
  { species: 'peony', position: [-1.18, -0.84, 0.16], scale: 1.08, stemHeight: 1.18, stemBend: [0.08, 0.04], color: '#EEB4C6', accentColor: '#C26987', rotationY: 0.7, windPhase: 1.4, windStrength: 0.8, tiltX: 0.34 },
  { species: 'daisy', position: [-0.88, -0.88, 1.24], scale: 0.86, stemHeight: 0.88, stemBend: [-0.05, 0.06], rotationY: 0.2, windPhase: 2.1, windStrength: 1.05, tiltX: 0.42 },
  { species: 'gypsophila', position: [-0.66, -0.86, 0.48], scale: 0.88, stemHeight: 1.06, stemBend: [0.05, 0.03], rotationY: 0.9, windPhase: 2.5, windStrength: 1.2 },
  { species: 'lavender', position: [-0.95, -0.86, -0.78], scale: 1.08, stemHeight: 1.42, stemBend: [0.08, -0.05], rotationY: 1.8, windPhase: 2.8, windStrength: 1.15 },

  // Right lush garden border
  { species: 'lavender', position: [0.82, -0.86, -0.92], scale: 1.04, stemHeight: 1.38, stemBend: [-0.07, 0.03], rotationY: 0.5, windPhase: 3.1, windStrength: 1.15 },
  { species: 'tulip', position: [0.88, -0.86, 0.55], scale: 1.0, stemHeight: 1.18, stemBend: [-0.06, 0.04], color: '#FCF5EB', accentColor: '#E4A3B8', rotationY: -0.6, windPhase: 3.6, windStrength: 0.82, tiltX: 0.3 },
  { species: 'rose', position: [1.54, -0.86, 0.15], scale: 1.08, stemHeight: 1.18, stemBend: [0.09, -0.03], color: '#F0B9CB', accentColor: '#C06483', rotationY: 1.9, windPhase: 4.1, windStrength: 0.78, tiltX: 0.34 },
  { species: 'daisy', position: [2.05, -0.9, 1.02], scale: 0.88, stemHeight: 0.94, stemBend: [0.05, 0.05], rotationY: 0.9, windPhase: 4.5, windStrength: 1.05, tiltX: 0.42 },
  { species: 'tulip', position: [2.46, -0.88, 0.32], scale: 0.96, stemHeight: 1.16, stemBend: [-0.08, -0.04], color: '#EBB2C4', accentColor: '#C56F8C', rotationY: 2.4, windPhase: 5.0, windStrength: 0.88, tiltX: 0.3 },

  // Midground & receding garden sanctuary depth
  { species: 'eucalyptus', position: [-2.82, -0.92, -0.78], scale: 1.12, stemHeight: 1.54, stemBend: [-0.15, 0.06], rotationY: 0.3, windPhase: 0.6, windStrength: 0.92 },
  { species: 'lavender', position: [-1.85, -0.92, -1.45], scale: 1.14, stemHeight: 1.48, stemBend: [0.09, -0.04], rotationY: 1.2, windPhase: 1.9, windStrength: 1.15 },
  { species: 'peony', position: [-0.92, -0.9, -1.68], scale: 1.05, stemHeight: 1.26, stemBend: [-0.06, 0.05], color: '#ECB2C4', accentColor: '#C36B88', rotationY: 2.1, windPhase: 2.5, windStrength: 0.78, tiltX: 0.3 },
  { species: 'daisy', position: [0.58, -0.92, -1.75], scale: 0.94, stemHeight: 1.1, stemBend: [0.06, -0.04], rotationY: 0.4, windPhase: 3.4, windStrength: 1.05, tiltX: 0.34 },
  { species: 'tulip', position: [1.45, -0.92, -1.42], scale: 1.02, stemHeight: 1.34, stemBend: [-0.07, 0.03], color: '#FAF2E6', accentColor: '#DF9BB2', rotationY: 1.7, windPhase: 4.2, windStrength: 0.82, tiltX: 0.28 },
  { species: 'eucalyptus', position: [2.72, -0.92, -0.9], scale: 1.16, stemHeight: 1.56, stemBend: [0.15, 0.05], rotationY: -0.9, windPhase: 4.9, windStrength: 0.92 },
  { species: 'gypsophila', position: [1.18, -0.88, 1.22], scale: 0.88, stemHeight: 1.04, stemBend: [0.07, 0.04], rotationY: 2.6, windPhase: 1.1, windStrength: 1.25 },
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
        width: 0.28,
        arch: 0.14,
        fold: 0.022,
        twist: 0.14,
        rounded: true,
        baseColor: '#4A664D',
        tipColor: '#91A88E',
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
    <group position={[1.38, -0.76, 1.48]} rotation={[0.42, -0.45, 0.14]}>
      <mesh geometry={perchLeafGeo} receiveShadow castShadow>
        <meshStandardMaterial vertexColors roughness={0.64} side={THREE.DoubleSide} />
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
          <sphereGeometry args={[0.056, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.58]} />
          <meshStandardMaterial color="#B8423F" roughness={0.28} metalness={0.08} />
        </mesh>
        <mesh position={[0, 0.015, 0.064]}>
          <sphereGeometry args={[0.024, 10, 8]} />
          <meshStandardMaterial color="#242220" roughness={0.4} />
        </mesh>
        {[
          [0.024, 0.028, 0.014],
          [-0.024, 0.028, 0.014],
          [0.026, 0.022, -0.026],
          [-0.026, 0.022, -0.026],
          [0, 0.036, -0.01],
        ].map((pos, i) => (
          <mesh key={i} position={pos as [number, number, number]}>
            <sphereGeometry args={[0.0095, 6, 6]} />
            <meshStandardMaterial color="#201E1D" roughness={0.5} />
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
  onGoldenKeyFound,
  goldenKeyFound = false,
  ladybugFound,
  hiddenFlowerFound,
  reducedMotion,
}) => {
  const groupRef = useRef<THREE.Group>(null);
  const keyRef = useRef<THREE.Group>(null);
  const visScale = useRef(active ? 1 : 0);
  const [hiddenHover, setHiddenHover] = useState(false);

  const { terrainGeo, terrainMat, hedgeMat } = useMemo(() => {
    const geo = createTerrainGeometry(9.6, 0.34);
    const tex = getMeadowGroundTexture(true);
    const mat = new THREE.MeshStandardMaterial({
      map: tex,
      color: '#C7D3BE',
      roughness: 0.94,
      metalness: 0,
    });
    const hMat = new THREE.MeshStandardMaterial({
      color: '#6E856C',
      roughness: 0.92,
      metalness: 0,
    });
    return { terrainGeo: geo, terrainMat: mat, hedgeMat: hMat };
  }, []);

  useEffect(() => {
    return () => {
      terrainGeo.dispose();
      terrainMat.dispose();
      hedgeMat.dispose();
    };
  }, [terrainGeo, terrainMat, hedgeMat]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const target = active ? 1 : 0;
    visScale.current = THREE.MathUtils.lerp(visScale.current, target, 1 - Math.exp(-dt * 6.8));
    if (groupRef.current) {
      const show = visScale.current > 0.03;
      groupRef.current.visible = show;
      if (show) groupRef.current.scale.setScalar(visScale.current);
    }
    if (keyRef.current && !goldenKeyFound && !reducedMotion) {
      keyRef.current.rotation.y = state.clock.elapsedTime * 1.1;
      keyRef.current.position.y = -0.58 + Math.sin(state.clock.elapsedTime * 2.1) * 0.04;
    }
  });

  return (
    <group ref={groupRef}>
      {/* Sculpted rolling mossy meadow terrain with winding cream limestone stepping-stone path */}
      <mesh
        geometry={terrainGeo}
        material={terrainMat}
        position={[0, -1.04, -0.6]}
        rotation={[-Math.PI / 2, 0, 0]}
        receiveShadow
      />

      {/* Soft receding garden sanctuary hedge silhouettes along the rear horizon for spatial enclosure */}
      {[
        [-4.2, -0.35, -4.6, 1.9, 1.35, 1.2],
        [-2.2, -0.42, -5.2, 1.65, 1.15, 1.1],
        [2.3, -0.4, -5.1, 1.75, 1.2, 1.15],
        [4.4, -0.32, -4.5, 2.0, 1.4, 1.25],
      ].map(([x, y, z, sx, sy, sz], i) => (
        <mesh key={i} position={[x, y, z]} scale={[sx, sy, sz]} material={hedgeMat}>
          <dodecahedronGeometry args={[0.95, 2]} />
        </mesh>
      ))}

      <Foliage count={grassCount} radius={4.8} center={[0, -0.92, -0.15]} reducedMotion={reducedMotion} />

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
          windStrength={f.windStrength ?? 0.9}
          windPhase={f.windPhase}
          interactive={f.species !== 'eucalyptus' && f.species !== 'gypsophila'}
          onClick={(wp) => onAmbientFlowerTap?.(wp, f.accentColor ?? '#E8B7C5')}
          reducedMotion={reducedMotion}
        />
      ))}

      <LadybugEasterEgg
        found={ladybugFound}
        onTap={onLadybugFound}
        reducedMotion={reducedMotion}
      />

      {/* Hidden Golden Key #1 glinting softly along the limestone stepping-stone border */}
      {!goldenKeyFound && (
        <group
          ref={keyRef}
          position={[-0.44, -0.58, 0.72]}
          rotation={[0.15, 0.4, -0.25]}
          onClick={(e) => {
            e.stopPropagation();
            onGoldenKeyFound?.();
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
            <sphereGeometry args={[0.26, 8, 8]} />
            <meshBasicMaterial transparent opacity={0} depthWrite={false} />
          </mesh>
          <mesh position={[0, 0.08, 0]}>
            <torusGeometry args={[0.042, 0.011, 8, 18]} />
            <meshStandardMaterial color="#E6CF9E" emissive="#CFA860" emissiveIntensity={0.45} metalness={0.65} roughness={0.28} />
          </mesh>
          <mesh position={[0, -0.02, 0]}>
            <cylinderGeometry args={[0.009, 0.009, 0.14, 6]} />
            <meshStandardMaterial color="#E6CF9E" emissive="#CFA860" emissiveIntensity={0.45} metalness={0.65} roughness={0.28} />
          </mesh>
          <mesh position={[0.022, -0.075, 0]}>
            <boxGeometry args={[0.038, 0.018, 0.01]} />
            <meshStandardMaterial color="#E6CF9E" emissive="#CFA860" emissiveIntensity={0.45} metalness={0.65} roughness={0.28} />
          </mesh>
        </group>
      )}

      {/* Easter Egg D: Hidden shy golden-champagne rose */}
      <group position={[-2.25, -0.88, -0.32]}>
        <Flower
          species="rose"
          scale={0.9}
          stemHeight={1.04}
          stemBend={[-0.08, 0.06]}
          headTilt={[0.3, 0, 0]}
          color="#F0D89E"
          accentColor="#C49C56"
          bloomProgress={hiddenFlowerFound ? 1 : 0.22}
          windStrength={0.82}
          windPhase={2.3}
          interactive
          hovered={hiddenHover}
          onPointerOver={() => setHiddenHover(true)}
          onPointerOut={() => setHiddenHover(false)}
          onClick={(wp) => onHiddenFlowerFound(wp)}
          reducedMotion={reducedMotion}
        />
        {!hiddenFlowerFound && (
          <mesh position={[-0.08, 1.2, 0.06]}>
            <octahedronGeometry args={[0.038, 0]} />
            <meshBasicMaterial color="#F2D79A" transparent opacity={0.84} />
          </mesh>
        )}
      </group>

      {/* Restrained, delicately animated butterflies */}
      <Butterfly
        center={[-0.65, 0.92, 0.25]}
        orbitRadius={[1.55, 0.3, 1.05]}
        speed={0.44}
        phase={0.3}
        scale={0.58}
        primaryColor="#F0BED0"
        accentColor="#D4BC8B"
        reducedMotion={reducedMotion}
        visible={active}
      />
      <Butterfly
        center={[1.05, 1.08, -0.4]}
        orbitRadius={[1.3, 0.26, 0.95]}
        speed={0.4}
        phase={2.5}
        scale={0.52}
        primaryColor="#D3C6EE"
        accentColor="#B19ED8"
        reducedMotion={reducedMotion}
        visible={active}
      />
      <Butterfly
        center={[0.05, 1.38, -1.1]}
        orbitRadius={[1.7, 0.24, 0.85]}
        speed={0.35}
        phase={4.2}
        scale={0.48}
        primaryColor="#FAF0E2"
        accentColor="#E2AEBE"
        reducedMotion={reducedMotion}
        visible={active}
      />
    </group>
  );
};
