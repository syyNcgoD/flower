import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { AtmosphereMode, EXPERIENCE_CONFIG } from '../config/experience';
import { Flower } from '../three/Flower';
import { Butterfly } from '../three/Butterfly';
import { Foliage } from '../three/Foliage';
import { createTerrainGeometry, getMeadowGroundTexture } from '../three/PetalGeometry';

interface BloomSceneProps {
  active: boolean;
  openedBlooms: Record<string, boolean>;
  onBloomTap: (id: string, index: number, worldPos: THREE.Vector3, color: string) => void;
  atmosphere: AtmosphereMode;
  reducedMotion: boolean;
}

/**
 * Chapter 03: Natural sunlit botanical clearing containing five organically arranged flower buds
 * rooted in mossy ground (zero rigid horizontal row, zero ugly overlapping HTML text boxes!).
 * When all 5 bloom, a warm golden light wave sweeps gently across the glade.
 */
export const BloomScene: React.FC<BloomSceneProps> = ({
  active,
  openedBlooms,
  onBloomTap,
  atmosphere,
  reducedMotion,
}) => {
  const groupRef = useRef<THREE.Group>(null);
  const haloRefs = useRef<(THREE.Mesh | null)[]>([]);
  const celebrationRingRef = useRef<THREE.Mesh>(null);
  const visScale = useRef(active ? 1 : 0);
  const celebrationWave = useRef(0);
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const isDark = atmosphere === 'evening';
  const allOpen = EXPERIENCE_CONFIG.chapter3.blooms.every((b) => openedBlooms[b.id]);

  const { terrainGeo, terrainMat } = useMemo(() => {
    const geo = createTerrainGeometry(7.6, 0.28);
    const tex = getMeadowGroundTexture(false);
    const mat = new THREE.MeshStandardMaterial({
      map: tex,
      color: isDark ? '#54665C' : '#C3D0BA',
      roughness: 0.94,
      metalness: 0,
    });
    return { terrainGeo: geo, terrainMat: mat };
  }, [isDark]);

  useEffect(() => {
    return () => {
      terrainGeo.dispose();
      terrainMat.dispose();
    };
  }, [terrainGeo, terrainMat]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const target = active ? 1 : 0;
    visScale.current = THREE.MathUtils.lerp(visScale.current, target, 1 - Math.exp(-dt * 6.8));
    if (groupRef.current) {
      const show = visScale.current > 0.03;
      groupRef.current.visible = show;
      if (show) groupRef.current.scale.setScalar(visScale.current);
    }

    // Subtle breathing glow on interactive bud invitations
    for (let i = 0; i < haloRefs.current.length; i++) {
      const ring = haloRefs.current[i];
      if (!ring) continue;
      const pulse = 1 + Math.sin(t * 2.2 + i * 1.1) * 0.14;
      ring.scale.setScalar(pulse);
    }

    // Collective golden celebration wave once all 5 flowers have bloomed
    if (allOpen && active) {
      celebrationWave.current = Math.min(1, celebrationWave.current + dt * 0.55);
    } else if (!allOpen) {
      celebrationWave.current = 0;
    }

    if (celebrationRingRef.current) {
      const w = celebrationWave.current;
      const showWave = w > 0.01 && w < 0.99;
      celebrationRingRef.current.visible = showWave;
      if (showWave) {
        celebrationRingRef.current.scale.setScalar(0.5 + w * 4.4);
        const mat = celebrationRingRef.current.material as THREE.MeshBasicMaterial;
        mat.opacity = Math.sin(w * Math.PI) * 0.45;
      }
    }
  });

  // Organic botanical clearing positions with varied depth & elevation (never a flat straight line!)
  const gladeSpecs: { pos: [number, number, number]; stemH: number; scale: number }[] = [
    { pos: [-1.55, -0.34, 0.44], stemH: 1.02, scale: 0.96 },
    { pos: [-0.82, -0.26, -0.46], stemH: 1.24, scale: 1.02 },
    { pos: [0.06, -0.32, 0.56], stemH: 0.92, scale: 0.94 },
    { pos: [0.88, -0.24, -0.38], stemH: 1.28, scale: 1.02 },
    { pos: [1.62, -0.34, 0.38], stemH: 1.06, scale: 0.98 },
  ];

  return (
    <group ref={groupRef} position={[0, -0.48, 0]}>
      {/* Real sculpted mossy clearing glade */}
      <mesh
        geometry={terrainGeo}
        material={terrainMat}
        position={[0, -0.46, -0.15]}
        rotation={[-Math.PI / 2, 0, 0]}
        receiveShadow
      />

      {/* Soft mossy stepping stones & surrounding low meadow grass framing the clearing */}
      <Foliage count={80} radius={3.9} center={[0, -0.36, -0.1]} reducedMotion={reducedMotion} />
      <mesh position={[-0.36, -0.22, 0.14]} scale={[1.4, 0.25, 0.95]} receiveShadow>
        <dodecahedronGeometry args={[0.2, 1]} />
        <meshStandardMaterial color="#DCD5C8" roughness={0.92} />
      </mesh>
      <mesh position={[0.52, -0.23, 0.08]} scale={[1.2, 0.24, 0.85]} receiveShadow>
        <dodecahedronGeometry args={[0.17, 1]} />
        <meshStandardMaterial color="#D6CFC2" roughness={0.92} />
      </mesh>

      {/* Framing eucalyptus & airy baby's-breath on the glade edges */}
      <Flower
        species="eucalyptus"
        position={[-2.38, -0.36, -0.62]}
        rotation={[0.06, 0.4, 0.16]}
        scale={0.92}
        stemHeight={1.22}
        stemBend={[-0.14, 0.04]}
        windStrength={0.62}
        windPhase={0.4}
        reducedMotion={reducedMotion}
      />
      <Flower
        species="eucalyptus"
        position={[2.38, -0.36, -0.62]}
        rotation={[0.06, -0.4, -0.16]}
        scale={0.92}
        stemHeight={1.22}
        stemBend={[0.14, 0.04]}
        windStrength={0.62}
        windPhase={2.2}
        reducedMotion={reducedMotion}
      />
      <Flower
        species="gypsophila"
        position={[-1.42, -0.34, -0.92]}
        scale={0.85}
        stemHeight={1.1}
        windStrength={0.8}
        windPhase={1.2}
        reducedMotion={reducedMotion}
      />
      <Flower
        species="gypsophila"
        position={[1.48, -0.34, -0.88]}
        scale={0.85}
        stemHeight={1.12}
        windStrength={0.8}
        windPhase={3.1}
        reducedMotion={reducedMotion}
      />

      {/* Collective wave of golden light sweeping outward when all 5 buds open */}
      <mesh ref={celebrationRingRef} position={[0, -0.18, 0]} rotation={[-Math.PI / 2, 0, 0]} visible={false}>
        <ringGeometry args={[0.78, 0.92, 48]} />
        <meshBasicMaterial color="#F2D9A2" transparent opacity={0} side={THREE.DoubleSide} />
      </mesh>

      {/* Five interactive flower buds rooted naturally across the clearing */}
      {EXPERIENCE_CONFIG.chapter3.blooms.map((bloom, idx) => {
        const isOpen = !!openedBlooms[bloom.id];
        const isHovered = hoveredId === bloom.id;
        const spec = gladeSpecs[idx];

        return (
          <group key={bloom.id} position={spec.pos}>
            <Flower
              species={bloom.species}
              rotation={[0, bloom.rotationY, 0]}
              headTilt={[0.36, 0, 0]}
              scale={spec.scale}
              stemHeight={spec.stemH}
              stemBend={[(idx - 2) * 0.032, 0.025]}
              color={bloom.color}
              accentColor={bloom.accentColor}
              bloomProgress={isOpen ? 1 : isHovered ? 0.28 : 0.12}
              showDewdrops={isOpen && idx % 2 === 1}
              windStrength={isOpen ? 0.8 : 0.42}
              windPhase={idx * 1.15}
              interactive
              hovered={isHovered}
              onPointerOver={() => setHoveredId(bloom.id)}
              onPointerOut={() => setHoveredId((prev) => (prev === bloom.id ? null : prev))}
              onClick={(wp) => onBloomTap(bloom.id, idx, wp, bloom.accentColor)}
              reducedMotion={reducedMotion}
            />

            {/* Subtle pulsing golden botanical ring inviting tap on unopened buds */}
            {!isOpen && active && (
              <mesh
                ref={(el) => {
                  haloRefs.current[idx] = el;
                }}
                position={[(idx - 2) * 0.032, spec.stemH + 0.14, 0.06]}
                rotation={[Math.PI * 0.42, 0, 0]}
              >
                <ringGeometry args={[0.14, 0.16, 28]} />
                <meshBasicMaterial
                  color="#D9C49A"
                  transparent
                  opacity={isHovered ? 0.92 : 0.52}
                  side={THREE.DoubleSide}
                />
              </mesh>
            )}

            {/* Delicate butterfly lifts gently after bloom opens */}
            {isOpen && active && idx % 2 === 1 && (
              <Butterfly
                center={[0, spec.stemH + 0.55, 0.1]}
                orbitRadius={[0.72, 0.24, 0.5]}
                speed={0.54}
                phase={idx * 1.7}
                scale={0.52}
                primaryColor={bloom.color}
                accentColor="#D4BC8B"
                reducedMotion={reducedMotion}
                visible={active}
              />
            )}
          </group>
        );
      })}
    </group>
  );
};
