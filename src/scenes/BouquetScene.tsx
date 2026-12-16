import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { EXPERIENCE_CONFIG, FlowerSpecies, PALETTE } from '../config/experience';
import { Flower } from '../three/Flower';
import {
  createFloristPaperSheetGeometry,
  createSilkBowLoopGeometry,
  createSilkRibbonTailGeometry,
  getCottonPaperTexture,
} from '../three/PetalGeometry';

interface BouquetFlowerSpec {
  species: FlowerSpecies;
  pos: [number, number, number];
  rot: [number, number, number];
  headTilt?: [number, number, number];
  scale: number;
  stemHeight: number;
  stemBend: [number, number];
  color?: string;
  accentColor?: string;
  delay: number;
  dew?: boolean;
}

/**
 * Professionally proportioned florist-dome composition:
 * - Central hero English blush rose surrounded by balanced tiers of cupped peonies,
 *   ivory tulips, delicate golden daisies, lavender spires, airy baby's-breath, and eucalyptus.
 * - Every stem converges tightly inside the waist; every bloom sits cleanly above the front V-collar.
 */
const BOUQUET_COMPOSITION: BouquetFlowerSpec[] = [
  // Back & outer silver-dollar eucalyptus foliage frame
  { species: 'eucalyptus', pos: [-0.04, -0.34, -0.06], rot: [-0.2, 0.3, 0.5], scale: 0.9, stemHeight: 1.42, stemBend: [-0.14, -0.04], delay: 0.0 },
  { species: 'eucalyptus', pos: [0.04, -0.34, -0.06], rot: [-0.2, -0.34, -0.5], scale: 0.9, stemHeight: 1.4, stemBend: [0.14, -0.04], delay: 0.04 },
  { species: 'eucalyptus', pos: [0.0, -0.32, -0.09], rot: [-0.3, 0.05, 0.04], scale: 0.96, stemHeight: 1.48, stemBend: [0.03, -0.1], delay: 0.08 },
  { species: 'eucalyptus', pos: [-0.06, -0.34, 0.01], rot: [0.14, 0.65, 0.56], scale: 0.82, stemHeight: 1.24, stemBend: [-0.1, 0.04], delay: 0.12 },
  { species: 'eucalyptus', pos: [0.06, -0.34, 0.01], rot: [0.14, -0.65, -0.56], scale: 0.82, stemHeight: 1.24, stemBend: [0.1, 0.04], delay: 0.16 },

  // Airy gypsophila (baby's breath) filler softening gaps between hero blooms
  { species: 'gypsophila', pos: [-0.04, -0.3, 0.02], rot: [0.22, 0.4, 0.36], scale: 0.88, stemHeight: 1.32, stemBend: [-0.07, 0.03], delay: 0.18 },
  { species: 'gypsophila', pos: [0.04, -0.3, 0.02], rot: [0.2, -0.45, -0.36], scale: 0.88, stemHeight: 1.32, stemBend: [0.07, 0.03], delay: 0.21 },
  { species: 'gypsophila', pos: [0.0, -0.28, -0.04], rot: [-0.12, 0.15, 0.12], scale: 0.86, stemHeight: 1.38, stemBend: [-0.02, -0.04], delay: 0.23 },

  // Fragrant lavender spires adding refined vertical rhythm
  { species: 'lavender', pos: [-0.04, -0.28, -0.06], rot: [-0.18, 0.35, 0.3], scale: 0.9, stemHeight: 1.4, stemBend: [-0.06, -0.04], delay: 0.25 },
  { species: 'lavender', pos: [0.05, -0.28, -0.06], rot: [-0.16, -0.4, -0.32], scale: 0.88, stemHeight: 1.42, stemBend: [0.06, -0.04], delay: 0.28 },
  { species: 'lavender', pos: [-0.01, -0.26, -0.08], rot: [-0.24, 0.12, 0.07], scale: 0.94, stemHeight: 1.46, stemBend: [-0.02, -0.05], delay: 0.31 },
  { species: 'lavender', pos: [0.06, -0.3, -0.01], rot: [0.08, -0.75, -0.42], scale: 0.84, stemHeight: 1.3, stemBend: [0.06, 0.02], delay: 0.33 },

  // Silky ivory & blush-tipped tulips framing the mid-upper crown
  { species: 'tulip', pos: [-0.04, -0.28, -0.01], rot: [0.1, 0.3, 0.28], headTilt: [0.22, 0, 0], scale: 0.86, stemHeight: 1.28, stemBend: [-0.05, 0.02], color: '#FCF4E9', accentColor: '#E29CB2', delay: 0.36 },
  { species: 'tulip', pos: [0.04, -0.28, -0.01], rot: [0.1, -0.38, -0.28], headTilt: [0.22, 0, 0], scale: 0.88, stemHeight: 1.3, stemBend: [0.05, 0.02], color: '#FAF0E6', accentColor: '#DC92AA', delay: 0.4 },
  { species: 'tulip', pos: [0.0, -0.26, -0.05], rot: [-0.12, 0.16, 0.03], headTilt: [0.18, 0, 0], scale: 0.92, stemHeight: 1.36, stemBend: [-0.02, -0.04], color: '#FFFBF4', accentColor: '#E4A3B8', delay: 0.44 },
  { species: 'tulip', pos: [-0.06, -0.3, 0.04], rot: [0.28, 0.46, 0.4], headTilt: [0.26, 0, 0], scale: 0.82, stemHeight: 1.18, stemBend: [-0.05, 0.04], color: '#F6E4EA', accentColor: '#D689A2', delay: 0.47 },
  { species: 'tulip', pos: [0.06, -0.3, 0.04], rot: [0.26, -0.46, -0.4], headTilt: [0.26, 0, 0], scale: 0.82, stemHeight: 1.18, stemBend: [0.05, 0.04], color: '#FCF5EB', accentColor: '#E6B89C', delay: 0.5 },

  // CENTRAL FOCAL ENGLISH GARDEN ROSE + supporting velvety blush peonies
  { species: 'rose', pos: [0.0, -0.26, 0.03], rot: [0.2, 0.1, -0.02], headTilt: [0.3, 0, 0], scale: 0.96, stemHeight: 1.2, stemBend: [0.02, 0.02], color: '#E8A4BA', accentColor: '#B35374', delay: 0.53, dew: true },
  { species: 'peony', pos: [-0.05, -0.28, 0.05], rot: [0.32, 0.3, 0.26], headTilt: [0.34, 0, 0], scale: 0.88, stemHeight: 1.12, stemBend: [-0.04, 0.04], color: '#F1BDD0', accentColor: '#C46C8A', delay: 0.57 },
  { species: 'peony', pos: [0.05, -0.28, 0.05], rot: [0.3, -0.3, -0.26], headTilt: [0.34, 0, 0], scale: 0.88, stemHeight: 1.12, stemBend: [0.04, 0.04], color: '#E69FB6', accentColor: '#B85B7B', delay: 0.61 },
  { species: 'rose', pos: [-0.03, -0.26, -0.03], rot: [-0.04, 0.72, 0.2], headTilt: [0.22, 0, 0], scale: 0.86, stemHeight: 1.28, stemBend: [-0.03, -0.03], color: '#EDB3C6', accentColor: '#BE6483', delay: 0.65 },
  { species: 'rose', pos: [0.04, -0.26, -0.03], rot: [-0.06, -0.62, -0.2], headTilt: [0.22, 0, 0], scale: 0.86, stemHeight: 1.28, stemBend: [0.03, -0.03], color: '#F4C9D7', accentColor: '#CA7492', delay: 0.69 },

  // Dainty golden-spiral daisies perched cleanly above the front V-collar
  { species: 'daisy', pos: [-0.02, -0.28, 0.08], rot: [0.46, 0.12, 0.2], headTilt: [0.42, 0, 0], scale: 0.74, stemHeight: 1.1, stemBend: [-0.02, 0.05], delay: 0.72 },
  { species: 'daisy', pos: [0.03, -0.28, 0.08], rot: [0.44, -0.16, -0.2], headTilt: [0.42, 0, 0], scale: 0.72, stemHeight: 1.09, stemBend: [0.02, 0.05], delay: 0.75 },
  { species: 'daisy', pos: [-0.06, -0.28, 0.0], rot: [0.16, 0.58, 0.44], headTilt: [0.28, 0, 0], scale: 0.72, stemHeight: 1.16, stemBend: [-0.05, 0.01], delay: 0.78 },
  { species: 'daisy', pos: [0.06, -0.28, 0.0], rot: [0.14, -0.62, -0.44], headTilt: [0.28, 0, 0], scale: 0.72, stemHeight: 1.16, stemBend: [0.05, 0.01], delay: 0.81 },
];

