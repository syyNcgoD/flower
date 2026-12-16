import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { Flower } from '../three/Flower';
import { Butterfly } from '../three/Butterfly';
import { Foliage } from '../three/Foliage';
import { createSeamlessGroundMaterial } from '../three/PetalGeometry';

interface EndingSceneProps {
  active: boolean;
  endingTwilight: number;
  grassCount: number;
  reducedMotion: boolean;
}

/**
 * Hand-plotted delicate starlight constellation spelling "ATENA" across the twilight sky,
 * with whisper-thin connecting starlight threads and glowing golden stars.
 */
const STAR_CONSTELLATION = (() => {
  // Normalized letter coordinates for A - T - E - N - A
  const strokes: [number, number][][] = [
    // A
    [[-2.55, 1.55], [-2.22, 2.28], [-1.88, 1.55]],
    [[-2.42, 1.84], [-2.02, 1.84]],
    // T
    [[-1.52, 2.26], [-0.88, 2.26]],
    [[-1.2, 2.26], [-1.2, 1.55]],
    // E
    [[-0.45, 2.26], [-0.45, 1.55]],
    [[-0.45, 2.26], [0.08, 2.26]],
    [[-0.45, 1.9], [-0.02, 1.9]],
    [[-0.45, 1.55], [0.1, 1.55]],
    // N
    [[0.52, 1.55], [0.52, 2.26], [1.14, 1.55], [1.14, 2.26]],
    // A
    [[1.62, 1.55], [1.96, 2.28], [2.3, 1.55]],
    [[1.76, 1.84], [2.16, 1.84]],
  ];

  const lineVerts: number[] = [];
  const starSet = new Map<string, [number, number, number]>();

  strokes.forEach((stroke) => {
    for (let i = 0; i < stroke.length; i++) {
      const [x, y] = stroke[i];
      const key = `${x.toFixed(2)},${y.toFixed(2)}`;
      if (!starSet.has(key)) starSet.set(key, [x, y, -3.2]);
      if (i > 0) {
        const [px, py] = stroke[i - 1];
        lineVerts.push(px, py, -3.2, x, y, -3.2);
      }
    }
  });

  const starPositions = new Float32Array(starSet.size * 3);
  let idx = 0;
  starSet.forEach((p) => {
    starPositions[idx * 3] = p[0];
    starPositions[idx * 3 + 1] = p[1];
    starPositions[idx * 3 + 2] = p[2];
    idx++;
  });

  return {
    lineVerts: new Float32Array(lineVerts),
    starPositions,
  };
})();

