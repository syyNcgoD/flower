import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { createPetalGeometry } from './PetalGeometry';

interface PollenParticlesProps {
  count?: number;
  spread?: [number, number, number];
  color?: string;
  goldenGlow?: boolean;
  reducedMotion?: boolean;
}

/**
 * Soft circular bokeh sunlight pollen motes rendered via a lightweight custom GLSL shader
 * (zero blocky hexagons — dreamy photographic depth-of-field warmth).
 */
export const PollenParticles: React.FC<PollenParticlesProps> = ({
  count = 100,
  spread = [9, 4.8, 8],
  color = '#ECDAB6',
  goldenGlow = false,
  reducedMotion = false,
}) => {
  const pointsRef = useRef<THREE.Points>(null);

  const { geometry, material } = useMemo(() => {
    const positions = new Float32Array(count * 3);
    const scales = new Float32Array(count);
    const phases = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * spread[0];
      positions[i * 3 + 1] = (Math.random() - 0.3) * spread[1];
      positions[i * 3 + 2] = (Math.random() - 0.5) * spread[2];
      scales[i] = 0.55 + Math.random() * 1.35;
      phases[i] = Math.random() * Math.PI * 2;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('aScale', new THREE.BufferAttribute(scales, 1));
    geo.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));

    const mat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uColor: { value: new THREE.Color(color) },
        uOpacity: { value: goldenGlow ? 0.82 : 0.54 },
        uSpeedMul: { value: reducedMotion ? 0.15 : 1.0 },
        uSizeBase: { value: goldenGlow ? 26.0 : 19.0 },
      },
      vertexShader: `
        attribute float aScale;
        attribute float aPhase;
        uniform float uTime;
        uniform float uSpeedMul;
        uniform float uSizeBase;
        varying float vAlpha;

        void main() {
          vec3 p = position;
          float t = uTime * uSpeedMul;
          p.x += sin(t * 0.42 + aPhase) * 0.35;
          p.y += mod(t * 0.16 * (0.6 + aScale * 0.3) + aPhase, 4.5) - 2.0;
          p.z += cos(t * 0.36 + aPhase * 1.2) * 0.25;

          vec4 mvPos = modelViewMatrix * vec4(p, 1.0);
          gl_Position = projectionMatrix * mvPos;
          float pulse = 0.72 + sin(uTime * 1.8 + aPhase * 2.0) * 0.28;
          gl_PointSize = clamp((uSizeBase * aScale * pulse) / max(1.0, -mvPos.z), 3.0, 22.0);
          vAlpha = pulse * smoothstep(14.0, 2.5, -mvPos.z);
        }
      `,
      fragmentShader: `
        uniform vec3 uColor;
        uniform float uOpacity;
        varying float vAlpha;

        void main() {
          float d = length(gl_PointCoord - vec2(0.5));
          if (d > 0.5) discard;
          float softBokeh = pow(1.0 - d * 2.0, 2.2);
          gl_FragColor = vec4(uColor, softBokeh * uOpacity * vAlpha);
        }
      `,
    });

    return { geometry: geo, material: mat };
  }, [count, spread[0], spread[1], spread[2], reducedMotion]);

  useEffect(() => {
    material.uniforms.uColor.value.set(color);
    material.uniforms.uOpacity.value = goldenGlow ? 0.84 : 0.56;
    material.uniforms.uSizeBase.value = goldenGlow ? 28.0 : 20.0;
  }, [color, goldenGlow, material]);

  useEffect(() => {
    return () => {
      geometry.dispose();
      material.dispose();
    };
  }, [geometry, material]);

  useFrame((state) => {
    material.uniforms.uTime.value = state.clock.elapsedTime;
  });

  return <points ref={pointsRef} geometry={geometry} material={material} frustumCulled={false} />;
};

interface FallingPetalsProps {
  count?: number;
  onPetalTap?: (worldPos: THREE.Vector3) => void;
  reducedMotion?: boolean;
}

interface FallingPetalState {
  x: number;
  y: number;
  z: number;
  vy: number;
  vx: number;
  rotSpeed: [number, number, number];
  phase: number;
  scale: number;
  color: string;
}

/**
 * Gently drifting flower petals across the scene — Easter Egg B:
 * clicking/tapping any falling petal triggers a mini floral burst!
 */
