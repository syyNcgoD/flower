import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { AtmosphereMode, EXPERIENCE_CONFIG } from '../config/experience';
import { Flower } from '../three/Flower';
import { Butterfly } from '../three/Butterfly';
import { createSeamlessGroundMaterial } from '../three/PetalGeometry';

interface BloomSceneProps {
  active: boolean;
  openedBlooms: Record<string, boolean>;
  onBloomTap: (id: string, index: number, worldPos: THREE.Vector3, color: string) => void;
  atmosphere: AtmosphereMode;
  reducedMotion: boolean;
}

export const BloomScene: React.FC<BloomSceneProps> = ({
  active,
  openedBlooms,
  onBloomTap,
  atmosphere,
  reducedMotion,
}) => {
  const groupRef = useRef<THREE.Group>(null);
  const visScale = useRef(active ? 1 : 0);
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const isDark = atmosphere === 'evening';
  const groundMat = useMemo(
    () => createSeamlessGroundMaterial(isDark ? '#25332E' : '#E3E6DA', isDark ? '#1B252E' : '#F8EFE3'),
    [isDark]
  );

  useEffect(() => () => groundMat.dispose(), [groundMat]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const target = active ? 1 : 0;
    visScale.current = THREE.MathUtils.lerp(visScale.current, target, 1 - Math.exp(-dt * 7.5));
    if (groupRef.current) {
      const show = visScale.current > 0.04;
      groupRef.current.visible = show;
      if (show) groupRef.current.scale.setScalar(visScale.current);
    }
  });

  // Harmoniously spaced crescent arc with alternating heights so all 5 blooms & wishes never collide
  const arcCoords: [number, number, number][] = [
    [-1.82, -0.38, 0.25],
    [-0.92, -0.18, -0.18],
    [0.0, -0.34, 0.36],
    [0.92, -0.18, -0.18],
    [1.82, -0.38, 0.25],
  ];

  return (
    <group ref={groupRef} position={[0, -0.52, 0]}>
      {/* Seamless soft meadow floor */}
      <mesh position={[0, -0.36, 0.05]} rotation={[-Math.PI / 2, 0, 0]} material={groundMat}>
        <circleGeometry args={[6.2, 42]} />
      </mesh>

      {/* Framing eucalyptus sprigs */}
      <Flower
        species="eucalyptus"
        position={[-2.55, -0.38, -0.55]}
        rotation={[0.06, 0.4, 0.16]}
        scale={0.9}
        stemHeight={1.15}
        stemBend={[-0.14, 0.04]}
        windStrength={0.65}
        windPhase={0.4}
        reducedMotion={reducedMotion}
      />
      <Flower
        species="eucalyptus"
        position={[2.55, -0.38, -0.55]}
        rotation={[0.06, -0.4, -0.16]}
        scale={0.9}
        stemHeight={1.15}
        stemBend={[0.14, 0.04]}
        windStrength={0.65}
        windPhase={2.2}
        reducedMotion={reducedMotion}
      />

      {EXPERIENCE_CONFIG.chapter3.blooms.map((bloom, idx) => {
        const isOpen = !!openedBlooms[bloom.id];
        const isHovered = hoveredId === bloom.id;
        const pos = arcCoords[idx] ?? bloom.position;
        const labelHeight = idx % 2 === 1 ? 1.66 : 1.54;

        return (
          <group key={bloom.id} position={pos}>
            <Flower
              species={bloom.species}
              rotation={[0, bloom.rotationY, 0]}
              headTilt={[0.38, 0, 0]}
              scale={bloom.scale * 0.96}
              stemHeight={1.14}
              stemBend={[(idx - 2) * 0.025, 0.025]}
              color={bloom.color}
              accentColor={bloom.accentColor}
              bloomProgress={isOpen ? 1 : isHovered ? 0.26 : 0.1}
              windStrength={isOpen ? 0.85 : 0.45}
              windPhase={idx * 1.15}
              interactive
              hovered={isHovered}
              onPointerOver={() => setHoveredId(bloom.id)}
              onPointerOut={() => setHoveredId((prev) => (prev === bloom.id ? null : prev))}
              onClick={() => {
                onBloomTap(
                  bloom.id,
                  idx,
                  new THREE.Vector3(pos[0], pos[1] + 0.85, pos[2]),
                  bloom.accentColor
                );
              }}
              reducedMotion={reducedMotion}
            />

            {/* Delicate golden invitation halo above unopened blooms */}
            {!isOpen && active && (
              <mesh position={[(idx - 2) * 0.025, 1.32, 0.06]} rotation={[Math.PI * 0.42, 0, 0]}>
                <ringGeometry args={[0.14, 0.165, 24]} />
                <meshBasicMaterial
                  color="#D9C49A"
                  transparent
                  opacity={isHovered ? 0.9 : 0.48}
                  side={THREE.DoubleSide}
                />
              </mesh>
            )}

            {/* Butterfly lifts off gently from opened flowers */}
            {isOpen && active && idx % 2 === 1 && (
              <Butterfly
                center={[0, 1.72, 0.1]}
                orbitRadius={[0.75, 0.26, 0.55]}
                speed={0.58}
                phase={idx * 1.7}
                scale={0.68}
                primaryColor={bloom.color}
                accentColor="#D9C49A"
                reducedMotion={reducedMotion}
                visible={active}
              />
            )}

            {/* Crisp non-overlapping floating Persian wish */}
            {active && isOpen && (
              <Html
                position={[(idx - 2) * 0.025, labelHeight, 0.05]}
                center
                style={{ pointerEvents: 'none', userSelect: 'none' }}
              >
                <div
                  dir="rtl"
                  className={`bloom-floating-wish ${isDark ? 'is-dark' : ''}`}
                >
                  <span>{bloom.message}</span>
                </div>
              </Html>
            )}
          </group>
        );
      })}
    </group>
  );
};
