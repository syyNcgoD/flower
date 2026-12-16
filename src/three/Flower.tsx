import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import {
  createCurvedStemGeometry,
  createDaisyCenterGeometry,
  createLeafGeometry,
  createPetalGeometry,
  getLeafBumpTexture,
  getPetalBumpTexture,
  getPetalDiffuseTexture,
} from './PetalGeometry';
import { FlowerSpecies, PALETTE } from '../config/experience';

export interface FlowerProps {
  species: FlowerSpecies;
  position?: [number, number, number];
  rotation?: [number, number, number];
  headTilt?: [number, number, number];
  scale?: number;
  /** 0 = tightly folded bud, 1 = fully opened bloom */
  bloomProgress?: number;
  color?: string;
  accentColor?: string;
  stemHeight?: number;
  stemBend?: [number, number];
  windStrength?: number;
  windPhase?: number;
  interactive?: boolean;
  hovered?: boolean;
  /** Optional glistening morning dewdrops on hero blooms */
  showDewdrops?: boolean;
  onClick?: (worldPos: THREE.Vector3) => void;
  onPointerOver?: () => void;
  onPointerOut?: () => void;
  showStem?: boolean;
  reducedMotion?: boolean;
}

interface PetalSpec {
  angle: number;
  tier: number;
  closedTilt: number;
  openTilt: number;
  scale: number;
  yOffset: number;
  zOffset: number;
  roll: number;
}

/**
 * Restrained, physically grounded botanical translucency (backlit Fresnel SSS) + gentle breeze deformation.
 * Tuned so pastel blush/ivory petals NEVER blow out to featureless white!
 */
function applyBotanicalShader(
  mat: THREE.MeshPhysicalMaterial,
  phase: number,
  strength: number,
  sssHex: string,
  enableWind: boolean
) {
  mat.userData.uTime = { value: 0 };
  mat.userData.uStrength = { value: strength };
  mat.userData.uPhase = { value: phase };
  mat.userData.uSSSColor = { value: new THREE.Color(sssHex) };

  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = mat.userData.uTime;
    shader.uniforms.uStrength = mat.userData.uStrength;
    shader.uniforms.uPhase = mat.userData.uPhase;
    shader.uniforms.uSSSColor = mat.userData.uSSSColor;

    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
         uniform float uTime;
         uniform float uStrength;
         uniform float uPhase;
         varying float vPetalTip;`
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
         vPetalTip = uv.y;
         ${
           enableWind
             ? `float swayH = clamp(position.y, 0.0, 2.0);
                float breeze = sin(uTime * 1.25 + uPhase + position.x * 2.1) * 0.022 * uStrength * swayH;
                float flutter = cos(uTime * 1.95 + uPhase * 1.3 + position.z * 2.5) * 0.011 * uStrength * swayH;
                transformed.x += breeze;
                transformed.z += flutter;`
             : ''
         }`
      );

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
         uniform vec3 uSSSColor;
         varying float vPetalTip;`
      )
      .replace(
        '#include <dithering_fragment>',
        `vec3 viewDirSSS = normalize(vViewPosition);
         vec3 nSSS = normalize(vNormal);
         float rimLight = pow(1.0 - abs(dot(nSSS, viewDirSSS)), 2.8);
         float thinTip = smoothstep(0.3, 1.0, vPetalTip);
         gl_FragColor.rgb += uSSSColor * (rimLight * 0.11 + thinTip * 0.035);
         #include <dithering_fragment>`
      );
  };
  mat.customProgramCacheKey = () => (enableWind ? 'botanical-pbr-sss-wind-v4' : 'botanical-pbr-sss-v4');
}

