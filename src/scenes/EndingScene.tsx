import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { Flower } from '../three/Flower';
import { Butterfly } from '../three/Butterfly';
import { Foliage } from '../three/Foliage';
import { createSeamlessGroundMaterial } from '../three/PetalGeometry';

interface EndingSceneProps {
  active: boolean;
  grassCount: number;
  reducedMotion: boolean;
}

export const EndingScene: React.FC<EndingSceneProps> = ({
  active,
  grassCount,
  reducedMotion,
}) => {
  const groupRef = useRef<THREE.Group>(null);
  const visScale = useRef(active ? 1 : 0);

  const groundMat = useMemo(
    () => createSeamlessGroundMaterial('#DDD1BC', '#F2D9BC'),
    []
  );

  useEffect(() => () => groundMat.dispose(), [groundMat]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const target = active ? 1 : 0;
    visScale.current = THREE.MathUtils.lerp(visScale.current, target, 1 - Math.exp(-dt * 7.2));
    if (groupRef.current) {
      const show = visScale.current > 0.04;
      groupRef.current.visible = show;
      if (show) groupRef.current.scale.setScalar(visScale.current);
    }
  });

  return (
    <group ref={groupRef}>
      {/* Seamless misty golden-hour meadow floor */}
      <mesh position={[0, -0.98, -0.25]} rotation={[-Math.PI / 2, 0, 0]} material={groundMat}>
        <circleGeometry args={[8.4, 48]} />
      </mesh>

      <Foliage count={grassCount} radius={5.2} center={[0, -0.96, -0.2]} reducedMotion={reducedMotion} />

      <Flower species="peony" position={[-1.95, -0.92, 0.45]} headTilt={[0.34, 0, 0]} scale={1.26} stemHeight={1.34} color="#F4C7D5" accentColor="#D991A7" windStrength={0.7} windPhase={0.3} reducedMotion={reducedMotion} />
      <Flower species="tulip" position={[-1.15, -0.94, 0.85]} headTilt={[0.28, 0, 0]} scale={1.08} stemHeight={1.22} color="#FFF8EE" accentColor="#ECC6B8" windStrength={0.65} windPhase={1.1} reducedMotion={reducedMotion} />
      <Flower species="lavender" position={[-0.35, -0.92, -0.55]} scale={1.18} stemHeight={1.52} windStrength={0.75} windPhase={1.9} reducedMotion={reducedMotion} />
      <Flower species="daisy" position={[0.12, -0.95, 1.05]} headTilt={[0.42, 0, 0]} scale={0.96} stemHeight={0.98} windStrength={0.65} windPhase={2.5} reducedMotion={reducedMotion} />
      <Flower species="peony" position={[1.18, -0.9, 0.35]} headTilt={[0.34, 0, 0]} scale={1.28} stemHeight={1.36} color="#F8D6E1" accentColor="#DE9AB0" windStrength={0.7} windPhase={3.2} reducedMotion={reducedMotion} />
      <Flower species="tulip" position={[1.95, -0.92, 0.72]} headTilt={[0.28, 0, 0]} scale={1.1} stemHeight={1.26} color="#F3C7D5" accentColor="#D996AA" windStrength={0.65} windPhase={3.9} reducedMotion={reducedMotion} />
      <Flower species="eucalyptus" position={[-2.55, -0.94, -0.45]} scale={1.2} stemHeight={1.56} windStrength={0.75} windPhase={4.4} reducedMotion={reducedMotion} />
      <Flower species="eucalyptus" position={[2.55, -0.94, -0.45]} scale={1.2} stemHeight={1.56} windStrength={0.75} windPhase={5.1} reducedMotion={reducedMotion} />
      <Flower species="lavender" position={[0.68, -0.92, -0.85]} scale={1.15} stemHeight={1.48} windStrength={0.75} windPhase={2.8} reducedMotion={reducedMotion} />

      <Butterfly
        center={[-1.9, 0.56, 0.48]}
        settled
        settledPosition={[-1.88, 0.56, 0.52]}
        scale={0.85}
        phase={0.4}
        primaryColor="#F6D0DC"
        accentColor="#DFC48D"
        reducedMotion={reducedMotion}
        visible={active}
      />
      <Butterfly
        center={[1.25, 0.62, 0.42]}
        settled
        settledPosition={[1.24, 0.6, 0.42]}
        scale={0.8}
        phase={2.2}
        primaryColor="#DFD5F5"
        accentColor="#D9C49A"
        reducedMotion={reducedMotion}
        visible={active}
      />
      <Butterfly
        center={[0.0, 1.5, -0.55]}
        orbitRadius={[1.65, 0.28, 0.9]}
        speed={0.32}
        phase={1.6}
        scale={0.76}
        primaryColor="#FFF6E5"
        accentColor="#E6C58A"
        reducedMotion={reducedMotion}
        visible={active}
      />
    </group>
  );
};
