import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import {
  createCurvedStemGeometry,
  createDaisyCenterGeometry,
  createLeafGeometry,
  createPetalGeometry,
} from './PetalGeometry';
import { FlowerSpecies, PALETTE } from '../config/experience';

export interface FlowerProps {
  species: FlowerSpecies;
  position?: [number, number, number];
  rotation?: [number, number, number];
  /** Gentle forward tilt of the flower head so the bloom faces the viewer organically */
  headTilt?: [number, number, number];
  scale?: number;
  /** 0 = closed bud, 1 = fully opened bloom */
  bloomProgress?: number;
  color?: string;
  accentColor?: string;
  stemHeight?: number;
  stemBend?: [number, number];
  windStrength?: number;
  windPhase?: number;
  interactive?: boolean;
  hovered?: boolean;
  onClick?: () => void;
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

function applyWindShader(mat: THREE.MeshStandardMaterial, phase: number, strength: number) {
  mat.userData.uTime = { value: 0 };
  mat.userData.uStrength = { value: strength };
  mat.userData.uPhase = { value: phase };

  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = mat.userData.uTime;
    shader.uniforms.uStrength = mat.userData.uStrength;
    shader.uniforms.uPhase = mat.userData.uPhase;

    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
         uniform float uTime;
         uniform float uStrength;
         uniform float uPhase;`
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
         float swayH = clamp(position.y, 0.0, 2.0);
         float breeze = sin(uTime * 1.4 + uPhase + position.x * 2.4) * 0.028 * uStrength * swayH;
         float flutter = cos(uTime * 2.1 + uPhase * 1.3 + position.z * 2.8) * 0.014 * uStrength * swayH;
         transformed.x += breeze;
         transformed.z += flutter;`
      );
  };
  mat.customProgramCacheKey = () => 'botanical-wind-v2';
}