export const FallingPetals: React.FC<FallingPetalsProps> = ({
  count = 20,
  onPetalTap,
  reducedMotion = false,
}) => {
  const petalGeo = useMemo(
    () =>
      createPetalGeometry({
        length: 0.14,
        width: 0.1,
        cupDepth: 0.024,
        archCurve: 0.036,
        tipCurl: 0.015,
        baseColor: '#F5D5DF',
        midColor: '#ECC1CF',
        tipColor: '#FFF9F5',
        segmentsU: 5,
        segmentsV: 6,
      }),
    []
  );

  useEffect(() => {
    return () => petalGeo.dispose();
  }, [petalGeo]);

  const petals = useMemo<FallingPetalState[]>(() => {
    const palette = ['#F5D6DF', '#FFF9F2', '#EBBCC9', '#E0D6F3', '#F9E8D5'];
    return Array.from({ length: count }, (_, i) => ({
      x: (Math.random() - 0.5) * 7.8,
      y: Math.random() * 5.2 - 0.8,
      z: (Math.random() - 0.5) * 4.5 + 0.4,
      vy: 0.15 + Math.random() * 0.14,
      vx: (Math.random() - 0.5) * 0.22,
      rotSpeed: [
        (Math.random() - 0.5) * 1.0,
        (Math.random() - 0.5) * 1.1,
        (Math.random() - 0.5) * 0.8,
      ],
      phase: i * 1.17 + Math.random() * 2,
      scale: 0.65 + Math.random() * 0.45,
      color: palette[i % palette.length],
    }));
  }, [count]);

  const refs = useRef<(THREE.Group | null)[]>([]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const speedMul = reducedMotion ? 0.2 : 1;

    for (let i = 0; i < petals.length; i++) {
      const grp = refs.current[i];
      if (!grp) continue;
      const p = petals[i];
      grp.position.y -= p.vy * dt * speedMul;
      grp.position.x += (Math.sin(t * 0.85 + p.phase) * 0.24 + p.vx) * dt * speedMul;
      grp.position.z += Math.cos(t * 0.65 + p.phase) * 0.14 * dt * speedMul;

      grp.rotation.x += p.rotSpeed[0] * dt * speedMul;
      grp.rotation.y += p.rotSpeed[1] * dt * speedMul;
      grp.rotation.z += p.rotSpeed[2] * dt * speedMul;

      if (grp.position.y < -1.4) {
        grp.position.y = 3.9 + Math.random() * 1.2;
        grp.position.x = (Math.random() - 0.5) * 7.8;
        grp.position.z = (Math.random() - 0.5) * 4.5 + 0.4;
      }
    }
  });

  return (
    <group>
      {petals.map((p, idx) => (
        <group
          key={idx}
          ref={(el) => {
            refs.current[idx] = el;
          }}
          position={[p.x, p.y, p.z]}
          scale={p.scale}
          onClick={(e) => {
            if (!onPetalTap) return;
            e.stopPropagation();
            const grp = refs.current[idx];
            if (grp) {
              const wp = new THREE.Vector3();
              grp.getWorldPosition(wp);
              onPetalTap(wp);
              grp.position.y = 4.2;
              grp.position.x = (Math.random() - 0.5) * 7;
            }
          }}
          onPointerOver={(e) => {
            if (!onPetalTap) return;
            e.stopPropagation();
            document.body.style.cursor = 'pointer';
          }}
          onPointerOut={() => {
            document.body.style.cursor = 'auto';
          }}
        >
          <mesh>
            <sphereGeometry args={[0.24, 6, 6]} />
            <meshBasicMaterial transparent opacity={0} depthWrite={false} />
          </mesh>
          <mesh geometry={petalGeo}>
            <meshStandardMaterial
              color={p.color}
              roughness={0.5}
              metalness={0.01}
              emissive={p.color}
              emissiveIntensity={0.08}
              side={THREE.DoubleSide}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
};

export interface FloralBurstEvent {
  id: number;
  position: [number, number, number];
  color: string;
}

export const FloralBursts: React.FC<{ bursts: FloralBurstEvent[] }> = ({ bursts }) => {
  return (
    <group>
      {bursts.map((burst) => (
        <SingleBurst key={burst.id} position={burst.position} color={burst.color} />
      ))}
    </group>
  );
};

const SingleBurst: React.FC<{ position: [number, number, number]; color: string }> = ({
  position,
  color,
}) => {
  const count = 18;
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const startRef = useRef<number | null>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const velocities = useMemo(() => {
    return Array.from({ length: count }, () => {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.random() * Math.PI * 0.7;
      const spd = 0.55 + Math.random() * 1.15;
      return new THREE.Vector3(
        Math.sin(phi) * Math.cos(theta) * spd,
        Math.cos(phi) * spd * 0.85 + 0.35,
        Math.sin(phi) * Math.sin(theta) * spd
      );
    });
  }, []);

  const { geo, mat } = useMemo(() => {
    return {
      geo: createPetalGeometry({
        length: 0.085,
        width: 0.058,
        cupDepth: 0.015,
        baseColor: color,
        midColor: color,
        tipColor: '#FFFDF8',
        segmentsU: 4,
        segmentsV: 4,
      }),
      mat: new THREE.MeshBasicMaterial({
        vertexColors: true,
        transparent: true,
        opacity: 0.92,
        depthWrite: false,
        side: THREE.DoubleSide,
      }),
    };
  }, [color]);

  useEffect(() => {
    return () => {
      geo.dispose();
      mat.dispose();
    };
  }, [geo, mat]);

  useFrame((state) => {
    if (!meshRef.current) return;
    if (startRef.current === null) startRef.current = state.clock.elapsedTime;
    const elapsed = state.clock.elapsedTime - startRef.current;
    const life = THREE.MathUtils.clamp(elapsed / 1.45, 0, 1);

    mat.opacity = Math.max(0, (1 - life) * 0.92);

    for (let i = 0; i < count; i++) {
      const v = velocities[i];
      const easeOut = 1 - Math.pow(1 - life, 2.4);
      dummy.position.set(
        position[0] + v.x * easeOut * 0.75,
        position[1] + v.y * easeOut * 0.65 - life * life * 0.38,
        position[2] + v.z * easeOut * 0.75
      );
      dummy.rotation.set(elapsed * 2 + i, elapsed * 1.7, i);
      dummy.scale.setScalar((1 - life * 0.65) * (0.7 + (i % 3) * 0.25));
      dummy.updateMatrix();
      meshRef.current.setMatrixAt(i, dummy.matrix);
    }
    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  return <instancedMesh ref={meshRef} args={[geo, mat, count]} frustumCulled={false} />;
};