export const Flower: React.FC<FlowerProps> = ({
  species,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  headTilt = [0.24, 0, 0],
  scale = 1,
  bloomProgress = 1,
  color,
  accentColor,
  stemHeight = 1.25,
  stemBend = [0.08, 0.04],
  windStrength = 1,
  windPhase = 0,
  interactive = false,
  hovered = false,
  showDewdrops = false,
  onClick,
  onPointerOver,
  onPointerOut,
  showStem = true,
  reducedMotion = false,
}) => {
  const rootRef = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Group>(null);
  const petalRefs = useRef<(THREE.Mesh | null)[]>([]);
  const leafLeftRef = useRef<THREE.Mesh>(null);
  const leafRightRef = useRef<THREE.Mesh>(null);

  const currentBloom = useRef(bloomProgress);
  const hoverLift = useRef(0);
  const tapSpring = useRef(0);

  // Richer, luxury floral photography hues that keep deep tonal modeling under daylight & night light
  const primaryColor = useMemo(() => {
    if (color) return color;
    switch (species) {
      case 'rose':
        return '#E8A8BC';
      case 'tulip':
        return '#FBF3E8';
      case 'peony':
        return '#EEB4C6';
      case 'daisy':
        return '#FFFBF5';
      case 'lavender':
        return '#B9A7DE';
      case 'eucalyptus':
        return '#98AE92';
      case 'gypsophila':
        return '#FFFDF7';
    }
  }, [species, color]);

  const secondaryColor = useMemo(() => {
    if (accentColor) return accentColor;
    switch (species) {
      case 'rose':
        return '#B65878';
      case 'tulip':
        return '#DC90A8';
      case 'peony':
        return '#C46C8A';
      case 'daisy':
        return '#D89E2E';
      case 'lavender':
        return '#7B67B6';
      case 'eucalyptus':
        return '#6E886B';
      case 'gypsophila':
        return '#E5D5BC';
    }
  }, [species, accentColor]);

  const stemData = useMemo(() => {
    return createCurvedStemGeometry(
      stemHeight,
      stemBend[0],
      stemBend[1],
      species === 'lavender' || species === 'gypsophila' ? 0.013 : 0.02,
      species === 'lavender' || species === 'gypsophila' ? 0.008 : 0.012
    );
  }, [stemHeight, stemBend[0], stemBend[1], species]);

  const {
    petalGeoOuter,
    petalGeoInner,
    sepalGeo,
    leafGeo,
    daisyCenterGeo,
    petalSpecs,
    eucalyptusLeaves,
    lavenderFlorets,
    gypsoBuds,
  } = useMemo(() => {
    const specs: PetalSpec[] = [];
    let outerGeo: THREE.BufferGeometry | null = null;
    let innerGeo: THREE.BufferGeometry | null = null;
    let lGeo: THREE.BufferGeometry;
    let dCenter: THREE.BufferGeometry | null = null;
    const eLeaves: { y: number; side: number; angle: number; scale: number }[] = [];
    const lFlorets: { y: number; angle: number; radius: number; scale: number }[] = [];
    const gBuds: { pos: [number, number, number]; scale: number }[] = [];

    const sepGeo = createPetalGeometry({
      length: 0.145,
      width: 0.068,
      cupDepth: 0.024,
      archBelly: 0.032,
      tipCurl: 0.035,
      ruffleAmp: 0,
      tipPointiness: 0.72,
      baseColor: '#3B5440',
      midColor: '#557058',
      tipColor: '#819B7F',
      throatShadow: 0.88,
      segmentsU: 6,
      segmentsV: 8,
    });

    if (species === 'rose') {
      // English Garden Rose (David Austin): velvety cupped inner spiral + gracefully recurved outer guard petals
      outerGeo = createPetalGeometry({
        length: 0.36,
        width: 0.33,
        cupDepth: 0.095,
        archBelly: 0.085,
        tipCurl: 0.072, // Velvety rolled outer lip!
        ruffleAmp: 0.006,
        ruffleFreq: 1.5,
        heartNotch: 0.028,
        asymBias: 0.04,
        tipPointiness: 0.44,
        baseColor: secondaryColor,
        midColor: primaryColor,
        tipColor: '#FCECF0',
        throatShadow: 0.64,
        segmentsU: 16,
        segmentsV: 18,
      });
      innerGeo = createPetalGeometry({
        length: 0.29,
        width: 0.25,
        cupDepth: 0.105,
        archBelly: 0.09,
        tipCurl: -0.022, // Hugs inward cleanly into a smooth teardrop rosebud dome!
        ruffleAmp: 0.003,
        ruffleFreq: 1.2,
        heartNotch: 0.015,
        tipPointiness: 0.48,
        baseColor: '#9F4566',
        midColor: secondaryColor,
        tipColor: primaryColor,
        throatShadow: 0.58,
        segmentsU: 14,
        segmentsV: 16,
      });

      const goldenAngle = 2.39996323;
      const total = 24;
      for (let i = 0; i < total; i++) {
        const t = i / (total - 1);
        specs.push({
          angle: i * goldenAngle,
          tier: t < 0.45 ? 0 : 1,
          // Smooth layered bud: inner petals tight upright, outer guard petals gently cradling
          closedTilt: THREE.MathUtils.lerp(-0.18, 0.06, Math.pow(t, 0.9)),
          openTilt: THREE.MathUtils.lerp(-0.08, 0.78, Math.pow(t, 1.1)),
          scale: THREE.MathUtils.lerp(0.54, 1.08, Math.pow(t, 0.72)),
          yOffset: THREE.MathUtils.lerp(0.048, -0.004, t),
          zOffset: 0.014 + t * 0.068,
          roll: Math.sin(i * 2.1) * 0.035,
        });
      }

      lGeo = createLeafGeometry({
        length: 0.48,
        width: 0.17,
        arch: 0.2,
        fold: 0.024,
        twist: 0.22,
        baseColor: '#324B39',
        tipColor: '#769174',
      });
    } else if (species === 'tulip') {
      // Smooth, silky cupped egg-goblet tulip petals
      outerGeo = createPetalGeometry({
        length: 0.45,
        width: 0.29,
        cupDepth: 0.115,
        archBelly: 0.11,
        tipCurl: -0.045, // Smooth inward goblet lip!
        ruffleAmp: 0,
        tipPointiness: 0.5,
        baseColor: '#E7D4A8',
        midColor: secondaryColor,
        tipColor: primaryColor,
        throatShadow: 0.76,
        segmentsU: 14,
        segmentsV: 16,
      });
      innerGeo = createPetalGeometry({
        length: 0.42,
        width: 0.26,
        cupDepth: 0.105,
        archBelly: 0.1,
        tipCurl: -0.052,
        ruffleAmp: 0,
        tipPointiness: 0.52,
        baseColor: '#ECDCBA',
        midColor: primaryColor,
        tipColor: '#FFFDF8',
        throatShadow: 0.8,
        segmentsU: 14,
        segmentsV: 16,
      });
      for (let i = 0; i < 3; i++) {
        specs.push({
          angle: (i / 3) * Math.PI * 2,
          tier: 0,
          closedTilt: -0.1,
          openTilt: 0.18,
          scale: 0.94,
          yOffset: 0.012,
          zOffset: 0.018,
          roll: (i - 1) * 0.02,
        });
      }
      for (let i = 0; i < 3; i++) {
        specs.push({
          angle: ((i + 0.5) / 3) * Math.PI * 2,
          tier: 1,
          closedTilt: -0.02,
          openTilt: 0.34,
          scale: 1.03,
          yOffset: 0,
          zOffset: 0.038,
          roll: (i - 1) * 0.03,
        });
      }
      lGeo = createLeafGeometry({
        length: 0.72,
        width: 0.15,
        arch: 0.26,
        fold: 0.03,
        twist: 0.24,
        baseColor: '#3C5644',
        tipColor: '#8CA38A',
      });
    } else if (species === 'peony') {
      // Voluptuous, pillowy, bowl-cupped luxury blush peony (ZERO flat pancakes!)
      outerGeo = createPetalGeometry({
        length: 0.38,
        width: 0.36,
        cupDepth: 0.115,
        archBelly: 0.095,
        tipCurl: 0.038,
        ruffleAmp: 0.011,
        ruffleFreq: 1.8,
        heartNotch: 0.02,
        asymBias: 0.05,
        tipPointiness: 0.42,
        baseColor: secondaryColor,
        midColor: primaryColor,
        tipColor: '#FCECF2',
        throatShadow: 0.62,
        segmentsU: 16,
        segmentsV: 18,
      });
      innerGeo = createPetalGeometry({
        length: 0.3,
        width: 0.27,
        cupDepth: 0.115,
        archBelly: 0.09,
        tipCurl: -0.018,
        ruffleAmp: 0.01,
        ruffleFreq: 1.8,
        tipPointiness: 0.45,
        baseColor: '#AD5373',
        midColor: secondaryColor,
        tipColor: primaryColor,
        throatShadow: 0.58,
        segmentsU: 14,
        segmentsV: 16,
      });

      const goldenAngle = 2.39996323;
      const total = 28;
      for (let i = 0; i < total; i++) {
        const t = i / (total - 1);
        specs.push({
          angle: i * goldenAngle + 0.35,
          tier: t < 0.42 ? 0 : 1,
          closedTilt: THREE.MathUtils.lerp(-0.2, 0.05, Math.pow(t, 0.88)),
          openTilt: THREE.MathUtils.lerp(-0.08, 0.72, Math.pow(t, 1.05)),
          scale: THREE.MathUtils.lerp(0.56, 1.08, Math.pow(t, 0.7)),
          yOffset: THREE.MathUtils.lerp(0.052, 0.0, t),
          zOffset: 0.012 + t * 0.074,
          roll: Math.sin(i * 1.9) * 0.045,
        });
      }

      lGeo = createLeafGeometry({
        length: 0.54,
        width: 0.17,
        arch: 0.22,
        fold: 0.024,
        twist: 0.2,
        baseColor: '#364F3E',
        tipColor: '#8CA38A',
      });
    } else if (species === 'daisy') {
      outerGeo = createPetalGeometry({
        length: 0.32,
        width: 0.082,
        cupDepth: 0.014,
        archBelly: 0.028,
        tipCurl: 0.025,
        ruffleAmp: 0,
        tipPointiness: 0.62,
        baseColor: '#F3E7CC',
        midColor: primaryColor,
        tipColor: '#FFFFFF',
        throatShadow: 0.86,
        segmentsU: 8,
        segmentsV: 12,
      });
      innerGeo = outerGeo;
      dCenter = createDaisyCenterGeometry(0.118);

      const count = 21;
      for (let i = 0; i < count; i++) {
        // Organic irregularity in length, angle, and gentle downward arch
        const jitter = Math.sin(i * 7.3) * 0.055;
        specs.push({
          angle: (i / count) * Math.PI * 2 + jitter * 0.3,
          tier: i % 2,
          closedTilt: -0.06,
          openTilt: 1.24 + (i % 2) * 0.09 + jitter * 0.8,
          scale: 0.88 + ((i * 5) % 4) * 0.06,
          yOffset: 0.008 + (i % 2) * 0.005,
          zOffset: 0.082,
          roll: jitter * 0.45,
        });
      }

      lGeo = createLeafGeometry({
        length: 0.48,
        width: 0.11,
        arch: 0.19,
        fold: 0.016,
        twist: 0.18,
        baseColor: '#435D4A',
        tipColor: '#91A88E',
      });
    } else if (species === 'lavender') {
      outerGeo = createPetalGeometry({
        length: 0.115,
        width: 0.068,
        cupDepth: 0.026,
        archBelly: 0.026,
        tipCurl: 0.012,
        ruffleAmp: 0.002,
        tipPointiness: 0.54,
        baseColor: '#615098',
        midColor: secondaryColor,
        tipColor: primaryColor,
        throatShadow: 0.78,
        segmentsU: 6,
        segmentsV: 8,
      });
      innerGeo = outerGeo;
      for (let w = 0; w < 12; w++) {
        const t = w / 11;
        // Organic irregular botanical spacing along the flower spike
        const y = -0.18 + Math.pow(t, 0.94) * 0.62;
        const floretsInWhorl = w > 8 ? 3 : 4;
        for (let f = 0; f < floretsInWhorl; f++) {
          lFlorets.push({
            y: y + Math.sin(w * 2.1 + f) * 0.015,
            angle: (f / floretsInWhorl) * Math.PI * 2 + w * 0.92,
            radius: 0.022 * (1 - t * 0.45),
            scale: (1.05 - t * 0.46) * (0.9 + ((w + f) % 3) * 0.08),
          });
        }
      }
      lGeo = createLeafGeometry({
        length: 0.42,
        width: 0.05,
        arch: 0.15,
        fold: 0.01,
        baseColor: '#647C69',
        tipColor: '#9DB097',
      });
    } else if (species === 'gypsophila') {
      lGeo = createLeafGeometry({
        length: 0.2,
        width: 0.038,
        arch: 0.08,
        fold: 0.01,
        baseColor: '#66806A',
        tipColor: '#9EB299',
      });
      for (let i = 0; i < 18; i++) {
        const a = i * 2.399;
        const r = 0.06 + (i / 18) * 0.22;
        const y = -0.1 + (i / 18) * 0.34;
        gBuds.push({
          pos: [Math.cos(a) * r, y, Math.sin(a) * r],
          scale: 0.68 + (i % 3) * 0.22,
        });
      }
    } else {
      lGeo = createLeafGeometry({
        length: 0.25,
        width: 0.21,
        arch: 0.06,
        fold: 0.016,
        twist: 0.16,
        rounded: true,
        baseColor: '#6D8870',
        tipColor: '#B1C4AC',
      });
      for (let i = 0; i < 7; i++) {
        const t = (i + 1) / 8;
        eLeaves.push({ y: t * stemHeight, side: -1, angle: i * 0.62, scale: 1.14 - t * 0.36 });
        eLeaves.push({ y: t * stemHeight + 0.028, side: 1, angle: i * 0.62 + Math.PI, scale: 1.1 - t * 0.36 });
      }
    }

    return {
      petalGeoOuter: outerGeo,
      petalGeoInner: innerGeo,
      sepalGeo: sepGeo,
      leafGeo: lGeo,
      daisyCenterGeo: dCenter,
      petalSpecs: specs,
      eucalyptusLeaves: eLeaves,
      lavenderFlorets: lFlorets,
      gypsoBuds: gBuds,
    };
  }, [species, primaryColor, secondaryColor, stemHeight]);

  const { petalMat, stemMat, leafMat, stamenMat, centerMat, gypsoMat, dewMat } = useMemo(() => {
    const bumpTex = getPetalBumpTexture();
    const diffTex = getPetalDiffuseTexture();
    const leafBump = getLeafBumpTexture();

    // MeshPhysicalMaterial with silky velvety sheen & restrained reflectance (NEVER blown-out plastic!)
    const pMat = new THREE.MeshPhysicalMaterial({
      map: diffTex,
      vertexColors: true,
      bumpMap: bumpTex,
      bumpScale: 0.01,
      roughness: species === 'rose' || species === 'peony' ? 0.62 : 0.52,
      metalness: 0.0,
      sheen: 0.55,
      sheenRoughness: 0.68,
      sheenColor: new THREE.Color(primaryColor),
      side: THREE.DoubleSide,
    });

    const sMat = new THREE.MeshStandardMaterial({
      color: species === 'lavender' || species === 'gypsophila' ? '#677E6A' : PALETTE.stemGreen,
      roughness: 0.76,
      metalness: 0.0,
    });

    const lMat = new THREE.MeshPhysicalMaterial({
      vertexColors: true,
      bumpMap: leafBump,
      bumpScale: 0.012,
      roughness: species === 'eucalyptus' ? 0.68 : 0.56,
      metalness: 0.0,
      sheen: 0.25,
      sheenRoughness: 0.75,
      sheenColor: new THREE.Color('#B5C8AE'),
      side: THREE.DoubleSide,
    });

    const stMat = new THREE.MeshStandardMaterial({
      color: '#DFB048',
      emissive: '#9B6F1B',
      emissiveIntensity: 0.16,
      roughness: 0.46,
    });

    const cMat = new THREE.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.68,
      metalness: 0.02,
    });

    const gMat = new THREE.MeshStandardMaterial({
      color: '#FAF4EA',
      roughness: 0.55,
    });

    const dMat = new THREE.MeshPhysicalMaterial({
      color: '#FFFFFF',
      roughness: 0.05,
      metalness: 0.0,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      transparent: true,
      opacity: 0.78,
    });

    const enableWind = !reducedMotion && windStrength > 0;
    const sssColor =
      species === 'lavender' ? '#B9A4E2' : species === 'daisy' ? '#F5E7C8' : '#EFA8BC';
    applyBotanicalShader(pMat, windPhase, windStrength * 0.45, sssColor, enableWind);
    applyBotanicalShader(lMat, windPhase + 0.7, windStrength * 0.62, '#9CB590', enableWind);

    return {
      petalMat: pMat,
      stemMat: sMat,
      leafMat: lMat,
      stamenMat: stMat,
      centerMat: cMat,
      gypsoMat: gMat,
      dewMat: dMat,
    };
  }, [species, primaryColor, windPhase, windStrength, reducedMotion]);

  useEffect(() => {
    return () => {
      stemData.geometry.dispose();
      petalGeoOuter?.dispose();
      if (petalGeoInner && petalGeoInner !== petalGeoOuter) petalGeoInner.dispose();
      sepalGeo.dispose();
      leafGeo.dispose();
      daisyCenterGeo?.dispose();
      petalMat.dispose();
      stemMat.dispose();
      leafMat.dispose();
      stamenMat.dispose();
      centerMat.dispose();
      gypsoMat.dispose();
      dewMat.dispose();
    };
  }, [
    stemData.geometry,
    petalGeoOuter,
    petalGeoInner,
    sepalGeo,
    leafGeo,
    daisyCenterGeo,
    petalMat,
    stemMat,
    leafMat,
    stamenMat,
    centerMat,
    gypsoMat,
    dewMat,
  ]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;

    currentBloom.current = THREE.MathUtils.lerp(
      currentBloom.current,
      bloomProgress,
      1 - Math.exp(-dt * 3.0)
    );
    const b = currentBloom.current;

    hoverLift.current = THREE.MathUtils.lerp(
      hoverLift.current,
      hovered ? 1 : 0,
      1 - Math.exp(-dt * 7.5)
    );
    tapSpring.current = THREE.MathUtils.lerp(tapSpring.current, 0, 1 - Math.exp(-dt * 5.0));

    if (petalMat.userData.uTime) petalMat.userData.uTime.value = t;
    if (leafMat.userData.uTime) leafMat.userData.uTime.value = t;

    if (rootRef.current && !reducedMotion) {
      const sway = Math.sin(t * 1.05 + windPhase) * 0.025 * windStrength;
      const swayZ = Math.cos(t * 0.82 + windPhase * 1.4) * 0.017 * windStrength;
      const nod = Math.sin(tapSpring.current * Math.PI * 2.2) * tapSpring.current * 0.14;
      rootRef.current.rotation.z = rotation[2] + sway;
      rootRef.current.rotation.x = rotation[0] + swayZ + hoverLift.current * 0.05 + nod;
      rootRef.current.scale.setScalar(scale * (1 + hoverLift.current * 0.045 + tapSpring.current * 0.035));
    } else if (rootRef.current) {
      rootRef.current.scale.setScalar(scale * (1 + hoverLift.current * 0.04));
    }

    if (leafLeftRef.current && leafRightRef.current) {
      leafLeftRef.current.rotation.x = 0.38 + b * 0.14;
      leafRightRef.current.rotation.x = 0.44 + b * 0.14;
    }

    if (headRef.current) {
      if (species === 'lavender') {
        const lavScale = 0.78 + b * 0.22;
        headRef.current.scale.set(lavScale, 0.82 + b * 0.18, lavScale);
      } else {
        headRef.current.scale.setScalar(0.86 + b * 0.14);
      }
    }

    if (petalSpecs.length > 0) {
      const n = petalSpecs.length;
      for (let i = 0; i < n; i++) {
        const mesh = petalRefs.current[i];
        if (!mesh) continue;
        const spec = petalSpecs[i];
        const radialNorm = i / Math.max(1, n - 1);
        const petalDelay = (1 - radialNorm) * 0.24;
        const localB = THREE.MathUtils.clamp((b - petalDelay) / (1 - petalDelay), 0, 1);
        const eased = 1 - Math.pow(1 - localB, 3);
        const breath = reducedMotion
          ? 0
          : Math.sin(t * 1.18 + windPhase + i * 0.65) * 0.013 * b + tapSpring.current * 0.055;
        mesh.rotation.x = THREE.MathUtils.lerp(spec.closedTilt, spec.openTilt, eased) + breath;
      }
    }
  });

  const handleClick = (e: { stopPropagation: () => void }) => {
    if (!interactive || !onClick) return;
    e.stopPropagation();
    tapSpring.current = 1.0;
    const wp = new THREE.Vector3();
    if (headRef.current) headRef.current.getWorldPosition(wp);
    else if (rootRef.current) rootRef.current.getWorldPosition(wp);
    onClick(wp);
  };

  return (
    <group
      ref={rootRef}
      position={position}
      rotation={rotation}
      scale={scale}
      onClick={handleClick}
      onPointerOver={(e) => {
        if (!interactive) return;
        e.stopPropagation();
        document.body.style.cursor = 'pointer';
        onPointerOver?.();
      }}
      onPointerOut={(e) => {
        if (!interactive) return;
        e.stopPropagation();
        document.body.style.cursor = 'auto';
        onPointerOut?.();
      }}
    >
      {interactive && (
        <mesh position={[stemData.tipPosition.x, stemData.tipPosition.y + 0.15, stemData.tipPosition.z]}>
          <sphereGeometry args={[0.42, 8, 8]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>
      )}

      {showStem && (
        <mesh geometry={stemData.geometry} material={stemMat} castShadow receiveShadow />
      )}

      {showStem && species !== 'eucalyptus' && species !== 'gypsophila' && (
        <>
          <mesh
            ref={leafLeftRef}
            geometry={leafGeo}
            material={leafMat}
            position={[stemBend[0] * 0.25, stemHeight * 0.22, stemBend[1] * 0.25]}
            rotation={[0.44, 0.55, -0.22]}
            castShadow
          />
          <mesh
            ref={leafRightRef}
            geometry={leafGeo}
            material={leafMat}
            position={[stemBend[0] * 0.48, stemHeight * 0.38, stemBend[1] * 0.48]}
            rotation={[0.48, -2.4, 0.2]}
            scale={0.84}
            castShadow
          />
        </>
      )}

      {species === 'eucalyptus' &&
        eucalyptusLeaves.map((leaf, idx) => (
          <group
            key={idx}
            position={[
              stemBend[0] * (leaf.y / stemHeight),
              leaf.y,
              stemBend[1] * (leaf.y / stemHeight),
            ]}
            rotation={[0, leaf.angle, 0]}
          >
            <mesh
              geometry={leafGeo}
              material={leafMat}
              rotation={[0.68, 0, leaf.side * 0.45]}
              scale={leaf.scale}
              castShadow
            />
          </group>
        ))}

      {species !== 'eucalyptus' && (
        <group
          ref={headRef}
          position={showStem ? stemData.tipPosition : [0, 0, 0]}
          rotation={species === 'lavender' || species === 'gypsophila' ? [0, 0, 0] : headTilt}
        >
          {/* Rounded botanical receptacle base seamlessly joining stem and petals */}
          {species !== 'lavender' && species !== 'gypsophila' && (
            <group position={[0, species === 'daisy' ? -0.044 : -0.02, 0]}>
              <mesh scale={[1, 0.72, 1]} material={stemMat}>
                <sphereGeometry args={[species === 'daisy' ? 0.052 : 0.046, 12, 10]} />
              </mesh>
              {[0, 1, 2, 3, 4].map((i) => (
                <group key={i} rotation={[0, (i / 5) * Math.PI * 2, 0]}>
                  <mesh
                    geometry={sepalGeo}
                    material={leafMat}
                    position={[0, 0, species === 'daisy' ? 0.042 : 0.032]}
                    rotation={[species === 'daisy' ? 1.52 : 0.98, 0, 0]}
                  />
                </group>
              ))}
            </group>
          )}

          {species !== 'lavender' &&
            species !== 'gypsophila' &&
            petalSpecs.map((spec, idx) => {
              const geo = spec.tier === 0 ? petalGeoInner : petalGeoOuter;
              if (!geo) return null;
              return (
                <group key={idx} rotation={[0, spec.angle, 0]} position={[0, spec.yOffset, 0]}>
                  <mesh
                    ref={(el) => {
                      petalRefs.current[idx] = el;
                    }}
                    geometry={geo}
                    material={petalMat}
                    position={[0, 0, spec.zOffset]}
                    rotation={[spec.closedTilt, 0, spec.roll]}
                    scale={spec.scale}
                    castShadow
                    receiveShadow
                  />
                </group>
              );
            })}

          {species === 'daisy' && daisyCenterGeo && (
            <mesh geometry={daisyCenterGeo} material={centerMat} position={[0, 0.016, 0]} castShadow />
          )}

          {(species === 'tulip' || species === 'peony' || species === 'rose') && (
            <group position={[0, 0.042, 0]}>
              {[0, 1, 2, 3, 4, 5, 6].map((i) => {
                const a = (i / 7) * Math.PI * 2;
                const r = species === 'tulip' ? 0.022 : 0.03;
                return (
                  <mesh
                    key={i}
                    position={[Math.cos(a) * r, 0.038, Math.sin(a) * r]}
                    rotation={[Math.sin(a) * 0.25, 0, -Math.cos(a) * 0.25]}
                    material={stamenMat}
                  >
                    <capsuleGeometry args={[0.0075, 0.044, 4, 6]} />
                  </mesh>
                );
              })}
            </group>
          )}

          {/* Tiny glistening morning dewdrops resting gently on hero blooms */}
          {showDewdrops && (species === 'rose' || species === 'peony' || species === 'tulip') && (
            <group>
              <mesh position={[0.14, 0.22, 0.16]} material={dewMat}>
                <sphereGeometry args={[0.014, 10, 10]} />
              </mesh>
              <mesh position={[-0.11, 0.26, 0.14]} material={dewMat}>
                <sphereGeometry args={[0.01, 10, 10]} />
              </mesh>
            </group>
          )}

          {species === 'lavender' &&
            petalGeoOuter &&
            lavenderFlorets.map((floret, idx) => (
              <group key={idx} position={[0, floret.y, 0]} rotation={[0, floret.angle, 0]}>
                <mesh
                  geometry={petalGeoOuter}
                  material={petalMat}
                  position={[0, 0, floret.radius]}
                  rotation={[0.42, 0, 0]}
                  scale={floret.scale}
                  castShadow
                />
              </group>
            ))}

          {species === 'gypsophila' &&
            gypsoBuds.map((b, idx) => (
              <group key={idx} position={b.pos} scale={b.scale}>
                <mesh material={gypsoMat}>
                  <dodecahedronGeometry args={[0.024, 0]} />
                </mesh>
              </group>
            ))}
        </group>
      )}
    </group>
  );
};
