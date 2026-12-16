import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { Flower } from '../three/Flower';
import { Butterfly } from '../three/Butterfly';
import { createSeamlessGroundMaterial } from '../three/PetalGeometry';

interface IntroSceneProps {
  active: boolean;
  budOpening: boolean;
  onBudClick: () => void;
  reducedMotion: boolean;
}

export const IntroScene: React.FC<IntroSceneProps> = ({
  active,
  budOpening,
  onBudClick,
  reducedMotion,
}) => {
  const groupRef = useRef<THREE.Group>(null);
  const visibilityScale = useRef(active ? 1 : 0);

  const groundMat = useMemo(
    () => createSeamlessGroundMaterial('#ECE4D6', '#F8F0E4'),
    []
  );

  useEffect(() => () => groundMat.dispose(), [groundMat]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const target = active ? 1 : 0;
    visibilityScale.current = THREE.MathUtils.lerp(
      visibilityScale.current,
      target,
      1 - Math.exp(-dt * 7.5)
    );
    if (groupRef.current) {
      const show = visibilityScale.current > 0.04;
      groupRef.current.visible = show;
      if (show) groupRef.current.scale.setScalar(visibilityScale.current);
    }
  });

  return (
    <group ref={groupRef} position={[0, -0.88, 0]}>
      {/* Seamless radial-fading sunlit ground mist */}
      <mesh position={[0, -0.05, 0]} rotation={[-Math.PI / 2, 0, 0]} material={groundMat}>
        <circleGeometry args={[5.5, 42]} />
      </mesh>

      {/* Hero unopened blush peony bud framed cleanly below Persian greeting */}
      <Flower
        species="peony"
        position={[0, -0.04, 0]}
        headTilt={[0.28, 0, 0]}
        scale={1.36}
        stemHeight={0.96}
        stemBend={[0.04, 0.02]}
        bloomProgress={budOpening ? 0.98 : 0.14}
        color="#F2C2D2"
        accentColor="#D68BA4"
        windStrength={0.6}
        windPhase={0.3}
        interactive
        onClick={onBudClick}
        reducedMotion={reducedMotion}
      />

      {/* Asymmetric accompanying botanical silhouette */}
      <Flower
        species="eucalyptus"
        position={[-0.64, -0.08, -0.32]}
        rotation={[0.06, 0.45, 0.18]}
        scale={0.86}
        stemHeight={0.95}
        stemBend={[-0.14, 0.04]}
        windStrength={0.75}
        windPhase={1.5}
        reducedMotion={reducedMotion}
      />
      <Flower
        species="lavender"
        position={[0.68, -0.08, -0.36]}
        rotation={[-0.05, -0.32, -0.14]}
        scale={0.84}
        stemHeight={0.96}
        stemBend={[0.12, -0.03]}
        bloomProgress={budOpening ? 1 : 0.72}
        windStrength={0.85}
        windPhase={2.2}
        reducedMotion={reducedMotion}
      />

      {/* Delicate butterfly gliding gracefully above & right of the bud */}
      <Butterfly
        center={[1.05, 1.35, -0.55]}
        orbitRadius={[0.85, 0.25, 0.55]}
        speed={0.42}
        phase={1.1}
        scale={0.82}
        primaryColor="#F4C7D5"
        accentColor="#D9C49A"
        reducedMotion={reducedMotion}
        visible={active}
      />
    </group>
  );
};