export const EndingScene: React.FC<EndingSceneProps> = ({
  active,
  endingTwilight,
  grassCount,
  reducedMotion,
}) => {
  const groupRef = useRef<THREE.Group>(null);
  const visScale = useRef(active ? 1 : 0);
  const fireflyRef = useRef<THREE.Points>(null);

  const { groundMat, lineGeo, lineMat, starGeo, starMat, fireflyGeo, fireflyMat } = useMemo(() => {
    const gMat = createSeamlessGroundMaterial('#CFC3AE', '#DFC7A8');

    const lGeo = new THREE.BufferGeometry();
    lGeo.setAttribute('position', new THREE.BufferAttribute(STAR_CONSTELLATION.lineVerts, 3));
    const lMat = new THREE.LineBasicMaterial({
      color: '#F5E0AF',
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    const sGeo = new THREE.BufferGeometry();
    sGeo.setAttribute('position', new THREE.BufferAttribute(STAR_CONSTELLATION.starPositions, 3));
    const sMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uOpacity: { value: 0 },
      },
      vertexShader: `
        uniform float uTime;
        varying float vPulse;
        void main() {
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          gl_Position = projectionMatrix * mv;
          vPulse = 0.72 + 0.28 * sin(uTime * 2.4 + position.x * 3.1 + position.y * 2.2);
          gl_PointSize = clamp(24.0 * vPulse / max(1.0, -mv.z * 0.22), 6.0, 22.0);
        }
      `,
      fragmentShader: `
        uniform float uOpacity;
        varying float vPulse;
        void main() {
          vec2 c = gl_PointCoord - vec2(0.5);
          float d = length(c);
          if (d > 0.5) discard;
          float core = pow(1.0 - d * 2.0, 2.4);
          float cross = max(exp(-abs(c.x) * 26.0) * exp(-abs(c.y) * 5.0), exp(-abs(c.y) * 26.0) * exp(-abs(c.x) * 5.0));
          float glow = clamp(core + cross * 0.55, 0.0, 1.0);
          gl_FragColor = vec4(vec3(1.0, 0.94, 0.76), glow * vPulse * uOpacity);
        }
      `,
    });

    // Warm golden twilight fireflies drifting gracefully among the blooms
    const ffCount = 46;
    const ffPos = new Float32Array(ffCount * 3);
    const ffPhase = new Float32Array(ffCount);
    for (let i = 0; i < ffCount; i++) {
      ffPos[i * 3] = (Math.random() - 0.5) * 6.5;
      ffPos[i * 3 + 1] = -0.6 + Math.random() * 2.4;
      ffPos[i * 3 + 2] = (Math.random() - 0.5) * 3.8;
      ffPhase[i] = Math.random() * Math.PI * 2;
    }
    const fGeo = new THREE.BufferGeometry();
    fGeo.setAttribute('position', new THREE.BufferAttribute(ffPos, 3));
    fGeo.setAttribute('aPhase', new THREE.BufferAttribute(ffPhase, 1));

    const fMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uOpacity: { value: 0.45 },
      },
      vertexShader: `
        attribute float aPhase;
        uniform float uTime;
        varying float vGlow;
        void main() {
          vec3 p = position;
          p.x += sin(uTime * 0.55 + aPhase) * 0.35;
          p.y += cos(uTime * 0.72 + aPhase * 1.3) * 0.22;
          p.z += sin(uTime * 0.45 + aPhase * 0.8) * 0.28;
          vec4 mv = modelViewMatrix * vec4(p, 1.0);
          gl_Position = projectionMatrix * mv;
          vGlow = 0.35 + 0.65 * pow(0.5 + 0.5 * sin(uTime * 2.1 + aPhase * 3.0), 1.8);
          gl_PointSize = clamp((32.0 * vGlow) / max(1.0, -mv.z), 5.0, 24.0);
        }
      `,
      fragmentShader: `
        uniform float uOpacity;
        varying float vGlow;
        void main() {
          float d = length(gl_PointCoord - vec2(0.5));
          if (d > 0.5) discard;
          float halo = pow(1.0 - d * 2.0, 2.2);
          gl_FragColor = vec4(vec3(1.0, 0.89, 0.58), halo * vGlow * uOpacity);
        }
      `,
    });

    return {
      groundMat: gMat,
      lineGeo: lGeo,
      lineMat: lMat,
      starGeo: sGeo,
      starMat: sMat,
      fireflyGeo: fGeo,
      fireflyMat: fMat,
    };
  }, []);

  useEffect(() => {
    return () => {
      groundMat.dispose();
      lineGeo.dispose();
      lineMat.dispose();
      starGeo.dispose();
      starMat.dispose();
      fireflyGeo.dispose();
      fireflyMat.dispose();
    };
  }, [groundMat, lineGeo, lineMat, starGeo, starMat, fireflyGeo, fireflyMat]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const target = active ? 1 : 0;
    visScale.current = THREE.MathUtils.lerp(visScale.current, target, 1 - Math.exp(-dt * 6.5));
    if (groupRef.current) {
      const show = visScale.current > 0.03;
      groupRef.current.visible = show;
      if (show) groupRef.current.scale.setScalar(visScale.current);
    }

    // Smoothly darken ground mist & awaken starry ATENA constellation + glowing fireflies
    const tw = THREE.MathUtils.clamp(endingTwilight, 0, 1);
    groundMat.uniforms.uInnerColor.value
      .set('#CFC3AE')
      .lerp(new THREE.Color('#222F2C'), tw * 0.88);
    groundMat.uniforms.uOuterColor.value
      .set('#DFC7A8')
      .lerp(new THREE.Color('#1B2531'), tw * 0.88);

    const starStrength = THREE.MathUtils.smoothstep(tw, 0.18, 0.85);
    lineMat.opacity = starStrength * 0.34;
    starMat.uniforms.uTime.value = reducedMotion ? 0 : t;
    starMat.uniforms.uOpacity.value = starStrength * 0.96;

    fireflyMat.uniforms.uTime.value = reducedMotion ? 0 : t;
    fireflyMat.uniforms.uOpacity.value = THREE.MathUtils.lerp(0.35, 0.95, tw);
  });

  return (
    <group ref={groupRef}>
      {/* Seamless misty golden-hour -> moonlit meadow floor */}
      <mesh position={[0, -0.98, -0.25]} rotation={[-Math.PI / 2, 0, 0]} material={groundMat}>
        <circleGeometry args={[8.8, 48]} />
      </mesh>

      <Foliage count={grassCount} radius={5.2} center={[0, -0.96, -0.2]} reducedMotion={reducedMotion} />

      {/* Delicate starry "ATENA" constellation emerging in twilight */}
      <lineSegments geometry={lineGeo} material={lineMat} frustumCulled={false} />
      <points geometry={starGeo} material={starMat} frustumCulled={false} />

      {/* Warm golden drifting twilight fireflies */}
      <points ref={fireflyRef} geometry={fireflyGeo} material={fireflyMat} frustumCulled={false} />

      {/* Rich golden-hour / moonlit botanical meadow */}
      <Flower species="rose" position={[-1.95, -0.92, 0.45]} headTilt={[0.34, 0.1, 0]} scale={1.24} stemHeight={1.32} color="#F4C4D3" accentColor="#CE7B97" windStrength={0.68} windPhase={0.3} reducedMotion={reducedMotion} />
      <Flower species="tulip" position={[-1.15, -0.94, 0.85]} headTilt={[0.28, 0, 0]} scale={1.08} stemHeight={1.2} color="#FFF8EE" accentColor="#ECC6B8" windStrength={0.62} windPhase={1.1} reducedMotion={reducedMotion} />
      <Flower species="lavender" position={[-0.35, -0.92, -0.55]} scale={1.18} stemHeight={1.5} windStrength={0.72} windPhase={1.9} reducedMotion={reducedMotion} />
      <Flower species="daisy" position={[0.12, -0.95, 1.05]} headTilt={[0.42, 0, 0]} scale={0.96} stemHeight={0.96} windStrength={0.62} windPhase={2.5} reducedMotion={reducedMotion} />
      <Flower species="peony" position={[1.18, -0.9, 0.35]} headTilt={[0.34, -0.1, 0]} scale={1.26} stemHeight={1.34} color="#F8D4E0" accentColor="#D586A1" windStrength={0.68} windPhase={3.2} reducedMotion={reducedMotion} />
      <Flower species="tulip" position={[1.95, -0.92, 0.72]} headTilt={[0.28, 0, 0]} scale={1.1} stemHeight={1.24} color="#F3C4D3" accentColor="#D1839C" windStrength={0.62} windPhase={3.9} reducedMotion={reducedMotion} />
      <Flower species="eucalyptus" position={[-2.55, -0.94, -0.45]} scale={1.2} stemHeight={1.56} windStrength={0.72} windPhase={4.4} reducedMotion={reducedMotion} />
      <Flower species="eucalyptus" position={[2.55, -0.94, -0.45]} scale={1.2} stemHeight={1.56} windStrength={0.72} windPhase={5.1} reducedMotion={reducedMotion} />
      <Flower species="lavender" position={[0.68, -0.92, -0.85]} scale={1.15} stemHeight={1.48} windStrength={0.72} windPhase={2.8} reducedMotion={reducedMotion} />
      <Flower species="gypsophila" position={[-0.65, -0.95, 0.45]} scale={0.95} stemHeight={1.08} windStrength={0.85} windPhase={1.5} reducedMotion={reducedMotion} />

      {/* Settled peaceful butterflies & one drifting twilight butterfly */}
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
        center={[0.0, 1.48, -0.55]}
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