function createGiftTagTexture(text: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#FFFDF9';
    ctx.fillRect(0, 0, 512, 256);

    for (let i = 0; i < 650; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(180,160,130,0.05)' : 'rgba(255,255,255,0.12)';
      ctx.fillRect(Math.random() * 512, Math.random() * 256, 2, 2);
    }

    ctx.strokeStyle = '#CFAE7A';
    ctx.lineWidth = 4;
    ctx.strokeRect(18, 18, 476, 220);
    ctx.lineWidth = 1.4;
    ctx.strokeRect(27, 27, 458, 202);

    // Brass eyelet hole on left
    ctx.beginPath();
    ctx.arc(54, 128, 10, 0, Math.PI * 2);
    ctx.fillStyle = '#E3D5BD';
    ctx.fill();
    ctx.strokeStyle = '#BC9F6B';
    ctx.lineWidth = 3;
    ctx.stroke();

    // Small embossed floral emblem on right
    ctx.save();
    ctx.translate(432, 128);
    ctx.fillStyle = '#E1A4B8';
    for (let i = 0; i < 5; i++) {
      ctx.rotate((Math.PI * 2) / 5);
      ctx.beginPath();
      ctx.ellipse(0, -14, 6, 11, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.beginPath();
    ctx.arc(0, 0, 5, 0, Math.PI * 2);
    ctx.fillStyle = '#D2B582';
    ctx.fill();
    ctx.restore();

    ctx.direction = 'rtl';
    ctx.fillStyle = '#2B3E33';
    ctx.font = '500 64px "Vazirmatn", "Tahoma", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, 256, 134);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

function createSoftShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const g = ctx.createRadialGradient(128, 128, 8, 128, 128, 122);
    g.addColorStop(0, 'rgba(62, 54, 46, 0.24)');
    g.addColorStop(0.5, 'rgba(62, 54, 46, 0.09)');
    g.addColorStop(1, 'rgba(62, 54, 46, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

interface BouquetSceneProps {
  active: boolean;
  userRotationY: number;
  userTiltX: number;
  onFlowerTouch?: (worldPos: THREE.Vector3, color: string) => void;
  reducedMotion: boolean;
}

export const BouquetScene: React.FC<BouquetSceneProps> = ({
  active,
  userRotationY,
  userTiltX,
  onFlowerTouch,
  reducedMotion,
}) => {
  const rootRef = useRef<THREE.Group>(null);
  const spinGroupRef = useRef<THREE.Group>(null);
  const flowerRefs = useRef<(THREE.Group | null)[]>([]);
  const wrapGroupRef = useRef<THREE.Group>(null);
  const ribbonTailsRef = useRef<THREE.Group>(null);
  const tagRef = useRef<THREE.Group>(null);

  const assembleTime = useRef(0);
  const wasVisible = useRef(false);
  const visScale = useRef(active ? 1 : 0);
  // Start at a flattering editorial three-quarter angle
  const smoothRotY = useRef(0.24);
  const smoothTiltX = useRef(0);
  const prevRotY = useRef(0.24);

  const {
    backSheetGeo,
    tissueBackGeo,
    leftWingGeo,
    rightWingGeo,
    frontLeftCollarGeo,
    frontRightCollarGeo,
    bowLeftGeo,
    bowRightGeo,
    tailLeftGeo,
    tailRightGeo,
    paperMatOuter,
    paperMatInner,
    silkMat,
    tagTexture,
    shadowTex,
  } = useMemo(() => {
    const paperTex = getCottonPaperTexture();

    // 5-Sheet Couture Parisian Florist Parchment Architecture:
    // Tall back fan + cream inner tissue + twin sculpted side wings + low front V-fold wrap (zero bloom clipping!)
    const back = createFloristPaperSheetGeometry({
      height: 1.56,
      arcSpan: Math.PI * 1.05,
      centerAngle: -Math.PI * 0.5,
      topRadius: 0.64,
      bottomRadius: 0.14,
      flareOut: 0.2,
      peakHeight: 0.34,
      foldCrease: 0.032,
    });
    const tissue = createFloristPaperSheetGeometry({
      height: 1.62,
      arcSpan: Math.PI * 0.92,
      centerAngle: -Math.PI * 0.5,
      topRadius: 0.59,
      bottomRadius: 0.135,
      flareOut: 0.16,
      peakHeight: 0.3,
      foldCrease: 0.025,
    });
    const lWing = createFloristPaperSheetGeometry({
      height: 1.32,
      arcSpan: Math.PI * 0.72,
      centerAngle: Math.PI * 0.96,
      topRadius: 0.58,
      bottomRadius: 0.15,
      flareOut: 0.14,
      peakHeight: 0.2,
      foldCrease: 0.026,
    });
    const rWing = createFloristPaperSheetGeometry({
      height: 1.32,
      arcSpan: Math.PI * 0.72,
      centerAngle: Math.PI * 0.04,
      topRadius: 0.59,
      bottomRadius: 0.155,
      flareOut: 0.14,
      peakHeight: 0.2,
      foldCrease: 0.026,
    });
    const fLeft = createFloristPaperSheetGeometry({
      height: 0.96,
      arcSpan: Math.PI * 0.58,
      centerAngle: Math.PI * 0.66,
      topRadius: 0.44,
      bottomRadius: 0.16,
      flareOut: 0.08,
      peakHeight: 0.12,
      foldCrease: 0.018,
    });
    const fRight = createFloristPaperSheetGeometry({
      height: 0.96,
      arcSpan: Math.PI * 0.58,
      centerAngle: Math.PI * 0.34,
      topRadius: 0.45,
      bottomRadius: 0.165,
      flareOut: 0.08,
      peakHeight: 0.12,
      foldCrease: 0.018,
    });

    const pOuter = new THREE.MeshPhysicalMaterial({
      map: paperTex,
      vertexColors: true,
      color: '#FFFDF8',
      roughness: 0.86,
      metalness: 0.0,
      sheen: 0.28,
      sheenRoughness: 0.8,
      sheenColor: new THREE.Color('#FFF6E8'),
      side: THREE.DoubleSide,
    });

    const pInner = new THREE.MeshPhysicalMaterial({
      map: paperTex,
      vertexColors: true,
      color: '#FAF0E2',
      roughness: 0.88,
      metalness: 0.0,
      side: THREE.DoubleSide,
    });

    const sMat = new THREE.MeshPhysicalMaterial({
      color: PALETTE.champagneGold,
      roughness: 0.3,
      metalness: 0.2,
      sheen: 0.9,
      sheenRoughness: 0.35,
      sheenColor: new THREE.Color('#FFF5E2'),
      side: THREE.DoubleSide,
    });

    return {
      backSheetGeo: back,
      tissueBackGeo: tissue,
      leftWingGeo: lWing,
      rightWingGeo: rWing,
      frontLeftCollarGeo: fLeft,
      frontRightCollarGeo: fRight,
      bowLeftGeo: createSilkBowLoopGeometry(-1),
      bowRightGeo: createSilkBowLoopGeometry(1),
      tailLeftGeo: createSilkRibbonTailGeometry(-1),
      tailRightGeo: createSilkRibbonTailGeometry(1),
      paperMatOuter: pOuter,
      paperMatInner: pInner,
      silkMat: sMat,
      tagTexture: createGiftTagTexture(EXPERIENCE_CONFIG.chapter4.tagText),
      shadowTex: createSoftShadowTexture(),
    };
  }, []);

  useEffect(() => {
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        const fresh = createGiftTagTexture(EXPERIENCE_CONFIG.chapter4.tagText);
        tagTexture.image = fresh.image;
        tagTexture.needsUpdate = true;
        fresh.dispose();
      });
    }
    return () => {
      backSheetGeo.dispose();
      tissueBackGeo.dispose();
      leftWingGeo.dispose();
      rightWingGeo.dispose();
      frontLeftCollarGeo.dispose();
      frontRightCollarGeo.dispose();
      bowLeftGeo.dispose();
      bowRightGeo.dispose();
      tailLeftGeo.dispose();
      tailRightGeo.dispose();
      paperMatOuter.dispose();
      paperMatInner.dispose();
      silkMat.dispose();
      tagTexture.dispose();
      shadowTex.dispose();
    };
  }, [
    backSheetGeo,
    tissueBackGeo,
    leftWingGeo,
    rightWingGeo,
    frontLeftCollarGeo,
    frontRightCollarGeo,
    bowLeftGeo,
    bowRightGeo,
    tailLeftGeo,
    tailRightGeo,
    paperMatOuter,
    paperMatInner,
    silkMat,
    tagTexture,
    shadowTex,
  ]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;

    if (active && !wasVisible.current) {
      assembleTime.current = reducedMotion ? 4.5 : 0;
      wasVisible.current = true;
    } else if (!active) {
      wasVisible.current = false;
    }

    if (active) assembleTime.current = Math.min(5, assembleTime.current + dt);

    const targetScale = active ? 0.95 : 0;
    visScale.current = THREE.MathUtils.lerp(visScale.current, targetScale, 1 - Math.exp(-dt * 6.8));

    if (rootRef.current) {
      const show = visScale.current > 0.03;
      rootRef.current.visible = show;
      if (show) {
        rootRef.current.scale.setScalar(visScale.current);
        rootRef.current.position.y = THREE.MathUtils.lerp(
          rootRef.current.position.y,
          0.02 + (reducedMotion ? 0 : Math.sin(t * 1.05) * 0.024),
          1 - Math.exp(-dt * 3.5)
        );
      }
    }

    const autoSpin = reducedMotion ? 0.24 : 0.24 + t * 0.18;
    const targetRotY = autoSpin + userRotationY;
    smoothRotY.current = THREE.MathUtils.lerp(smoothRotY.current, targetRotY, 1 - Math.exp(-dt * 6.5));
    smoothTiltX.current = THREE.MathUtils.lerp(smoothTiltX.current, userTiltX, 1 - Math.exp(-dt * 6.5));

    const rotVel = (smoothRotY.current - prevRotY.current) / Math.max(0.008, dt);
    prevRotY.current = smoothRotY.current;

    if (spinGroupRef.current) {
      spinGroupRef.current.rotation.y = smoothRotY.current;
      spinGroupRef.current.rotation.x = 0.09 + smoothTiltX.current;
    }

    const aT = assembleTime.current;
    for (let i = 0; i < BOUQUET_COMPOSITION.length; i++) {
      const grp = flowerRefs.current[i];
      if (!grp) continue;
      const spec = BOUQUET_COMPOSITION[i];
      const localP = THREE.MathUtils.clamp((aT - spec.delay * 1.35) / 0.9, 0, 1);
      const eased = 1 - Math.pow(1 - localP, 3);
      grp.scale.setScalar(0.001 + eased * 0.999);
      grp.position.set(
        spec.pos[0] * eased,
        spec.pos[1] - (1 - eased) * 0.45,
        spec.pos[2] * eased
      );
      grp.rotation.set(
        spec.rot[0] * eased,
        spec.rot[1] + (1 - eased) * 0.28,
        spec.rot[2] * eased
      );
    }

    if (wrapGroupRef.current) {
      const wrapP = THREE.MathUtils.clamp((aT - 0.3) / 1.0, 0, 1);
      const wrapEase = 1 - Math.pow(1 - wrapP, 3);
      wrapGroupRef.current.scale.set(
        0.5 + wrapEase * 0.5,
        0.01 + wrapEase * 0.99,
        0.5 + wrapEase * 0.5
      );
      wrapGroupRef.current.position.y = -0.34 - (1 - wrapEase) * 0.3;
    }

    if (ribbonTailsRef.current && !reducedMotion) {
      const targetSway = THREE.MathUtils.clamp(-rotVel * 0.14, -0.4, 0.4) + Math.sin(t * 1.55) * 0.035;
      ribbonTailsRef.current.rotation.z = THREE.MathUtils.lerp(
        ribbonTailsRef.current.rotation.z,
        targetSway,
        1 - Math.exp(-dt * 5)
      );
    }

    if (tagRef.current && !reducedMotion) {
      const tagSway = -0.16 + THREE.MathUtils.clamp(-rotVel * 0.18, -0.42, 0.42) + Math.sin(t * 1.75) * 0.045;
      tagRef.current.rotation.z = THREE.MathUtils.lerp(tagRef.current.rotation.z, tagSway, 1 - Math.exp(-dt * 5));
      tagRef.current.rotation.y = 0.12 + Math.cos(t * 1.35) * 0.06;
    }
  });

  return (
    <group ref={rootRef} position={[0, 0.02, 0]}>
      {/* Soft warm studio pedestal contact shadow underneath the bouquet */}
      <mesh position={[0, -1.04, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[2.2, 2.2]} />
        <meshBasicMaterial map={shadowTex} transparent depthWrite={false} />
      </mesh>

      <group ref={spinGroupRef}>
        {BOUQUET_COMPOSITION.map((spec, idx) => (
          <group
            key={idx}
            ref={(el) => {
              flowerRefs.current[idx] = el;
            }}
            position={spec.pos}
            rotation={spec.rot}
          >
            <Flower
              species={spec.species}
              headTilt={spec.headTilt ?? [0.22, 0, 0]}
              scale={spec.scale}
              stemHeight={spec.stemHeight}
              stemBend={spec.stemBend}
              color={spec.color}
              accentColor={spec.accentColor}
              bloomProgress={1}
              windStrength={0.22}
              windPhase={idx * 0.65}
              showDewdrops={spec.dew}
              interactive={spec.species !== 'eucalyptus' && spec.species !== 'gypsophila'}
              onClick={(wp) => onFlowerTouch?.(wp, spec.accentColor ?? '#E8B7C5')}
              reducedMotion={reducedMotion}
            />
          </group>
        ))}

        {/* 5-Sheet Couture Ivory Parchment Wrap + Silk Satin Bow + Hanging "برای آتنا" Tag */}
        <group ref={wrapGroupRef} position={[0, -0.34, 0]}>
          <mesh geometry={tissueBackGeo} material={paperMatInner} position={[0, 0.3, -0.015]} castShadow receiveShadow />
          <mesh geometry={backSheetGeo} material={paperMatOuter} position={[0, 0.28, -0.03]} castShadow receiveShadow />
          <mesh geometry={leftWingGeo} material={paperMatInner} position={[-0.015, 0.14, 0.0]} castShadow receiveShadow />
          <mesh geometry={rightWingGeo} material={paperMatOuter} position={[0.015, 0.13, 0.008]} castShadow receiveShadow />
          <mesh geometry={frontLeftCollarGeo} material={paperMatOuter} position={[-0.01, -0.02, 0.018]} castShadow receiveShadow />
          <mesh geometry={frontRightCollarGeo} material={paperMatInner} position={[0.01, -0.03, 0.025]} castShadow receiveShadow />

          {/* Tapered lower stem wrap handle */}
          <mesh position={[0, -0.24, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.165, 0.115, 0.58, 24, 1, false]} />
            <meshStandardMaterial color="#F3E7D6" roughness={0.86} />
          </mesh>

          {/* Couture Champagne Silk Ribbon Waist, Bow & Tag positioned cleanly proud in +Z */}
          <group position={[0, -0.04, 0]}>
            {/* Wide wrapped silk satin waist collar */}
            <mesh castShadow>
              <cylinderGeometry args={[0.195, 0.19, 0.11, 32, 1, true]} />
              <primitive object={silkMat} attach="material" />
            </mesh>

            {/* Front pleated satin knot cleanly outside the wrap */}
            <mesh position={[0, 0, 0.22]} scale={[1.25, 0.88, 0.72]} castShadow>
              <sphereGeometry args={[0.046, 16, 14]} />
              <primitive object={silkMat} attach="material" />
            </mesh>

            {/* Twin sculpted flat satin bow loops proud of the paper wrap */}
            <mesh geometry={bowLeftGeo} material={silkMat} position={[0, 0, 0.215]} castShadow />
            <mesh geometry={bowRightGeo} material={silkMat} position={[0, 0, 0.215]} castShadow />

            {/* Flowing swallowtail silk ribbon tails reacting dynamically to drag inertia */}
            <group ref={ribbonTailsRef} position={[0, -0.01, 0.21]}>
              <mesh geometry={tailLeftGeo} material={silkMat} castShadow />
              <mesh geometry={tailRightGeo} material={silkMat} castShadow />
            </group>

            {/* Physical hanging ivory gift tag reading "برای آتنا" */}
            <group ref={tagRef} position={[0.19, 0.01, 0.23]} rotation={[0.04, 0.12, -0.16]}>
              <mesh position={[-0.035, -0.055, 0]} rotation={[0, 0, 0.3]}>
                <cylinderGeometry args={[0.0032, 0.0032, 0.14, 6]} />
                <meshStandardMaterial color="#C8AE7D" roughness={0.38} metalness={0.45} />
              </mesh>
              <mesh position={[0.11, -0.17, 0.014]} castShadow>
                <boxGeometry args={[0.46, 0.23, 0.012]} />
                <meshStandardMaterial
                  map={tagTexture}
                  roughness={0.65}
                  metalness={0.04}
                />
              </mesh>
            </group>
          </group>
        </group>
      </group>
    </group>
  );
};
