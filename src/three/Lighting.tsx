import React, { useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { AtmosphereMode, ChapterId } from '../config/experience';

interface LightingProps {
  chapter: ChapterId;
  atmosphere: AtmosphereMode;
  shadows?: boolean;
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
    vec3 col = mix(uBottomColor, uHorizonColor, smoothstep(0.15, 0.52, h));
    col = mix(col, uTopColor, smoothstep(0.48, 0.92, h));

    float sunDot = max(dot(dir, normalize(uSunDir)), 0.0);
    float sunGlow = pow(sunDot, 10.0) * 0.32 * uSunStrength + pow(sunDot, 64.0) * 0.45 * uSunStrength;
    col += uSunColor * sunGlow;

    gl_FragColor = vec4(col, 1.0);
  }
`;

export const Lighting: React.FC<LightingProps> = ({ chapter, atmosphere, shadows = true }) => {
  const { scene } = useThree();
  const dirLightRef = useRef<THREE.DirectionalLight>(null);
  const rimLightRef = useRef<THREE.DirectionalLight>(null);
  const hemiLightRef = useRef<THREE.HemisphereLight>(null);
  const fillLightRef = useRef<THREE.PointLight>(null);

  const skyMat = useMemo(() => {
    return new THREE.ShaderMaterial({
      vertexShader: SKY_VERTEX,
      fragmentShader: SKY_FRAGMENT,
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: {
        uTopColor: { value: new THREE.Color('#FAF1E5') },
        uHorizonColor: { value: new THREE.Color('#FFF9F1') },
        uBottomColor: { value: new THREE.Color('#EDE4D7') },
        uSunDir: { value: new THREE.Vector3(0.45, 0.6, -0.65) },
        uSunColor: { value: new THREE.Color('#FFE8C8') },
        uSunStrength: { value: 0.9 },
      },
    });
  }, []);

  const targets = useMemo(() => {
    const isGolden = chapter === 6;
    const isEvening = atmosphere === 'evening';

    if (isEvening) {
      return {
        top: new THREE.Color('#16202A'),
        horizon: new THREE.Color(isGolden ? '#2B3240' : '#24313D'),
        bottom: new THREE.Color('#141D22'),
        fog: new THREE.Color(isGolden ? '#252D38' : '#202C36'),
        sunColor: new THREE.Color('#E8D3A8'),
        sunStrength: 0.55,
        sunPos: new THREE.Vector3(-4, 7, -5),
        dirColor: new THREE.Color('#CBD8F0'),
        dirIntensity: 1.15,
        rimColor: new THREE.Color('#E6C994'),
        rimIntensity: 1.45,
        hemiSky: new THREE.Color('#5A6E88'),
        hemiGround: new THREE.Color('#1E2A24'),
        hemiIntensity: 0.95,
        fillColor: new THREE.Color('#E8C794'),
        fillIntensity: 1.8,
      };
    }

    if (isGolden) {
      return {
        top: new THREE.Color('#E8D0B8'),
        horizon: new THREE.Color('#F8DFC0'),
        bottom: new THREE.Color('#DFC4A6'),
        fog: new THREE.Color('#F2D9BC'),
        sunColor: new THREE.Color('#FFD79A'),
        sunStrength: 1.35,
        sunPos: new THREE.Vector3(5.5, 3.2, -6.0),
        dirColor: new THREE.Color('#FFD9A8'),
        dirIntensity: 2.35,
        rimColor: new THREE.Color('#FFCA86'),
        rimIntensity: 1.7,
        hemiSky: new THREE.Color('#FFEBD2'),
        hemiGround: new THREE.Color('#8E826E'),
        hemiIntensity: 1.25,
        fillColor: new THREE.Color('#F2C2CF'),
        fillIntensity: 1.1,
      };
    }

    // Warm ivory perfume-editorial daylight
    return {
      top: new THREE.Color('#F5ECE1'),
      horizon: new THREE.Color('#FFF9F1'),
      bottom: new THREE.Color('#EAE1D5'),
      fog: new THREE.Color('#FBF3E8'),
      sunColor: new THREE.Color('#FFF0D4'),
      sunStrength: 0.95,
      sunPos: new THREE.Vector3(4.5, 7.5, 4.2),
      dirColor: new THREE.Color('#FFF7EA'),
      dirIntensity: 2.1,
      rimColor: new THREE.Color('#F5DFC0'),
      rimIntensity: 1.15,
      hemiSky: new THREE.Color('#FFFDF9'),
      hemiGround: new THREE.Color('#A8B4A0'),
      hemiIntensity: 1.4,
      fillColor: new THREE.Color('#F3D3DD'),
      fillIntensity: 0.85,
    };
  }, [chapter, atmosphere]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const k = 1 - Math.exp(-dt * 2.4);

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
      <fogExp2 attach="fog" args={['#FBF3E8', 0.048]} />

      {/* Atmospheric gradient sky dome */}
      <mesh material={skyMat} scale={[42, 42, 42]} frustumCulled={false}>
        <sphereGeometry args={[1, 24, 16]} />
      </mesh>

      {/* Soft natural botanical hemisphere illumination */}
      <hemisphereLight ref={hemiLightRef} args={['#FFFDF9', '#A8B4A0', 1.4]} />

      {/* Warm key sunlight */}
      <directionalLight
        ref={dirLightRef}
        position={[4.5, 7.5, 4.2]}
        intensity={2.1}
        color="#FFF7EA"
        castShadow={shadows}
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-near={1}
        shadow-camera-far={22}
        shadow-camera-left={-6}
        shadow-camera-right={6}
        shadow-camera-top={6}
        shadow-camera-bottom={-6}
        shadow-bias={-0.0005}
      />

      {/* Luminous translucent botanical backlight / rim light */}
      <directionalLight
        ref={rimLightRef}
        position={[-4.5, 4.2, -5.5]}
        intensity={1.15}
        color="#F5DFC0"
      />

      {/* Soft dusty-rose ambient bounce fill */}
      <pointLight
        ref={fillLightRef}
        position={[-2.6, 2.2, 3.2]}
        intensity={0.85}
        distance={12}
        decay={2}
        color="#F3D3DD"
      />
    </>
  );
};
