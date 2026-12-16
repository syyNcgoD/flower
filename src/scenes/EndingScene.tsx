import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { Flower } from '../three/Flower';
import { Butterfly } from '../three/Butterfly';
import { Foliage } from '../three/Foliage';
import { createTerrainGeometry, getMeadowGroundTexture } from '../three/PetalGeometry';

interface EndingSceneProps {
  active: boolean;
  endingTwilight: number;
  grassCount: number;
  reducedMotion: boolean;
}

const STAR_CONSTELLATION = (() => {
  const strokes: [number, number][][] = [
    [[-2.55, 1.6], [-2.22, 2.32], [-1.88, 1.6]],
    [[-2.42, 1.88], [-2.02, 1.88]],
    [[-1.52, 2.3], [-0.88, 2.3]],
    [[-1.2, 2.3], [-1.2, 1.6]],
    [[-0.45, 2.3], [-0.45, 1.6]],
    [[-0.45, 2.3], [0.08, 2.3]],
    [[-0.45, 1.94], [-0.02, 1.94]],
    [[-0.45, 1.6], [0.1, 1.6]],
    [[0.52, 1.6], [0.52, 2.3], [1.14, 1.6], [1.14, 2.3]],
    [[1.62, 1.6], [1.96, 2.32], [2.3, 1.6]],
    [[1.76, 1.88], [2.16, 1.88]],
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

  const { terrainGeo, terrainMat, lineGeo, lineMat, starGeo, starMat, fireflyGeo, fireflyMat } = useMemo(() => {
    const tGeo = createTerrainGeometry(9.4, 0.32);
    const tTex = getMeadowGroundTexture(false);
    const tMat = new THREE.MeshStandardMaterial({
      map: tTex,
      color: '#B8B89F',
      roughness: 0.94,
      metalness: 0,
    });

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

    const ffCount = 46;
    const ffPos = new Float32Array(ffCount * 3);
    const ffPhase = new Float32Array(ffCount);
    for (let i = 0; i < ffCount; i++) {
      ffPos[i * 3] = (Math.random() - 0.5) * 6.5;
      ffPos[i * 3 + 1] = -0.55 + Math.random() * 2.3;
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
      terrainGeo: tGeo,
      terrainMat: tMat,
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
      terrainGeo.dispose();
      terrainMat.dispose();
      lineGeo.dispose();
      lineMat.dispose();
      starGeo.dispose();
      starMat.dispose();
      fireflyGeo.dispose();
      fireflyMat.dispose();
    };
  }, [terrainGeo, terrainMat, lineGeo, lineMat, starGeo, starMat, fireflyGeo, fireflyMat]);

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

    const tw = THREE.MathUtils.clamp(endingTwilight, 0, 1);
    terrainMat.color.set('#B8B89F').lerp(new THREE.Color('#3C4E46'), tw * 0.85);

    const starStrength = THREE.MathUtils.smoothstep(tw, 0.16, 0.84);
    lineMat.opacity = starStrength * 0.36;
    starMat.uniforms.uTime.value = reducedMotion ? 0 : t;
    starMat.uniforms.uOpacity.value = starStrength * 0.96;

    fireflyMat.uniforms.uTime.value = reducedMotion ? 0 : t;
    fireflyMat.uniforms.uOpacity.value = THREE.MathUtils.lerp(0.35, 0.95, tw);
  });

  return (
    <group ref={groupRef}>
      <mesh
        geometry={terrainGeo}
        material={terrainMat}
        position={[0, -1.04, -0.4]}
        rotation={[-Math.PI / 2, 0, 0]}
        receiveShadow
      />

      <Foliage count={grassCount} radius={5.2} center={[0, -0.92, -0.2]} reducedMotion={reducedMotion} />

      <lineSegments geometry={lineGeo} material={lineMat} frustumCulled={false} />
      <points geometry={starGeo} material={starMat} frustumCulled={false} />
      <points geometry={fireflyGeo} material={fireflyMat} frustumCulled={false} />

      <Flower species="rose" position={[-1.92, -0.88, 0.45]} headTilt={[0.32, 0.1, 0]} scale={1.12} stemHeight={1.26} color="#EBA9BE" accentColor="#B85C7B" windStrength={0.65} windPhase={0.3} reducedMotion={reducedMotion} />
      <Flower species="tulip" position={[-1.12, -0.9, 0.82]} headTilt={[0.26, 0, 0]} scale={1.0} stemHeight={1.16} color="#FBF3E8" accentColor="#DF9EB2" windStrength={0.6} windPhase={1.1} reducedMotion={reducedMotion} />
      <Flower species="lavender" position={[-0.38, -0.88, -0.55]} scale={1.12} stemHeight={1.46} windStrength={0.7} windPhase={1.9} reducedMotion={reducedMotion} />
      <Flower species="daisy" position={[0.1, -0.92, 1.02]} headTilt={[0.4, 0, 0]} scale={0.9} stemHeight={0.92} windStrength={0.6} windPhase={2.5} reducedMotion={reducedMotion} />
      <Flower species="peony" position={[1.18, -0.86, 0.35]} headTilt={[0.32, -0.1, 0]} scale={1.14} stemHeight={1.28} color="#F0B9CB" accentColor="#C26A88" windStrength={0.65} windPhase={3.2} reducedMotion={reducedMotion} />
      <Flower species="tulip" position={[1.92, -0.88, 0.72]} headTilt={[0.26, 0, 0]} scale={1.02} stemHeight={1.2} color="#EBB2C4" accentColor="#C46E8A" windStrength={0.6} windPhase={3.9} reducedMotion={reducedMotion} />
      <Flower species="eucalyptus" position={[-2.52, -0.92, -0.45]} scale={1.15} stemHeight={1.52} windStrength={0.7} windPhase={4.4} reducedMotion={reducedMotion} />
      <Flower species="eucalyptus" position={[2.52, -0.92, -0.45]} scale={1.15} stemHeight={1.52} windStrength={0.7} windPhase={5.1} reducedMotion={reducedMotion} />
      <Flower species="lavender" position={[0.68, -0.88, -0.85]} scale={1.1} stemHeight={1.44} windStrength={0.7} windPhase={2.8} reducedMotion={reducedMotion} />
      <Flower species="gypsophila" position={[-0.65, -0.9, 0.42]} scale={0.9} stemHeight={1.04} windStrength={0.82} windPhase={1.5} reducedMotion={reducedMotion} />

      <Butterfly
        center={[-1.88, 0.48, 0.48]}
        settled
        settledPosition={[-1.86, 0.48, 0.52]}
        scale={0.56}
        phase={0.4}
        primaryColor="#F0BED0"
        accentColor="#D4BC8B"
        reducedMotion={reducedMotion}
        visible={active}
      />
      <Butterfly
        center={[1.22, 0.52, 0.42]}
        settled
        settledPosition={[1.2, 0.52, 0.42]}
        scale={0.54}
        phase={2.2}
        primaryColor="#D8CEF2"
        accentColor="#D4BC8B"
        reducedMotion={reducedMotion}
        visible={active}
      />
      <Butterfly
        center={[0.0, 1.38, -0.55]}
        orbitRadius={[1.55, 0.24, 0.85]}
        speed={0.32}
        phase={1.6}
        scale={0.5}
        primaryColor="#FAF0E2"
        accentColor="#DFBC82"
        reducedMotion={reducedMotion}
        visible={active}
      />
    </group>
  );
};
