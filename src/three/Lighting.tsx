import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { AtmosphereMode, ChapterId } from '../config/experience';

interface LightingProps {
  chapter: ChapterId;
  atmosphere: AtmosphereMode;
  /** 0..1 smooth golden-hour-to-twilight progression in Chapter 07 */
  endingTwilight?: number;
  shadows?: boolean;
  reducedMotion?: boolean;
}

const SKY_VERTEX = `
  varying vec3 vWorldPos;
  void main() {
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const SKY_FRAGMENT = `
  uniform vec3 uTopColor;
  uniform vec3 uHorizonColor;
  uniform vec3 uBottomColor;
  uniform vec3 uSunDir;
  uniform vec3 uSunColor;
  uniform float uSunStrength;
  varying vec3 vWorldPos;

  void main() {
    vec3 dir = normalize(vWorldPos);
    float h = clamp(dir.y * 0.5 + 0.5, 0.0, 1.0);
    vec3 col = mix(uBottomColor, uHorizonColor, smoothstep(0.14, 0.52, h));
    col = mix(col, uTopColor, smoothstep(0.46, 0.92, h));

    float sunDot = max(dot(dir, normalize(uSunDir)), 0.0);
    float sunHalo = pow(sunDot, 7.0) * 0.34 * uSunStrength + pow(sunDot, 48.0) * 0.5 * uSunStrength;
    col += uSunColor * sunHalo;

    gl_FragColor = vec4(col, 1.0);
  }
`;

const SUNBEAM_VERTEX = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const SUNBEAM_FRAGMENT = `
  uniform vec3 uColor;
  uniform float uOpacity;
  uniform float uTime;
  varying vec2 vUv;
  void main() {
    float edgeFade = sin(vUv.x * 3.14159);
    float topFade = smoothstep(0.0, 0.85, vUv.y) * (1.0 - smoothstep(0.82, 1.0, vUv.y));
    float shimmer = 0.78 + 0.22 * sin(vUv.x * 9.0 + uTime * 0.45);
    float alpha = pow(edgeFade, 2.2) * topFade * shimmer * uOpacity;
    gl_FragColor = vec4(uColor, alpha);
  }
