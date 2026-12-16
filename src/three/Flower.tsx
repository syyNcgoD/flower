import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import {
  createCurvedStemGeometry,
  createDaisyCenterGeometry,
  createLeafGeometry,
  createPetalGeometry,
  getPetalBumpTexture,
} from './PetalGeometry';
import { FlowerSpecies, PALETTE } from '../config/experience';

export interface FlowerProps {
  species: FlowerSpecies;
  position?: [number, number, number];
  rotation?: [number, number, number];
  headTilt?: [number, number, number];
  scale?: number;
  /** 0 = tightly folded bud, 1 = fully opened luxury bloom */
  bloomProgress?: number;
  color?: string;
  accentColor?: string;
  stemHeight?: number;
  stemBend?: [number, number];
  windStrength?: number;
  windPhase?: number;
  interactive?: boolean;
  hovered?: boolean;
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
 * Injects lightweight organic wind sway + warm botanical Subsurface Scattering (SSS) & Fresnel rim glow
 * directly into MeshStandardMaterial while preserving full Three.js PBR shadows & lighting.
 */
function applyBotanicalShader(
  mat: THREE.MeshStandardMaterial,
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
                float breeze = sin(uTime * 1.35 + uPhase + position.x * 2.2) * 0.026 * uStrength * swayH;
                float flutter = cos(uTime * 2.15 + uPhase * 1.3 + position.z * 2.6) * 0.013 * uStrength * swayH;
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
         float fresnelRim = pow(1.0 - abs(dot(nSSS, viewDirSSS)), 2.4);
         float tipThinness = smoothstep(0.15, 0.95, vPetalTip);
         gl_FragColor.rgb += uSSSColor * (fresnelRim * 0.22 + tipThinness * 0.09);
         #include <dithering_fragment>`
      );
  };
  mat.customProgramCacheKey = () => (enableWind ? 'botanical-sss-wind-v3' : 'botanical-sss-v3');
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
  stemBend = [0.06, 0.03],
  windStrength = 1,
  windPhase = 0,
  interactive = false,
  hovered = false,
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

  const primaryColor = useMemo(() => {
    if (color) return color;
    switch (species) {
      case 'rose':
        return '#F2BCCB';
      case 'tulip':
        return '#FFFBF4';
      case 'peony':
        return '#F4C4D3';
      case 'daisy':
        return '#FFFDF9';
      case 'lavender':
        return '#C8BCE8';
      case 'eucalyptus':
        return '#A8B9A0';
      case 'gypsophila':
        return '#FFFDF7';
    }
  }, [species, color]);

  const secondaryColor = useMemo(() => {
    if (accentColor) return accentColor;
    switch (species) {
      case 'rose':
        return '#C9738F';
      case 'tulip':
        return '#E6A6B8';
      case 'peony':
        return '#D2819B';
      case 'daisy':
        return '#E0AE42';
      case 'lavender':
        return '#8B79C4';
      case 'eucalyptus':
        return '#789174';
      case 'gypsophila':
        return '#E8DAC2';
    }
  }, [species, accentColor]);

  const stemData = useMemo(() => {
    return createCurvedStemGeometry(
      stemHeight,
      stemBend[0],
      stemBend[1],
      species === 'lavender' || species === 'gypsophila' ? 0.013 : 0.019,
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
      width: 0.072,
      cupDepth: 0.022,
      archCurve: 0.045,
      tipCurl: 0.032,
      ruffleAmp: 0,
      tipPointiness: 0.72,
      baseColor: '#435C48',
      midColor: '#5D785F',
      tipColor: '#8CA38A',
      throatShadow: 0.9,
      segmentsU: 6,
      segmentsV: 7,
    });

    if (species === 'rose') {
      // English Garden Rose (David Austin) with golden-angle spiral petals & silky rolled lip
      outerGeo = createPetalGeometry({
        length: 0.38,
        width: 0.34,
        cupDepth: 0.115,
        archCurve: 0.135,
        tipCurl: 0.075,
        ruffleAmp: 0.008,
        ruffleFreq: 1.5,
        heartNotch: 0.035,
        tipPointiness: 0.45,
        baseColor: secondaryColor,
        midColor: primaryColor,
        tipColor: '#FFF5F8',
        throatShadow: 0.74,
        segmentsU: 14,
        segmentsV: 16,
      });
      innerGeo = createPetalGeometry({
        length: 0.31,
        width: 0.27,
        cupDepth: 0.125,
        archCurve: 0.12,
        tipCurl: 0.03,
        ruffleAmp: 0.006,
        ruffleFreq: 1.5,
        heartNotch: 0.025,
        tipPointiness: 0.48,
        baseColor: '#B85F7D',
        midColor: secondaryColor,
        tipColor: primaryColor,
        throatShadow: 0.68,
        segmentsU: 12,
        segmentsV: 14,
      });

      const goldenAngle = 2.39996323; // 137.5° true botanical phyllotaxis
      const total = 26;
      for (let i = 0; i < total; i++) {
        const t = i / (total - 1); // 0 = innermost heart, 1 = outermost guard petal
        specs.push({
          angle: i * goldenAngle,
          tier: t < 0.42 ? 0 : 1,
          // Smooth teardrop bud when closed (distinct radial zOffset prevents any z-fighting!)
          closedTilt: THREE.MathUtils.lerp(-0.28, -0.02, Math.pow(t, 0.8)),
          openTilt: THREE.MathUtils.lerp(-0.14, 0.88, Math.pow(t, 1.08)),
          scale: THREE.MathUtils.lerp(0.52, 1.12, Math.pow(t, 0.75)),
          yOffset: THREE.MathUtils.lerp(0.06, -0.005, t),
          zOffset: 0.01 + t * 0.068,
          roll: Math.sin(i * 2.1) * 0.04,
        });
      }

      lGeo = createLeafGeometry({
        length: 0.48,
        width: 0.17,
        arch: 0.18,
        fold: 0.024,
        baseColor: '#374F3E',
        tipColor: '#7D967C',
      });
    } else if (species === 'tulip') {
      outerGeo = createPetalGeometry({
        length: 0.47,
        width: 0.3,
        cupDepth: 0.125,
        archCurve: 0.14,
        tipCurl: -0.01,
        ruffleAmp: 0.002,
        tipPointiness: 0.52,
        baseColor: '#EFE0BE',
        midColor: secondaryColor,
        tipColor: primaryColor,
        throatShadow: 0.82,
        segmentsU: 12,
        segmentsV: 14,
      });
      innerGeo = createPetalGeometry({
        length: 0.44,
        width: 0.27,
        cupDepth: 0.115,
        archCurve: 0.12,
        tipCurl: -0.015,
        ruffleAmp: 0.002,
        tipPointiness: 0.54,
        baseColor: '#F3E5C5',
        midColor: primaryColor,
        tipColor: '#FFFDF9',
        throatShadow: 0.84,
        segmentsU: 12,
        segmentsV: 14,
      });
      for (let i = 0; i < 3; i++) {
        specs.push({
          angle: (i / 3) * Math.PI * 2,
          tier: 0,
          closedTilt: -0.14,
          openTilt: 0.16,
          scale: 0.95,
          yOffset: 0.012,
          zOffset: 0.018,
          roll: (i - 1) * 0.025,
        });
      }
      for (let i = 0; i < 3; i++) {
        specs.push({
          angle: ((i + 0.5) / 3) * Math.PI * 2,
          tier: 1,
          closedTilt: -0.05,
          openTilt: 0.34,
          scale: 1.04,
          yOffset: 0,
          zOffset: 0.036,
          roll: (i - 1) * 0.035,
        });
      }
      lGeo = createLeafGeometry({
        length: 0.72,
        width: 0.15,
        arch: 0.24,
        fold: 0.03,
        baseColor: '#435C4B',
        tipColor: '#91A88E',
      });
    } else if (species === 'peony') {
      // Smooth velvety bowl-shaped luxury blush peony (zero sawtooth teeth!)
      outerGeo = createPetalGeometry({
        length: 0.41,
        width: 0.38,
        cupDepth: 0.125,
        archCurve: 0.15,
        tipCurl: 0.04,
        ruffleAmp: 0.014,
        ruffleFreq: 2.0,
        heartNotch: 0.02,
        tipPointiness: 0.44,
        baseColor: secondaryColor,
        midColor: primaryColor,
        tipColor: '#FFF5F8',
        throatShadow: 0.72,
        segmentsU: 14,
        segmentsV: 16,
      });
      innerGeo = createPetalGeometry({
        length: 0.32,
        width: 0.29,
        cupDepth: 0.125,
        archCurve: 0.125,
        tipCurl: 0.005,
        ruffleAmp: 0.016,
        ruffleFreq: 2.0,
        tipPointiness: 0.46,
        baseColor: '#C46F8B',
        midColor: secondaryColor,
        tipColor: primaryColor,
        throatShadow: 0.68,
        segmentsU: 12,
        segmentsV: 14,
      });

      const goldenAngle = 2.39996323;
      const total = 30;
      for (let i = 0; i < total; i++) {
        const t = i / (total - 1);
        specs.push({
          angle: i * goldenAngle + 0.3,
          tier: t < 0.4 ? 0 : 1,
          closedTilt: THREE.MathUtils.lerp(-0.3, -0.02, Math.pow(t, 0.85)),
          openTilt: THREE.MathUtils.lerp(-0.12, 0.76, Math.pow(t, 1.02)),
          scale: THREE.MathUtils.lerp(0.55, 1.12, Math.pow(t, 0.7)),
          yOffset: THREE.MathUtils.lerp(0.068, 0.0, t),
          zOffset: 0.01 + t * 0.072,
          roll: Math.sin(i * 1.9) * 0.05,
        });
      }

      lGeo = createLeafGeometry({
        length: 0.54,
        width: 0.17,
        arch: 0.2,
        fold: 0.024,
        baseColor: '#3E5746',
        tipColor: '#91A88E',
      });
    } else if (species === 'daisy') {
      outerGeo = createPetalGeometry({
        length: 0.34,
        width: 0.084,
        cupDepth: 0.016,
        archCurve: 0.048,
        tipCurl: 0.032,
        ruffleAmp: 0,
        tipPointiness: 0.64,
        baseColor: '#F7EEDB',
        midColor: primaryColor,
        tipColor: '#FFFFFF',
        throatShadow: 0.9,
        segmentsU: 6,
        segmentsV: 10,
      });
      innerGeo = outerGeo;
      dCenter = createDaisyCenterGeometry(0.122);

      const count = 20;
      for (let i = 0; i < count; i++) {
        const jitter = Math.sin(i * 7.3) * 0.045;
        specs.push({
          angle: (i / count) * Math.PI * 2 + jitter * 0.2,
          tier: i % 2,
          closedTilt: -0.08,
          openTilt: 1.2 + (i % 2) * 0.08 + jitter,
          scale: 0.92 + (i % 3) * 0.05,
          yOffset: 0.008 + (i % 2) * 0.006,
          zOffset: 0.082,
          roll: jitter * 0.35,
        });
      }

      lGeo = createLeafGeometry({
        length: 0.48,
        width: 0.11,
        arch: 0.18,
        fold: 0.016,
        baseColor: '#4A6451',
        tipColor: '#98AF93',
      });
    } else if (species === 'lavender') {
      outerGeo = createPetalGeometry({
        length: 0.125,
        width: 0.076,
        cupDepth: 0.03,
        archCurve: 0.035,
        tipCurl: 0.015,
        ruffleAmp: 0.003,
        tipPointiness: 0.54,
        baseColor: '#6D5CA2',
        midColor: secondaryColor,
        tipColor: primaryColor,
        throatShadow: 0.85,
        segmentsU: 6,
        segmentsV: 7,
      });
      innerGeo = outerGeo;
      for (let w = 0; w < 11; w++) {
        const t = w / 10;
        const y = -0.16 + t * 0.62;
        const floretsInWhorl = w > 7 ? 3 : 4;
        for (let f = 0; f < floretsInWhorl; f++) {
          lFlorets.push({
            y: y + (f % 2) * 0.016,
            angle: (f / floretsInWhorl) * Math.PI * 2 + w * 0.85,
            radius: 0.024 * (1 - t * 0.45),
            scale: 1.06 - t * 0.44,
          });
        }
      }
      lGeo = createLeafGeometry({
        length: 0.42,
        width: 0.052,
        arch: 0.14,
        fold: 0.01,
        baseColor: '#6E8573',
        tipColor: '#A8B9A0',
      });
    } else if (species === 'gypsophila') {
      // Airy baby's-breath ivory micro-florets for luxury bouquet depth
      lGeo = createLeafGeometry({
        length: 0.2,
        width: 0.04,
        arch: 0.08,
        fold: 0.01,
        baseColor: '#6E8872',
        tipColor: '#A5B8A0',
      });
      for (let i = 0; i < 16; i++) {
        const a = i * 2.399;
        const r = 0.08 + (i / 16) * 0.24;
        const y = -0.12 + (i / 16) * 0.36;
        gBuds.push({
          pos: [Math.cos(a) * r, y, Math.sin(a) * r],
          scale: 0.72 + (i % 3) * 0.24,
        });
      }
    } else {
      lGeo = createLeafGeometry({
        length: 0.25,
        width: 0.21,
        arch: 0.055,
        fold: 0.014,
        rounded: true,
        baseColor: '#769078',
        tipColor: '#BDCDB8',
      });
      for (let i = 0; i < 6; i++) {
        const t = (i + 1) / 7;
        eLeaves.push({ y: t * stemHeight, side: -1, angle: i * 0.58, scale: 1.15 - t * 0.34 });
        eLeaves.push({ y: t * stemHeight + 0.03, side: 1, angle: i * 0.58 + Math.PI, scale: 1.12 - t * 0.34 });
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

  const { petalMat, stemMat, leafMat, stamenMat, centerMat, gypsoMat } = useMemo(() => {
    const bumpTex = getPetalBumpTexture();

    const pMat = new THREE.MeshStandardMaterial({
      vertexColors: true,
      bumpMap: bumpTex,
      bumpScale: 0.008,
      roughness: species === 'rose' || species === 'peony' ? 0.52 : 0.44,
      metalness: 0.02,
      emissive: new THREE.Color(secondaryColor),
      emissiveIntensity: 0.05,
      side: THREE.DoubleSide,
    });

    const sMat = new THREE.MeshStandardMaterial({
      color: species === 'lavender' || species === 'gypsophila' ? '#708672' : PALETTE.stemGreen,
      roughness: 0.72,
      metalness: 0.01,
    });

    const lMat = new THREE.MeshStandardMaterial({
      vertexColors: true,
      bumpMap: bumpTex,
      bumpScale: 0.006,
      roughness: species === 'eucalyptus' ? 0.64 : 0.54,
      metalness: 0.01,
      side: THREE.DoubleSide,
    });

    const stMat = new THREE.MeshStandardMaterial({
      color: '#ECC35D',
      emissive: '#C99635',
      emissiveIntensity: 0.25,
      roughness: 0.42,
    });

    const cMat = new THREE.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.62,
      metalness: 0.03,
    });

    const gMat = new THREE.MeshStandardMaterial({
      color: '#FFFDF8',
      emissive: '#F5E7CE',
      emissiveIntensity: 0.2,
      roughness: 0.48,
    });

    const enableWind = !reducedMotion && windStrength > 0;
    const sssColor =
      species === 'lavender' ? '#D6C8F4' : species === 'daisy' ? '#FFF6E0' : '#F8C6D6';
    applyBotanicalShader(pMat, windPhase, windStrength * 0.5, sssColor, enableWind);
    applyBotanicalShader(lMat, windPhase + 0.7, windStrength * 0.68, '#B8CAA8', enableWind);

    return {
      petalMat: pMat,
      stemMat: sMat,
      leafMat: lMat,
      stamenMat: stMat,
      centerMat: cMat,
      gypsoMat: gMat,
    };
  }, [species, secondaryColor, windPhase, windStrength, reducedMotion]);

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
  ]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;

    currentBloom.current = THREE.MathUtils.lerp(
      currentBloom.current,
      bloomProgress,
      1 - Math.exp(-dt * 3.1)
    );
    const b = currentBloom.current;

    hoverLift.current = THREE.MathUtils.lerp(
      hoverLift.current,
      hovered ? 1 : 0,
      1 - Math.exp(-dt * 7.5)
    );
    tapSpring.current = THREE.MathUtils.lerp(tapSpring.current, 0, 1 - Math.exp(-dt * 5.2));

    if (petalMat.userData.uTime) petalMat.userData.uTime.value = t;
    if (leafMat.userData.uTime) leafMat.userData.uTime.value = t;

    // Independent organic stem breathing + gentle lean toward pointer/tap
    if (rootRef.current && !reducedMotion) {
      const sway = Math.sin(t * 1.1 + windPhase) * 0.026 * windStrength;
      const swayZ = Math.cos(t * 0.85 + windPhase * 1.4) * 0.018 * windStrength;
      const nod = Math.sin(tapSpring.current * Math.PI * 2.2) * tapSpring.current * 0.14;
      rootRef.current.rotation.z = rotation[2] + sway;
      rootRef.current.rotation.x = rotation[0] + swayZ + hoverLift.current * 0.05 + nod;
      rootRef.current.scale.setScalar(scale * (1 + hoverLift.current * 0.05 + tapSpring.current * 0.04));
    } else if (rootRef.current) {
      rootRef.current.scale.setScalar(scale * (1 + hoverLift.current * 0.04));
    }

    // Independent leaf subtle relaxation as flower opens
    if (leafLeftRef.current && leafRightRef.current) {
      leafLeftRef.current.rotation.x = 0.36 + b * 0.14;
      leafRightRef.current.rotation.x = 0.42 + b * 0.14;
    }

    if (headRef.current) {
      if (species === 'lavender') {
        const lavScale = 0.74 + b * 0.26;
        headRef.current.scale.set(lavScale, 0.8 + b * 0.2, lavScale);
      } else {
        headRef.current.scale.setScalar(0.84 + b * 0.16);
      }
    }

    // Component-level staggered petal unfolding (outer guard petals relax before inner heart!)
    if (petalSpecs.length > 0) {
      const n = petalSpecs.length;
      for (let i = 0; i < n; i++) {
        const mesh = petalRefs.current[i];
        if (!mesh) continue;
        const spec = petalSpecs[i];
        const radialNorm = i / Math.max(1, n - 1);
        const petalDelay = (1 - radialNorm) * 0.22;
        const localB = THREE.MathUtils.clamp((b - petalDelay) / (1 - petalDelay), 0, 1);
        const eased = 1 - Math.pow(1 - localB, 3);
        const breath = reducedMotion
          ? 0
          : Math.sin(t * 1.2 + windPhase + i * 0.7) * 0.014 * b + tapSpring.current * 0.06;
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
            position={[stemBend[0] * 0.24, stemHeight * 0.2, stemBend[1] * 0.24]}
            rotation={[0.42, 0.52, -0.22]}
            castShadow
          />
          <mesh
            ref={leafRightRef}
            geometry={leafGeo}
            material={leafMat}
            position={[stemBend[0] * 0.44, stemHeight * 0.36, stemBend[1] * 0.44]}
            rotation={[0.48, -2.45, 0.2]}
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
          {/* Organic green sepals tucked cleanly UNDER receptacle (zero center bleed on daisies!) */}
          {species !== 'lavender' && species !== 'gypsophila' && (
            <group position={[0, species === 'daisy' ? -0.048 : -0.018, 0]}>
              {[0, 1, 2, 3, 4].map((i) => (
                <group key={i} rotation={[0, (i / 5) * Math.PI * 2, 0]}>
                  <mesh
                    geometry={sepalGeo}
                    material={leafMat}
                    position={[0, 0, species === 'daisy' ? 0.04 : 0.025]}
                    rotation={[species === 'daisy' ? 1.48 : 0.92, 0, 0]}
                  />
                </group>
              ))}
            </group>
          )}

          {/* Rose, Peony, Tulip, and Daisy curved botanical petals */}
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

          {/* Daisy rich Fibonacci amber-gold floret disc */}
          {species === 'daisy' && daisyCenterGeo && (
            <mesh geometry={daisyCenterGeo} material={centerMat} position={[0, 0.018, 0]} castShadow />
          )}

          {/* Golden inner stamens for Rose, Peony & Tulip */}
          {(species === 'tulip' || species === 'peony' || species === 'rose') && (
            <group position={[0, 0.045, 0]}>
              {[0, 1, 2, 3, 4, 5, 6].map((i) => {
                const a = (i / 7) * Math.PI * 2;
                const r = species === 'tulip' ? 0.022 : 0.032;
                return (
                  <mesh
                    key={i}
                    position={[Math.cos(a) * r, 0.04, Math.sin(a) * r]}
                    rotation={[Math.sin(a) * 0.25, 0, -Math.cos(a) * 0.25]}
                    material={stamenMat}
                  >
                    <capsuleGeometry args={[0.008, 0.048, 4, 6]} />
                  </mesh>
                );
              })}
            </group>
          )}

          {/* Lavender whorled floral spike */}
          {species === 'lavender' &&
            petalGeoOuter &&
            lavenderFlorets.map((floret, idx) => (
              <group key={idx} position={[0, floret.y, 0]} rotation={[0, floret.angle, 0]}>
                <mesh
                  geometry={petalGeoOuter}
                  material={petalMat}
                  position={[0, 0, floret.radius]}
                  rotation={[0.45, 0, 0]}
                  scale={floret.scale}
                  castShadow
                />
              </group>
            ))}

          {/* Airy Baby's Breath (Gypsophila) pearl clusters */}
          {species === 'gypsophila' &&
            gypsoBuds.map((b, idx) => (
              <group key={idx} position={b.pos} scale={b.scale}>
                <mesh material={gypsoMat}>
                  <dodecahedronGeometry args={[0.026, 0]} />
                </mesh>
              </group>
            ))}
        </group>
      )}
    </group>
  );
};
