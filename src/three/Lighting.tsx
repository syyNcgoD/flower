import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { AtmosphereMode, ChapterId } from '../config/experience';
import { SeasonId, TimeOfDayMode } from '../config/universe';

interface LightingProps {
  chapter: ChapterId;
  atmosphere: AtmosphereMode;
  season?: SeasonId;
  timeMode?: TimeOfDayMode;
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
    vec3 col = mix(uBottomColor, uHorizonColor, smoothstep(0.14, 0.5, h));
    col = mix(col, uTopColor, smoothstep(0.45, 0.92, h));

    float sunDot = max(dot(dir, normalize(uSunDir)), 0.0);
    float sunHalo = pow(sunDot, 7.0) * 0.24 * uSunStrength + pow(sunDot, 42.0) * 0.36 * uSunStrength;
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
    float shimmer = 0.82 + 0.18 * sin(vUv.x * 8.0 + uTime * 0.4);
    float alpha = pow(edgeFade, 2.2) * topFade * shimmer * uOpacity;
    gl_FragColor = vec4(uColor, alpha);
  }
`;

function createCrescentMoonTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, 256, 256);
    const halo = ctx.createRadialGradient(128, 128, 30, 128, 128, 122);
    halo.addColorStop(0, 'rgba(255, 244, 214, 0.42)');
    halo.addColorStop(0.5, 'rgba(232, 210, 165, 0.14)');
    halo.addColorStop(1, 'rgba(232, 210, 165, 0)');
    ctx.fillStyle = halo;
    ctx.fillRect(0, 0, 256, 256);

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

/**
 * Calibrated, per-chapter cinematic lighting rig:
 * - Distinct atmosphere, light direction, contrast, and sky palette for every single chapter.
 * - Restrained PBR intensities so rose, peony, tulip, and ivory petals preserve velvety shading & veining.
 */
export const Lighting: React.FC<LightingProps> = ({
  chapter,
  atmosphere,
  season = 'spring',
  timeMode = 'day',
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
        uTopColor: { value: new THREE.Color('#EAE6DF') },
        uHorizonColor: { value: new THREE.Color('#F8F2E8') },
        uBottomColor: { value: new THREE.Color('#D3DACD') },
        uSunDir: { value: new THREE.Vector3(0.45, 0.55, -0.6) },
        uSunColor: { value: new THREE.Color('#FFE8C8') },
        uSunStrength: { value: 0.75 },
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
        uColor: { value: new THREE.Color('#FFF0D4') },
        uOpacity: { value: 0.14 },
        uTime: { value: 0 },
      },
    });
  }, []);

  const moonTex = useMemo(() => createCrescentMoonTexture(), []);

  const { starsGeo, starsMat } = useMemo(() => {
    const count = 240;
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
    const isEvening = atmosphere === 'evening' || timeMode === 'night';
    const isSunsetMode = !isEvening && timeMode === 'sunset';
    const nightTop = new THREE.Color('#101924');
    const nightHor = new THREE.Color('#1E2C3C');
    const nightBot = new THREE.Color('#111A21');
    const nightFog = new THREE.Color('#1A2633');

    // Seasonal gentle atmospheric tint (Spring blush, Summer sun, Autumn amber, Winter frost)
    const seasonTint =
      season === 'autumn'
        ? new THREE.Color('#F0C89B')
        : season === 'winter'
          ? new THREE.Color('#DCE7F4')
          : season === 'summer'
            ? new THREE.Color('#FFF0C8')
            : new THREE.Color('#FBE9EE');

    const applySeasonAndSunset = <T extends {
      top: THREE.Color;
      horizon: THREE.Color;
      bottom: THREE.Color;
      fog: THREE.Color;
      sunColor: THREE.Color;
      sunStrength: number;
      sunPos: THREE.Vector3;
      dirColor: THREE.Color;
      dirIntensity: number;
      rimColor: THREE.Color;
      rimIntensity: number;
      hemiSky: THREE.Color;
      hemiGround: THREE.Color;
      hemiIntensity: number;
      fillColor: THREE.Color;
      fillIntensity: number;
      beamOpacity: number;
      nightFactor: number;
    }>(base: T): T => {
      if (isEvening) return base;
      const out = {
        ...base,
        top: base.top.clone().lerp(seasonTint, 0.14),
        horizon: base.horizon.clone().lerp(seasonTint, 0.1),
        fog: base.fog.clone().lerp(seasonTint, 0.12),
        dirColor: base.dirColor.clone().lerp(seasonTint, 0.18),
      };
      if (isSunsetMode) {
        out.top.lerp(new THREE.Color('#D3A294'), 0.55);
        out.horizon.lerp(new THREE.Color('#F3C49A'), 0.55);
        out.fog.lerp(new THREE.Color('#E8BA94'), 0.5);
        out.dirColor.lerp(new THREE.Color('#FFC68A'), 0.6);
        out.sunColor = new THREE.Color('#FFC278');
        out.sunStrength = Math.max(out.sunStrength, 1.05);
      }
      return out;
    };

    // Global Evening Mode override (Easter Egg C or Night TimeMode)
    if (isEvening) {
      return {
        top: nightTop,
        horizon: nightHor,
        bottom: nightBot,
        fog: nightFog,
        sunColor: new THREE.Color('#E8D3A8'),
        sunStrength: 0.42,
        sunPos: new THREE.Vector3(-4.5, 6.8, -5.2),
        dirColor: new THREE.Color('#C4D6F2'),
        dirIntensity: 1.05,
        rimColor: new THREE.Color('#ECCB92'),
        rimIntensity: 1.15,
        hemiSky: new THREE.Color('#536B88'),
        hemiGround: new THREE.Color('#1B2A24'),
        hemiIntensity: 0.72,
        fillColor: new THREE.Color('#E0BE8E'),
        fillIntensity: 1.15,
        beamOpacity: 0.04,
        nightFactor: 1.0,
      };
    }

    // Distinct per-chapter cinematic atmosphere & lighting direction
    switch (chapter) {
      case 0:
        // Ch 01: Crisp Morning Conservatory Macro Light (soft pearl ivory & pale sage mist)
        return applySeasonAndSunset({
          top: new THREE.Color('#E9E4DC'),
          horizon: new THREE.Color('#F8F2E8'),
          bottom: new THREE.Color('#D2DACD'),
          fog: new THREE.Color('#EFE9DF'),
          sunColor: new THREE.Color('#FFE8C4'),
          sunStrength: 0.8,
          sunPos: new THREE.Vector3(4.8, 6.8, 3.6),
          dirColor: new THREE.Color('#FFF3E0'),
          dirIntensity: 1.42,
          rimColor: new THREE.Color('#F4D6AC'),
          rimIntensity: 0.82,
          hemiSky: new THREE.Color('#FAF6F0'),
          hemiGround: new THREE.Color('#6F836C'),
          hemiIntensity: 0.74,
          fillColor: new THREE.Color('#EBBAC9'),
          fillIntensity: 0.42,
          beamOpacity: 0.16,
          nightFactor: 0,
        });

      case 1:
        // Ch 02: Airy Sunlit Secret Garden (soft cool sage-blue morning sky over sunlit meadow)
        return applySeasonAndSunset({
          top: new THREE.Color('#D5E0DA'),
          horizon: new THREE.Color('#F2EEE4'),
          bottom: new THREE.Color('#B9C8B4'),
          fog: new THREE.Color('#E5E8DE'),
          sunColor: new THREE.Color('#FFF0CC'),
          sunStrength: 0.9,
          sunPos: new THREE.Vector3(5.6, 7.8, 3.2),
          dirColor: new THREE.Color('#FFF5E2'),
          dirIntensity: 1.48,
          rimColor: new THREE.Color('#F6DCB6'),
          rimIntensity: 0.85,
          hemiSky: new THREE.Color('#EEF4F0'),
          hemiGround: new THREE.Color('#5E755A'),
          hemiIntensity: 0.76,
          fillColor: new THREE.Color('#F0C8D4'),
          fillIntensity: 0.36,
          beamOpacity: 0.14,
          nightFactor: 0,
        });

      case 2:
        // Ch 03: Intimate Botanical Glade Clearing (warm dappled champagne-sage shade)
        return applySeasonAndSunset({
          top: new THREE.Color('#DFE2D8'),
          horizon: new THREE.Color('#F4EFE4'),
          bottom: new THREE.Color('#C1CEB9'),
          fog: new THREE.Color('#E8E8DE'),
          sunColor: new THREE.Color('#FFEAC6'),
          sunStrength: 0.75,
          sunPos: new THREE.Vector3(-4.2, 7.2, 4.4),
          dirColor: new THREE.Color('#FFF4E2'),
          dirIntensity: 1.38,
          rimColor: new THREE.Color('#F3D4A8'),
          rimIntensity: 0.84,
          hemiSky: new THREE.Color('#F5F4EE'),
          hemiGround: new THREE.Color('#667D63'),
          hemiIntensity: 0.72,
          fillColor: new THREE.Color('#E5C4D4'),
          fillIntensity: 0.38,
          beamOpacity: 0.1,
          nightFactor: 0,
        });

      case 3:
        // Ch 04: Couture Parisian Floral Studio (refined gallery alabaster & warm stone contrast)
        return applySeasonAndSunset({
          top: new THREE.Color('#DED5CB'),
          horizon: new THREE.Color('#F3ECE2'),
          bottom: new THREE.Color('#CFC4B7'),
          fog: new THREE.Color('#EAE2D8'),
          sunColor: new THREE.Color('#FFF2DC'),
          sunStrength: 0.55,
          sunPos: new THREE.Vector3(4.2, 6.2, 5.2),
          dirColor: new THREE.Color('#FFF7EA'),
          dirIntensity: 1.42,
          rimColor: new THREE.Color('#F5D7AC'),
          rimIntensity: 0.92,
          hemiSky: new THREE.Color('#FAF6F0'),
          hemiGround: new THREE.Color('#7C7268'),
          hemiIntensity: 0.68,
          fillColor: new THREE.Color('#E6C4D0'),
          fillIntensity: 0.44,
          beamOpacity: 0.05,
          nightFactor: 0,
        });

      case 4:
        // Ch 05: Atmospheric Botanical Gallery for Floral ATENA Sculpture
        // Deep velvety botanical emerald-slate backdrop so blush, rose, lavender & ivory petals POP!
        return {
          top: new THREE.Color('#1D2927'),
          horizon: new THREE.Color('#2F3F3C'),
          bottom: new THREE.Color('#192422'),
          fog: new THREE.Color('#273533'),
          sunColor: new THREE.Color('#F2D4A0'),
          sunStrength: 0.4,
          sunPos: new THREE.Vector3(3.6, 5.5, 5.8),
          dirColor: new THREE.Color('#FFF4E4'),
          dirIntensity: 1.62,
          rimColor: new THREE.Color('#F0C9A0'),
          rimIntensity: 1.05,
          hemiSky: new THREE.Color('#8BA09A'),
          hemiGround: new THREE.Color('#212E2B'),
          hemiIntensity: 0.78,
          fillColor: new THREE.Color('#EAB8C8'),
          fillIntensity: 0.85,
          beamOpacity: 0.06,
          nightFactor: 0.25,
        };

      case 5:
        // Ch 06: Warm Sunlit Stationery Desk (rich travertine & linen editorial shadows)
        return applySeasonAndSunset({
          top: new THREE.Color('#E3DAD0'),
          horizon: new THREE.Color('#F4EDE3'),
          bottom: new THREE.Color('#D2C7B9'),
          fog: new THREE.Color('#EAE2D7'),
          sunColor: new THREE.Color('#FFE8C4'),
          sunStrength: 0.65,
          sunPos: new THREE.Vector3(-5.2, 6.4, 3.8),
          dirColor: new THREE.Color('#FFF2DF'),
          dirIntensity: 1.46,
          rimColor: new THREE.Color('#F2D6AE'),
          rimIntensity: 0.72,
          hemiSky: new THREE.Color('#F8F2EA'),
          hemiGround: new THREE.Color('#847768'),
          hemiIntensity: 0.72,
          fillColor: new THREE.Color('#E8C5B8'),
          fillIntensity: 0.36,
          beamOpacity: 0.09,
          nightFactor: 0,
        });

      case 6:
      default: {
        // Ch 07: Golden-Hour Sunset evolving seamlessly into Starry Midnight Garden
        const tw = THREE.MathUtils.clamp(endingTwilight, 0, 1);
        const goldTop = new THREE.Color('#CCA994');
        const goldHor = new THREE.Color('#F0CBA8');
        const goldBot = new THREE.Color('#B89C84');
        const goldFog = new THREE.Color('#DFBE9E');

        return {
          top: goldTop.clone().lerp(nightTop, tw * 0.9),
          horizon: goldHor.clone().lerp(new THREE.Color('#2C3344'), tw * 0.86),
          bottom: goldBot.clone().lerp(nightBot, tw * 0.88),
          fog: goldFog.clone().lerp(new THREE.Color('#212A38'), tw * 0.86),
          sunColor: new THREE.Color('#FFCA80').lerp(new THREE.Color('#EBD2A0'), tw),
          sunStrength: THREE.MathUtils.lerp(1.15, 0.42, tw),
          sunPos: new THREE.Vector3(5.5, THREE.MathUtils.lerp(2.8, 6.4, tw), -6.0),
          dirColor: new THREE.Color('#FFD096').lerp(new THREE.Color('#C4D4F0'), tw),
          dirIntensity: THREE.MathUtils.lerp(1.55, 1.05, tw),
          rimColor: new THREE.Color('#FFBE74').lerp(new THREE.Color('#EBD09B'), tw),
          rimIntensity: THREE.MathUtils.lerp(1.15, 1.12, tw),
          hemiSky: new THREE.Color('#FADEC0').lerp(new THREE.Color('#536B88'), tw),
          hemiGround: new THREE.Color('#6F6655').lerp(new THREE.Color('#1B2A24'), tw),
          hemiIntensity: THREE.MathUtils.lerp(0.76, 0.72, tw),
          fillColor: new THREE.Color('#E8B4BE').lerp(new THREE.Color('#E0BE8E'), tw),
          fillIntensity: THREE.MathUtils.lerp(0.55, 1.15, tw),
          beamOpacity: THREE.MathUtils.lerp(0.18, 0.04, tw),
          nightFactor: Math.max(0, (tw - 0.12) / 0.88),
        };
      }
    }
  }, [chapter, atmosphere, season, timeMode, endingTwilight]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const k = 1 - Math.exp(-dt * 2.5);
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
      mMat.opacity = THREE.MathUtils.lerp(mMat.opacity, targets.nightFactor * 0.95, k);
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
      <fogExp2 attach="fog" args={['#EFE9DF', 0.044]} />

      <mesh material={skyMat} scale={[44, 44, 44]} frustumCulled={false}>
        <sphereGeometry args={[1, 24, 16]} />
      </mesh>

      <group position={[1.4, 2.2, -4.6]} rotation={[0, 0, -0.44]}>
        <mesh material={sunbeamMat} position={[-1.4, 0, 0]}>
          <planeGeometry args={[2.1, 10]} />
        </mesh>
        <mesh material={sunbeamMat} position={[0.9, 0.4, -0.4]}>
          <planeGeometry args={[1.6, 9.5]} />
        </mesh>
      </group>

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

      <points ref={starsRef} geometry={starsGeo} material={starsMat} visible={false} frustumCulled={false} />

      <hemisphereLight ref={hemiLightRef} args={['#FAF6F0', '#6F836C', 0.74]} />

      <directionalLight
        ref={dirLightRef}
        position={[4.8, 6.8, 3.6]}
        intensity={1.42}
        color="#FFF3E0"
        castShadow={shadows}
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-near={1}
        shadow-camera-far={24}
        shadow-camera-left={-6.5}
        shadow-camera-right={6.5}
        shadow-camera-top={6.5}
        shadow-camera-bottom={-6.5}
        shadow-bias={-0.0004}
      />

      <directionalLight
        ref={rimLightRef}
        position={[-4.5, 4.4, -5.8]}
        intensity={0.82}
        color="#F4D6AC"
      />

      <pointLight
        ref={fillLightRef}
        position={[-2.4, 2.2, 3.4]}
        intensity={0.42}
        distance={13}
        decay={2}
        color="#EBBAC9"
      />
    </>
  );
};
