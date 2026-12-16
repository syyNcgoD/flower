import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { createLeafGeometry } from './PetalGeometry';

interface FoliageProps {
  count?: number;
  radius?: number;
  center?: [number, number, number];
  reducedMotion?: boolean;
}

/**
 * Instanced organic botanical foliage & delicate meadow blades with zero-overhead vertex wind sway.
 */
export const Foliage: React.FC<FoliageProps> = ({
  count = 160,
  radius = 6.2,
  center = [0, -1.15, 0],
  reducedMotion = false,
}) => {
  const meshRef = useRef<THREE.InstancedMesh>(null);

  const { geometry, material } = useMemo(() => {
    const geo = createLeafGeometry({
      length: 0.72,
      width: 0.11,
      arch: 0.28,
      fold: 0.02,
      baseColor: '#3C5343',
      tipColor: '#A8B9A0',
    });

    const mat = new THREE.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.66,
      metalness: 0.02,
      side: THREE.DoubleSide,
    });

    mat.userData.uTime = { value: 0 };
    if (!reducedMotion) {
      mat.onBeforeCompile = (shader) => {
        shader.uniforms.uTime = mat.userData.uTime;
        shader.vertexShader = shader.vertexShader
          .replace('#include <common>', '#include <common>\nuniform float uTime;')
          .replace(
            '#include <begin_vertex>',
            `#include <begin_vertex>
             float tipFactor = clamp(position.y / 0.72, 0.0, 1.0);
             float phase = instanceMatrix[3][0] * 1.4 + instanceMatrix[3][2] * 1.1;
             transformed.x += sin(uTime * 1.35 + phase) * 0.065 * tipFactor * tipFactor;
             transformed.z += cos(uTime * 1.05 + phase) * 0.045 * tipFactor * tipFactor;`
          );
      };
      mat.customProgramCacheKey = () => 'instanced-foliage-wind-v1';
    }

    return { geometry: geo, material: mat };
  }, [reducedMotion]);

  useEffect(() => {
    return () => {
      geometry.dispose();
      material.dispose();
    };
  }, [geometry, material]);

  useEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const dummy = new THREE.Object3D();
    const color = new THREE.Color();

    // Deterministic pseudo-random distribution so meadow looks balanced & natural
    let seed = 1337;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    for (let i = 0; i < count; i++) {
      const r = Math.sqrt(rand()) * radius;
      const theta = rand() * Math.PI * 2;
      const x = Math.cos(theta) * r;
      const z = Math.sin(theta) * r;
      const y = (rand() - 0.5) * 0.1;

      dummy.position.set(x, y, z);
      dummy.rotation.set(
        (rand() - 0.5) * 0.28,
        rand() * Math.PI * 2,
        (rand() - 0.5) * 0.24
      );
      const s = 0.65 + rand() * 0.95;
      dummy.scale.set(s * (0.85 + rand() * 0.35), s, s);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);

      // Subtle sage / olive / botanical green tint variation
      color.setHSL(0.32 + (rand() - 0.5) * 0.05, 0.18 + rand() * 0.1, 0.54 + rand() * 0.16);
      mesh.setColorAt(i, color);
    }
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [count, radius]);

  useFrame((state) => {
    if (material.userData.uTime) {
      material.userData.uTime.value = state.clock.elapsedTime;
    }
  });

  return (
    <instancedMesh
      ref={meshRef}
      args={[geometry, material, count]}
      position={center}
      receiveShadow
      frustumCulled={false}
    />
  );
};