export const Flower: React.FC<FlowerProps> = ({
  species,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  headTilt = [0.22, 0, 0],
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
  const currentBloom = useRef(bloomProgress);
  const hoverLift = useRef(0);

  const primaryColor = useMemo(() => {
    if (color) return color;
    switch (species) {
      case 'tulip':
        return '#FFFBF5';
      case 'peony':
        return '#F2C3D2';
      case 'daisy':
        return '#FFFDF8';
      case 'lavender':
        return '#C8BCE8';
      case 'eucalyptus':
        return '#A8B9A0';
    }
  }, [species, color]);

  const secondaryColor = useMemo(() => {
    if (accentColor) return accentColor;
    switch (species) {
      case 'tulip':
        return '#E8B7C5';
      case 'peony':
        return '#D88FA6';
      case 'daisy':
        return '#E6C267';
      case 'lavender':
        return '#9483C6';
      case 'eucalyptus':
        return '#7D9478';
    }
  }, [species, accentColor]);

  const stemData = useMemo(() => {
    return createCurvedStemGeometry(
      stemHeight,
      stemBend[0],
      stemBend[1],
      species === 'lavender' ? 0.015 : 0.02,
      species === 'lavender' ? 0.009 : 0.013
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
  } = useMemo(() => {
    const specs: PetalSpec[] = [];
    let outerGeo: THREE.BufferGeometry | null = null;
    let innerGeo: THREE.BufferGeometry | null = null;
    let lGeo: THREE.BufferGeometry;
    let dCenter: THREE.BufferGeometry | null = null;
    const eLeaves: { y: number; side: number; angle: number; scale: number }[] = [];
    const lFlorets: { y: number; angle: number; radius: number; scale: number }[] = [];

    // Delicate curved green sepals replacing any sharp geometric calyx cone
    const sepGeo = createPetalGeometry({
      length: 0.14,
      width: 0.078,
      cupDepth: 0.025,
      archCurve: 0.045,
      tipCurl: 0.028,
      ruffleAmp: 0.002,
      tipPointiness: 0.72,
      baseColor: '#4B6450',
      midColor: '#668169',
      tipColor: '#8CA38A',
      segmentsU: 5,
      segmentsV: 6,
    });

    if (species === 'tulip') {
      outerGeo = createPetalGeometry({
        length: 0.46,
        width: 0.29,
        cupDepth: 0.115,
        archCurve: 0.135,
        tipCurl: -0.01,
        ruffleAmp: 0.004,
        tipPointiness: 0.54,
        baseColor: '#F2E5C9',
        midColor: secondaryColor,
        tipColor: primaryColor,
      });
      innerGeo = createPetalGeometry({
        length: 0.43,
        width: 0.26,
        cupDepth: 0.105,
        archCurve: 0.115,
        tipCurl: -0.015,
        ruffleAmp: 0.003,
        tipPointiness: 0.56,
        baseColor: '#F5E9CE',
        midColor: primaryColor,
        tipColor: '#FFFDF9',
      });
      for (let i = 0; i < 3; i++) {
        specs.push({
          angle: (i / 3) * Math.PI * 2,
          tier: 0,
          closedTilt: -0.14,
          openTilt: 0.18,
          scale: 0.95,
          yOffset: 0.01,
          zOffset: 0.016,
          roll: (i - 1) * 0.03,
        });
      }
      for (let i = 0; i < 3; i++) {
        specs.push({
          angle: ((i + 0.5) / 3) * Math.PI * 2,
          tier: 1,
          closedTilt: -0.06,
          openTilt: 0.34,
          scale: 1.03,
          yOffset: 0,
          zOffset: 0.028,
          roll: (i - 1) * 0.04,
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
      // Pillowy, deeply cupped rose-peony petals (never flat pancakes!)
      outerGeo = createPetalGeometry({
        length: 0.4,
        width: 0.36,
        cupDepth: 0.12,
        archCurve: 0.15,
        tipCurl: 0.025,
        ruffleAmp: 0.02,
        ruffleFreq: 3.5,
        veinDepth: 0.005,
        tipPointiness: 0.46,
        baseColor: secondaryColor,
        midColor: primaryColor,
        tipColor: '#FFF7FA',
        segmentsU: 10,
        segmentsV: 12,
      });
      innerGeo = createPetalGeometry({
        length: 0.31,
        width: 0.28,
        cupDepth: 0.115,
        archCurve: 0.12,
        tipCurl: -0.005,
        ruffleAmp: 0.024,
        ruffleFreq: 4.0,
        tipPointiness: 0.48,
        baseColor: '#DDA0AE',
        midColor: secondaryColor,
        tipColor: primaryColor,
        segmentsU: 8,
        segmentsV: 10,
      });

      // 5 lush bowl-shaped concentric tiers (31 curved overlapping petals)
      const tiers = [
        { count: 5, closed: -0.34, open: -0.1, s: 0.56, y: 0.065, z: 0.012 },
        { count: 6, closed: -0.26, open: 0.08, s: 0.72, y: 0.05, z: 0.022 },
        { count: 6, closed: -0.18, open: 0.28, s: 0.86, y: 0.036, z: 0.032 },
        { count: 7, closed: -0.1, open: 0.48, s: 0.98, y: 0.02, z: 0.042 },
        { count: 7, closed: -0.02, open: 0.68, s: 1.08, y: 0.006, z: 0.052 },
      ];
      tiers.forEach((t, ti) => {
        for (let i = 0; i < t.count; i++) {
          const jitter = Math.sin(i * 12.7 + ti * 5.3) * 0.075;
          specs.push({
            angle: (i / t.count) * Math.PI * 2 + ti * 0.48 + jitter * 0.35,
            tier: ti < 2 ? 0 : 1,
            closedTilt: t.closed,
            openTilt: t.open + jitter * 0.2,
            scale: t.s * (0.95 + Math.abs(jitter) * 0.7),
            yOffset: t.y,
            zOffset: t.z,
            roll: jitter * 0.4,
          });
        }
      });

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
        length: 0.33,
        width: 0.088,
        cupDepth: 0.02,
        archCurve: 0.05,
        tipCurl: 0.035,
        ruffleAmp: 0.003,
        tipPointiness: 0.66,
        baseColor: '#F7EFE0',
        midColor: primaryColor,
        tipColor: '#FFFFFF',
        segmentsU: 6,
        segmentsV: 10,
      });
      innerGeo = outerGeo;
      dCenter = createDaisyCenterGeometry(0.115);

      const count = 18;
      for (let i = 0; i < count; i++) {
        const jitter = Math.sin(i * 7.3) * 0.05;
        specs.push({
          angle: (i / count) * Math.PI * 2 + jitter * 0.2,
          tier: i % 2,
          closedTilt: -0.05,
          openTilt: 1.18 + (i % 2) * 0.1 + jitter,
          scale: 0.92 + (i % 3) * 0.06,
          yOffset: 0.012 + (i % 2) * 0.006,
          zOffset: 0.065,
          roll: jitter * 0.4,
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
        length: 0.12,
        width: 0.075,
        cupDepth: 0.03,
        archCurve: 0.035,
        tipCurl: 0.015,
        ruffleAmp: 0.004,
        tipPointiness: 0.55,
        baseColor: '#7868AB',
        midColor: secondaryColor,
        tipColor: primaryColor,
        segmentsU: 5,
        segmentsV: 7,
      });
      innerGeo = outerGeo;
      for (let w = 0; w < 10; w++) {
        const t = w / 9;
        const y = -0.15 + t * 0.6;
        const floretsInWhorl = w > 7 ? 3 : 4;
        for (let f = 0; f < floretsInWhorl; f++) {
          lFlorets.push({
            y: y + (f % 2) * 0.018,
            angle: (f / floretsInWhorl) * Math.PI * 2 + w * 0.85,
            radius: 0.025 * (1 - t * 0.45),
            scale: 1.06 - t * 0.42,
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
    } else {
      lGeo = createLeafGeometry({
        length: 0.25,
        width: 0.21,
        arch: 0.055,
        fold: 0.014,
        rounded: true,
        baseColor: '#7A937C',
        tipColor: '#BACCB5',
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
    };
  }, [species, primaryColor, secondaryColor, stemHeight]);

  // Soft velvet-like botanical materials with subtle warm subsurface bounce
  const { petalMat, stemMat, leafMat, stamenMat, centerMat } = useMemo(() => {
    const pMat = new THREE.MeshStandardMaterial({
      vertexColors: true,
      roughness: species === 'peony' ? 0.56 : 0.48,
      metalness: 0.01,
      emissive: new THREE.Color(primaryColor),
      emissiveIntensity: 0.08,
      side: THREE.DoubleSide,
    });
    const sMat = new THREE.MeshStandardMaterial({
      color: species === 'lavender' ? '#758A77' : PALETTE.stemGreen,
      roughness: 0.72,
      metalness: 0.01,
    });
    const lMat = new THREE.MeshStandardMaterial({
      vertexColors: true,
      roughness: species === 'eucalyptus' ? 0.66 : 0.58,
      metalness: 0.01,
      side: THREE.DoubleSide,
    });
    const stMat = new THREE.MeshStandardMaterial({
      color: '#ECC66C',
      emissive: '#C4963A',
      emissiveIntensity: 0.22,
      roughness: 0.45,
    });
    const cMat = new THREE.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.6,
      metalness: 0.03,
    });

    if (!reducedMotion && windStrength > 0) {
      applyWindShader(pMat, windPhase, windStrength * 0.5);
      applyWindShader(lMat, windPhase + 0.7, windStrength * 0.7);
    }

    return {
      petalMat: pMat,
      stemMat: sMat,
      leafMat: lMat,
      stamenMat: stMat,
      centerMat: cMat,
    };
  }, [species, primaryColor, windPhase, windStrength, reducedMotion]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;

    currentBloom.current = THREE.MathUtils.lerp(
      currentBloom.current,
      bloomProgress,
      1 - Math.exp(-dt * 3.6)
    );
    const b = currentBloom.current;

    hoverLift.current = THREE.MathUtils.lerp(
      hoverLift.current,
      hovered ? 1 : 0,
      1 - Math.exp(-dt * 7)
    );

    if (petalMat.userData.uTime) petalMat.userData.uTime.value = t;
    if (leafMat.userData.uTime) leafMat.userData.uTime.value = t;

    if (rootRef.current && !reducedMotion) {
      const sway = Math.sin(t * 1.12 + windPhase) * 0.028 * windStrength;
      const swayZ = Math.cos(t * 0.88 + windPhase * 1.4) * 0.02 * windStrength;
      rootRef.current.rotation.z = rotation[2] + sway;
      rootRef.current.rotation.x = rotation[0] + swayZ + hoverLift.current * 0.04;
      rootRef.current.scale.setScalar(scale * (1 + hoverLift.current * 0.055));
    } else if (rootRef.current) {
      rootRef.current.scale.setScalar(scale * (1 + hoverLift.current * 0.04));
    }

    if (headRef.current) {
      if (species === 'lavender') {
        const lavScale = 0.74 + b * 0.26;
        headRef.current.scale.set(lavScale, 0.8 + b * 0.2, lavScale);
      } else {
        headRef.current.scale.setScalar(0.8 + b * 0.2);
      }
    }

    if (petalSpecs.length > 0) {
      for (let i = 0; i < petalSpecs.length; i++) {
        const mesh = petalRefs.current[i];
        if (!mesh) continue;
        const spec = petalSpecs[i];
        const tierDelay = spec.tier === 0 ? 0.16 : 0.0;
        const localB = THREE.MathUtils.clamp((b - tierDelay) / (1 - tierDelay), 0, 1);
        const eased = 1 - Math.pow(1 - localB, 3);
        const breath = reducedMotion ? 0 : Math.sin(t * 1.25 + windPhase + i) * 0.015 * b;
        mesh.rotation.x = THREE.MathUtils.lerp(spec.closedTilt, spec.openTilt, eased) + breath;
      }
    }
  });

  const handleClick = (e: { stopPropagation: () => void }) => {
    if (!interactive || !onClick) return;
    e.stopPropagation();
    onClick();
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
        <mesh position={[stemData.tipPosition.x, stemData.tipPosition.y + 0.16, stemData.tipPosition.z]}>
          <sphereGeometry args={[0.44, 8, 8]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>
      )}

      {showStem && (
        <mesh geometry={stemData.geometry} material={stemMat} castShadow receiveShadow />
      )}

      {showStem && species !== 'eucalyptus' && (
        <>
          <mesh
            geometry={leafGeo}
            material={leafMat}
            position={[stemBend[0] * 0.24, stemHeight * 0.2, stemBend[1] * 0.24]}
            rotation={[0.42, 0.52, -0.22]}
            castShadow
          />
          <mesh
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
          rotation={species === 'lavender' ? [0, 0, 0] : headTilt}
        >
          {/* Organic curved green botanical sepals hugging the flower receptacle */}
          {species !== 'lavender' && (
            <group position={[0, -0.01, 0]}>
              {[0, 1, 2, 3, 4].map((i) => (
                <group key={i} rotation={[0, (i / 5) * Math.PI * 2, 0]}>
                  <mesh
                    geometry={sepalGeo}
                    material={leafMat}
                    position={[0, 0, 0.025]}
                    rotation={[0.88, 0, 0]}
                  />
                </group>
              ))}
            </group>
          )}

          {species !== 'lavender' &&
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
            <mesh geometry={daisyCenterGeo} material={centerMat} position={[0, 0.02, 0]} castShadow />
          )}

          {(species === 'tulip' || species === 'peony') && (
            <group position={[0, 0.055, 0]}>
              {[0, 1, 2, 3, 4, 5, 6].map((i) => {
                const a = (i / 7) * Math.PI * 2;
                const r = species === 'peony' ? 0.038 : 0.024;
                return (
                  <mesh
                    key={i}
                    position={[Math.cos(a) * r, 0.045, Math.sin(a) * r]}
                    rotation={[Math.sin(a) * 0.25, 0, -Math.cos(a) * 0.25]}
                    material={stamenMat}
                  >
                    <capsuleGeometry args={[0.0085, 0.05, 4, 6]} />
                  </mesh>
                );
              })}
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
                  rotation={[0.45, 0, 0]}
                  scale={floret.scale}
                  castShadow
                />
              </group>
            ))}
        </group>
      )}
    </group>
  );
};