`;

/**
 * Generates a delicate glowing crescent moon canvas texture for twilight & evening mode.
 */
function createCrescentMoonTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, 256, 256);
    // Soft moonlight halo
    const halo = ctx.createRadialGradient(128, 128, 30, 128, 128, 122);
    halo.addColorStop(0, 'rgba(255, 244, 214, 0.42)');
    halo.addColorStop(0.5, 'rgba(232, 210, 165, 0.14)');
    halo.addColorStop(1, 'rgba(232, 210, 165, 0)');
    ctx.fillStyle = halo;
    ctx.fillRect(0, 0, 256, 256);

    // Crisp luminous crescent
    ctx.save();
    ctx.beginPath();
    ctx.arc(128, 128, 54, 0, Math.PI * 2);
    ctx.fillStyle = '#FFF6DE';
    ctx.fill();
    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath();
    ctx.arc(150, 114, 48, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export const Lighting: React.FC<LightingProps> = ({
  chapter,
  atmosphere,
  endingTwilight = 0,
  shadows = true,
  reducedMotion = false,
}) => {
  const { scene } = useThree();
  const dirLightRef = useRef<THREE.DirectionalLight>(null);
  const rimLightRef = useRef<THREE.DirectionalLight>(null);
  const hemiLightRef = useRef<THREE.HemisphereLight>(null);
  const fillLightRef = useRef<THREE.PointLight>(null);
  const moonRef = useRef<THREE.Mesh>(null);
  const starsRef = useRef<THREE.Points>(null);

  const skyMat = useMemo(() => {
    return new THREE.ShaderMaterial({
      vertexShader: SKY_VERTEX,
      fragmentShader: SKY_FRAGMENT,
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: {
        uTopColor: { value: new THREE.Color('#F5ECE1') },
        uHorizonColor: { value: new THREE.Color('#FFF9F1') },
        uBottomColor: { value: new THREE.Color('#EAE1D5') },
        uSunDir: { value: new THREE.Vector3(0.45, 0.6, -0.65) },
        uSunColor: { value: new THREE.Color('#FFE8C8') },
        uSunStrength: { value: 0.95 },
      },
    });
  }, []);

  const sunbeamMat = useMemo(() => {
    return new THREE.ShaderMaterial({
      vertexShader: SUNBEAM_VERTEX,
      fragmentShader: SUNBEAM_FRAGMENT,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      uniforms: {
        uColor: { value: new THREE.Color('#FFF1D6') },
        uOpacity: { value: 0.16 },
        uTime: { value: 0 },
      },
    });
  }, []);

  const moonTex = useMemo(() => createCrescentMoonTexture(), []);

  // Twinkling twilight starfield dome
  const { starsGeo, starsMat } = useMemo(() => {
    const count = 220;
    const pos = new Float32Array(count * 3);
    const sizes = new Float32Array(count);
    const phases = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.random() * Math.PI * 0.44;
      const r = 26 + Math.random() * 6;
      pos[i * 3] = Math.sin(phi) * Math.cos(theta) * r;
      pos[i * 3 + 1] = Math.cos(phi) * r * 0.72 + 2.5;
      pos[i * 3 + 2] = Math.sin(phi) * Math.sin(theta) * r - 4;
      sizes[i] = 1.0 + Math.random() * 2.2;
      phases[i] = Math.random() * Math.PI * 2;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
    geo.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));

    const mat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uOpacity: { value: 0 },
      },
      vertexShader: `
        attribute float aSize;
        attribute float aPhase;
        uniform float uTime;
        varying float vTwinkle;
        void main() {
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          gl_Position = projectionMatrix * mv;
          vTwinkle = 0.55 + 0.45 * sin(uTime * 1.9 + aPhase * 3.0);
          gl_PointSize = clamp(aSize * 4.5 * vTwinkle, 1.5, 8.0);
        }
      `,
      fragmentShader: `
        uniform float uOpacity;
        varying float vTwinkle;
        void main() {
          float d = length(gl_PointCoord - vec2(0.5));
          if (d > 0.5) discard;
          float core = pow(1.0 - d * 2.0, 2.2);
          gl_FragColor = vec4(vec3(1.0, 0.95, 0.85), core * vTwinkle * uOpacity);
        }
      `,
    });
    return { starsGeo: geo, starsMat: mat };
  }, []);

  useEffect(() => {
    return () => {
      skyMat.dispose();
      sunbeamMat.dispose();
      moonTex.dispose();
      starsGeo.dispose();
      starsMat.dispose();
    };
  }, [skyMat, sunbeamMat, moonTex, starsGeo, starsMat]);

  const targets = useMemo(() => {
    const isEnding = chapter === 6;
    const isEvening = atmosphere === 'evening';
    const tw = isEnding ? THREE.MathUtils.clamp(endingTwilight, 0, 1) : 0;

    // Night palette
    const nightTop = new THREE.Color('#131C28');
    const nightHor = new THREE.Color('#223041');
    const nightBot = new THREE.Color('#121B22');
    const nightFog = new THREE.Color('#1D2936');

    if (isEvening) {
      return {
        top: nightTop,
        horizon: nightHor,
        bottom: nightBot,
        fog: nightFog,
        sunColor: new THREE.Color('#E8D3A8'),
        sunStrength: 0.48,
        sunPos: new THREE.Vector3(-4.5, 7, -5.5),
        dirColor: new THREE.Color('#C9D8F2'),
        dirIntensity: 1.25,
        rimColor: new THREE.Color('#ECCF96'),
        rimIntensity: 1.65,
        hemiSky: new THREE.Color('#5C7390'),
        hemiGround: new THREE.Color('#1E2C26'),
        hemiIntensity: 1.0,
        fillColor: new THREE.Color('#E8C496'),
        fillIntensity: 1.9,
        beamOpacity: 0.05,
        nightFactor: 1.0,
      };
    }

    if (isEnding) {
      // Seamless cinematic golden-hour -> starry twilight progression
      const goldTop = new THREE.Color('#DFC0A8');
      const goldHor = new THREE.Color('#F7D9B7');
      const goldBot = new THREE.Color('#D9BCA0');
      const goldFog = new THREE.Color('#ECCFB1');

      return {
        top: goldTop.clone().lerp(nightTop, tw * 0.88),
        horizon: goldHor.clone().lerp(new THREE.Color('#3C3848'), tw * 0.82),
        bottom: goldBot.clone().lerp(nightBot, tw * 0.85),
        fog: goldFog.clone().lerp(new THREE.Color('#2B3140'), tw * 0.84),
        sunColor: new THREE.Color('#FFD18D').lerp(new THREE.Color('#EBD2A0'), tw),
        sunStrength: THREE.MathUtils.lerp(1.4, 0.52, tw),
        sunPos: new THREE.Vector3(5.5, THREE.MathUtils.lerp(3.0, 6.2, tw), -6.2),
        dirColor: new THREE.Color('#FFD6A0').lerp(new THREE.Color('#C8D6F0'), tw),
        dirIntensity: THREE.MathUtils.lerp(2.3, 1.35, tw),
        rimColor: new THREE.Color('#FFC67D').lerp(new THREE.Color('#EBD09B'), tw),
        rimIntensity: THREE.MathUtils.lerp(1.75, 1.55, tw),
        hemiSky: new THREE.Color('#FFEAD0').lerp(new THREE.Color('#5F728F'), tw),
        hemiGround: new THREE.Color('#8E806D').lerp(new THREE.Color('#23312A'), tw),
        hemiIntensity: THREE.MathUtils.lerp(1.25, 1.0, tw),
        fillColor: new THREE.Color('#F2BFC9').lerp(new THREE.Color('#E8C794'), tw),
        fillIntensity: THREE.MathUtils.lerp(1.15, 1.75, tw),
        beamOpacity: THREE.MathUtils.lerp(0.22, 0.05, tw),
        nightFactor: Math.max(0, (tw - 0.15) / 0.85),
      };
    }

    // Luxury perfume-campaign warm ivory morning sunlight
    return {
      top: new THREE.Color('#F4EAE0'),
      horizon: new THREE.Color('#FFF9F1'),
      bottom: new THREE.Color('#EAE0D3'),
      fog: new THREE.Color('#FAF2E7'),
      sunColor: new THREE.Color('#FFEED0'),
      sunStrength: 1.05,
      sunPos: new THREE.Vector3(4.6, 7.6, 4.0),
      dirColor: new THREE.Color('#FFF6E8'),
      dirIntensity: 2.15,
      rimColor: new THREE.Color('#F8DFBA'),
      rimIntensity: 1.35,
      hemiSky: new THREE.Color('#FFFDF8'),
      hemiGround: new THREE.Color('#A0AE98'),
      hemiIntensity: 1.35,
      fillColor: new THREE.Color('#F4CED9'),
      fillIntensity: 0.92,
      beamOpacity: chapter === 0 || chapter === 1 ? 0.16 : 0.09,
      nightFactor: 0.0,
    };
  }, [chapter, atmosphere, endingTwilight]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const k = 1 - Math.exp(-dt * 2.4);
    const t = state.clock.elapsedTime;

    skyMat.uniforms.uTopColor.value.lerp(targets.top, k);
    skyMat.uniforms.uHorizonColor.value.lerp(targets.horizon, k);
    skyMat.uniforms.uBottomColor.value.lerp(targets.bottom, k);
    skyMat.uniforms.uSunColor.value.lerp(targets.sunColor, k);
    skyMat.uniforms.uSunStrength.value = THREE.MathUtils.lerp(
      skyMat.uniforms.uSunStrength.value,
      targets.sunStrength,
      k
    );
    skyMat.uniforms.uSunDir.value.lerp(targets.sunPos.clone().normalize(), k);

    sunbeamMat.uniforms.uTime.value = reducedMotion ? 0 : t;
    sunbeamMat.uniforms.uOpacity.value = THREE.MathUtils.lerp(
      sunbeamMat.uniforms.uOpacity.value,
      targets.beamOpacity,
      k
    );

    starsMat.uniforms.uTime.value = reducedMotion ? 0 : t;
    starsMat.uniforms.uOpacity.value = THREE.MathUtils.lerp(
      starsMat.uniforms.uOpacity.value,
      targets.nightFactor * 0.92,
      k
    );
    if (starsRef.current) {
      starsRef.current.visible = starsMat.uniforms.uOpacity.value > 0.01;
    }

    if (moonRef.current) {
      const mMat = moonRef.current.material as THREE.MeshBasicMaterial;
      mMat.opacity = THREE.MathUtils.lerp(mMat.opacity, targets.nightFactor * 0.96, k);
      moonRef.current.visible = mMat.opacity > 0.01;
    }

    if (scene.fog && scene.fog instanceof THREE.FogExp2) {
      scene.fog.color.lerp(targets.fog, k);
    }

    if (dirLightRef.current) {
      dirLightRef.current.color.lerp(targets.dirColor, k);
      dirLightRef.current.intensity = THREE.MathUtils.lerp(
        dirLightRef.current.intensity,
        targets.dirIntensity,
        k
      );
      dirLightRef.current.position.lerp(targets.sunPos, k);
    }

    if (rimLightRef.current) {
      rimLightRef.current.color.lerp(targets.rimColor, k);
      rimLightRef.current.intensity = THREE.MathUtils.lerp(
        rimLightRef.current.intensity,
        targets.rimIntensity,
        k
      );
    }

    if (hemiLightRef.current) {
      hemiLightRef.current.color.lerp(targets.hemiSky, k);
      hemiLightRef.current.groundColor.lerp(targets.hemiGround, k);
      hemiLightRef.current.intensity = THREE.MathUtils.lerp(
        hemiLightRef.current.intensity,
        targets.hemiIntensity,
        k
      );
    }

    if (fillLightRef.current) {
      fillLightRef.current.color.lerp(targets.fillColor, k);
      fillLightRef.current.intensity = THREE.MathUtils.lerp(
        fillLightRef.current.intensity,
        targets.fillIntensity,
        k
      );
    }
  });

  return (
    <>
      <fogExp2 attach="fog" args={['#FAF2E7', 0.046]} />

      {/* Atmospheric gradient sky dome */}
      <mesh material={skyMat} scale={[44, 44, 44]} frustumCulled={false}>
        <sphereGeometry args={[1, 24, 16]} />
      </mesh>

      {/* Diagonal soft golden morning volumetric sunbeams */}
      <group position={[1.4, 2.2, -4.6]} rotation={[0, 0, -0.44]}>
        <mesh material={sunbeamMat} position={[-1.4, 0, 0]}>
          <planeGeometry args={[2.1, 10]} />
        </mesh>
        <mesh material={sunbeamMat} position={[0.9, 0.4, -0.4]}>
          <planeGeometry args={[1.6, 9.5]} />
        </mesh>
      </group>

      {/* Delicate glowing crescent moon for twilight / dreamy evening */}
      <mesh ref={moonRef} position={[-3.4, 3.65, -9.5]} visible={false}>
        <planeGeometry args={[2.1, 2.1]} />
        <meshBasicMaterial
          map={moonTex}
          transparent
          opacity={0}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      {/* Twinkling sky stars */}
      <points ref={starsRef} geometry={starsGeo} material={starsMat} visible={false} frustumCulled={false} />

      {/* Natural botanical illumination stack */}
      <hemisphereLight ref={hemiLightRef} args={['#FFFDF8', '#A0AE98', 1.35]} />

      <directionalLight
        ref={dirLightRef}
        position={[4.6, 7.6, 4.0]}
        intensity={2.15}
        color="#FFF6E8"
        castShadow={shadows}
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-near={1}
        shadow-camera-far={22}
        shadow-camera-left={-6}
        shadow-camera-right={6}
        shadow-camera-top={6}
        shadow-camera-bottom={-6}
        shadow-bias={-0.0004}
      />

      {/* Strong luminous backlight powering SSS petal translucency */}
      <directionalLight
        ref={rimLightRef}
        position={[-4.5, 4.4, -5.8]}
        intensity={1.35}
        color="#F8DFBA"
      />

      {/* Soft dusty-rose bounce fill */}
      <pointLight
        ref={fillLightRef}
        position={[-2.6, 2.2, 3.2]}
        intensity={0.92}
        distance={13}
        decay={2}
        color="#F4CED9"
      />
    </>
  );
};
