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
}

// Haute-couture Parisian florist hierarchy:
// Every stem converges neatly inside the open-front paper waist, and every bloom rises proudly ABOVE the wrap collar (zero clipping!)
const BOUQUET_COMPOSITION: BouquetFlowerSpec[] = [
  // Outer silver-dollar eucalyptus crown framing the tall back collar
  { species: 'eucalyptus', pos: [-0.05, -0.28, -0.07], rot: [-0.22, 0.32, 0.56], scale: 1.02, stemHeight: 1.58, stemBend: [-0.14, -0.04], delay: 0.0 },
  { species: 'eucalyptus', pos: [0.05, -0.28, -0.07], rot: [-0.22, -0.35, -0.56], scale: 1.02, stemHeight: 1.56, stemBend: [0.14, -0.04], delay: 0.04 },
  { species: 'eucalyptus', pos: [0.0, -0.26, -0.11], rot: [-0.34, 0.06, 0.04], scale: 1.08, stemHeight: 1.64, stemBend: [0.03, -0.1], delay: 0.08 },
  { species: 'eucalyptus', pos: [-0.08, -0.28, 0.02], rot: [0.16, 0.72, 0.62], scale: 0.92, stemHeight: 1.38, stemBend: [-0.1, 0.05], delay: 0.12 },
  { species: 'eucalyptus', pos: [0.08, -0.28, 0.02], rot: [0.16, -0.72, -0.62], scale: 0.92, stemHeight: 1.38, stemBend: [0.1, 0.05], delay: 0.16 },

  // Airy gypsophila (baby's breath) pearl accents
  { species: 'gypsophila', pos: [-0.04, -0.24, 0.02], rot: [0.22, 0.4, 0.38], scale: 0.96, stemHeight: 1.46, stemBend: [-0.08, 0.03], delay: 0.18 },
  { species: 'gypsophila', pos: [0.05, -0.24, 0.02], rot: [0.2, -0.45, -0.38], scale: 0.96, stemHeight: 1.44, stemBend: [0.08, 0.03], delay: 0.21 },

  // Fragrant lavender spires adding vertical rhythm
  { species: 'lavender', pos: [-0.05, -0.24, -0.07], rot: [-0.18, 0.35, 0.32], scale: 1.02, stemHeight: 1.56, stemBend: [-0.06, -0.04], delay: 0.23 },
  { species: 'lavender', pos: [0.06, -0.24, -0.07], rot: [-0.16, -0.42, -0.34], scale: 1.0, stemHeight: 1.58, stemBend: [0.07, -0.04], delay: 0.26 },
  { species: 'lavender', pos: [-0.01, -0.22, -0.1], rot: [-0.26, 0.12, 0.08], scale: 1.06, stemHeight: 1.62, stemBend: [-0.02, -0.06], delay: 0.29 },

  // Silky ivory & blush-tipped tulips framing the upper crown
  { species: 'tulip', pos: [-0.04, -0.22, -0.01], rot: [0.1, 0.3, 0.32], headTilt: [0.24, 0, 0], scale: 1.02, stemHeight: 1.42, stemBend: [-0.06, 0.03], color: '#FFFDF8', accentColor: '#F1D4DD', delay: 0.33 },
  { species: 'tulip', pos: [0.04, -0.22, -0.01], rot: [0.1, -0.4, -0.32], headTilt: [0.24, 0, 0], scale: 1.04, stemHeight: 1.44, stemBend: [0.06, 0.02], color: '#FFFBF5', accentColor: '#EAC7D3', delay: 0.37 },
  { species: 'tulip', pos: [0.0, -0.2, -0.06], rot: [-0.14, 0.18, 0.03], headTilt: [0.2, 0, 0], scale: 1.08, stemHeight: 1.52, stemBend: [-0.02, -0.04], color: '#FFFDF9', accentColor: '#F0D5DE', delay: 0.41 },
  { species: 'tulip', pos: [-0.07, -0.26, 0.05], rot: [0.3, 0.48, 0.44], headTilt: [0.28, 0, 0], scale: 0.94, stemHeight: 1.32, stemBend: [-0.06, 0.04], color: '#FAF0F3', accentColor: '#E3A9BC', delay: 0.45 },
  { species: 'tulip', pos: [0.07, -0.26, 0.05], rot: [0.28, -0.48, -0.44], headTilt: [0.28, 0, 0], scale: 0.94, stemHeight: 1.32, stemBend: [0.06, 0.04], color: '#FFFDF8', accentColor: '#F2DCC6', delay: 0.48 },

  // Hero English Garden Roses & Velvety Peonies forming the rich sculptural heart
  { species: 'rose', pos: [0.0, -0.22, 0.03], rot: [0.2, 0.12, -0.02], headTilt: [0.32, 0, 0], scale: 1.2, stemHeight: 1.3, stemBend: [0.02, 0.02], color: '#F2BFD0', accentColor: '#C8718E', delay: 0.52 },
  { species: 'peony', pos: [-0.05, -0.24, 0.06], rot: [0.34, 0.32, 0.28], headTilt: [0.36, 0, 0], scale: 1.12, stemHeight: 1.24, stemBend: [-0.04, 0.04], color: '#F8D7E1', accentColor: '#D689A3', delay: 0.56 },
  { species: 'peony', pos: [0.05, -0.24, 0.06], rot: [0.32, -0.32, -0.28], headTilt: [0.36, 0, 0], scale: 1.12, stemHeight: 1.24, stemBend: [0.04, 0.04], color: '#EEB7C8', accentColor: '#CA7A94', delay: 0.6 },
  { species: 'rose', pos: [-0.04, -0.2, -0.04], rot: [-0.04, 0.72, 0.22], headTilt: [0.24, 0, 0], scale: 1.06, stemHeight: 1.4, stemBend: [-0.03, -0.03], color: '#F5CBD8', accentColor: '#D0819B', delay: 0.64 },
  { species: 'rose', pos: [0.04, -0.2, -0.04], rot: [-0.06, -0.62, -0.22], headTilt: [0.24, 0, 0], scale: 1.06, stemHeight: 1.41, stemBend: [0.03, -0.03], color: '#FAE0E8', accentColor: '#DC97AE', delay: 0.68 },

  // Dainty golden-spiral daisies perched cleanly ABOVE the open front wrap rim (zero clipping!)
  { species: 'daisy', pos: [-0.03, -0.24, 0.09], rot: [0.46, 0.14, 0.2], headTilt: [0.42, 0, 0], scale: 0.86, stemHeight: 1.22, stemBend: [-0.02, 0.05], delay: 0.72 },
  { species: 'daisy', pos: [0.04, -0.24, 0.09], rot: [0.44, -0.18, -0.2], headTilt: [0.42, 0, 0], scale: 0.84, stemHeight: 1.21, stemBend: [0.02, 0.05], delay: 0.75 },
  { species: 'daisy', pos: [-0.07, -0.24, 0.0], rot: [0.16, 0.6, 0.48], headTilt: [0.3, 0, 0], scale: 0.84, stemHeight: 1.28, stemBend: [-0.06, 0.01], delay: 0.78 },
  { species: 'daisy', pos: [0.07, -0.24, 0.0], rot: [0.14, -0.65, -0.48], headTilt: [0.3, 0, 0], scale: 0.84, stemHeight: 1.28, stemBend: [0.06, 0.01], delay: 0.81 },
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

    ctx.strokeStyle = '#D9C49A';
    ctx.lineWidth = 4;
    ctx.strokeRect(18, 18, 476, 220);
    ctx.lineWidth = 1.5;
    ctx.strokeRect(26, 26, 460, 204);

    ctx.beginPath();
    ctx.arc(54, 128, 10, 0, Math.PI * 2);
    ctx.fillStyle = '#E5D8C2';
    ctx.fill();
    ctx.strokeStyle = '#C3A878';
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.save();
    ctx.translate(432, 128);
    ctx.fillStyle = '#E8B7C5';
    for (let i = 0; i < 5; i++) {
      ctx.rotate((Math.PI * 2) / 5);
      ctx.beginPath();
      ctx.ellipse(0, -14, 6, 11, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.beginPath();
    ctx.arc(0, 0, 5, 0, Math.PI * 2);
    ctx.fillStyle = '#D9C49A';
    ctx.fill();
    ctx.restore();

    ctx.direction = 'rtl';
    ctx.fillStyle = '#34483C';
    ctx.font = '500 62px "Vazirmatn", "Tahoma", sans-serif';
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
  const smoothRotY = useRef(0);
  const smoothTiltX = useRef(0);
  const prevRotY = useRef(0);

  const {
    backSheetGeo,
    leftSheetGeo,
    rightSheetGeo,
    bowLeftGeo,
    bowRightGeo,
    tailLeftGeo,
    tailRightGeo,
    paperMatOuter,
    paperMatInner,
    silkMat,
    tagTexture,
  } = useMemo(() => {
    const paperTex = getCottonPaperTexture();

    // Three overlapping Parisian florist parchment sheets — tall behind, folded gracefully on sides, OPEN in front!
    const back = createFloristPaperSheetGeometry({
      height: 1.72,
      arcSpan: Math.PI * 1.15,
      centerAngle: -Math.PI * 0.5, // directly behind (-Z)
      topRadius: 0.72,
      bottomRadius: 0.16,
      flareOut: 0.22,
      foldCrease: 0.04,
    });
    const left = createFloristPaperSheetGeometry({
      height: 1.38,
      arcSpan: Math.PI * 0.96,
      centerAngle: Math.PI * 0.92, // wraps left (-X) around toward front-left
      topRadius: 0.62,
      bottomRadius: 0.17,
      flareOut: 0.14,
      foldCrease: 0.032,
    });
    const right = createFloristPaperSheetGeometry({
      height: 1.38,
      arcSpan: Math.PI * 0.96,
      centerAngle: Math.PI * 0.08, // wraps right (+X) around toward front-right
      topRadius: 0.64,
      bottomRadius: 0.175,
      flareOut: 0.14,
      foldCrease: 0.032,
    });

    const pOuter = new THREE.MeshStandardMaterial({
      map: paperTex,
      vertexColors: true,
      color: '#FFFDF8',
      emissive: '#FBF1E1',
      emissiveIntensity: 0.18,
      roughness: 0.84,
      metalness: 0.0,
      side: THREE.DoubleSide,
    });

    const pInner = new THREE.MeshStandardMaterial({
      map: paperTex,
      vertexColors: true,
      color: '#FFF7EC',
      emissive: '#F6E8D4',
      emissiveIntensity: 0.14,
      roughness: 0.86,
      metalness: 0.0,
      side: THREE.DoubleSide,
    });

    const sMat = new THREE.MeshPhysicalMaterial({
      color: PALETTE.champagneGold,
      emissive: '#C9AE7A',
      emissiveIntensity: 0.12,
      roughness: 0.26,
      metalness: 0.22,
      sheen: 0.85,
      sheenRoughness: 0.35,
      sheenColor: new THREE.Color('#FFF4DE'),
      side: THREE.DoubleSide,
    });

    const bLeft = createSilkBowLoopGeometry(-1);
    const bRight = createSilkBowLoopGeometry(1);
    const tLeft = createSilkRibbonTailGeometry(-1);
    const tRight = createSilkRibbonTailGeometry(1);

    const tex = createGiftTagTexture(EXPERIENCE_CONFIG.chapter4.tagText);
    return {
      backSheetGeo: back,
      leftSheetGeo: left,
      rightSheetGeo: right,
      bowLeftGeo: bLeft,
      bowRightGeo: bRight,
      tailLeftGeo: tLeft,
      tailRightGeo: tRight,
      paperMatOuter: pOuter,
      paperMatInner: pInner,
      silkMat: sMat,
      tagTexture: tex,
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
      leftSheetGeo.dispose();
      rightSheetGeo.dispose();
      bowLeftGeo.dispose();
      bowRightGeo.dispose();
      tailLeftGeo.dispose();
      tailRightGeo.dispose();
      paperMatOuter.dispose();
      paperMatInner.dispose();
      silkMat.dispose();
      tagTexture.dispose();
    };
  }, [
    backSheetGeo,
    leftSheetGeo,
    rightSheetGeo,
    bowLeftGeo,
    bowRightGeo,
    tailLeftGeo,
    tailRightGeo,
    paperMatOuter,
    paperMatInner,
    silkMat,
    tagTexture,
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

    if (active) {
      assembleTime.current = Math.min(5, assembleTime.current + dt);
    }

    const targetScale = active ? 0.88 : 0;
    visScale.current = THREE.MathUtils.lerp(visScale.current, targetScale, 1 - Math.exp(-dt * 6.8));

    if (rootRef.current) {
      const show = visScale.current > 0.03;
      rootRef.current.visible = show;
      if (show) {
        rootRef.current.scale.setScalar(visScale.current);
        rootRef.current.position.y = THREE.MathUtils.lerp(
          rootRef.current.position.y,
          0.02 + (reducedMotion ? 0 : Math.sin(t * 1.1) * 0.03),
          1 - Math.exp(-dt * 3.5)
        );
      }
    }

    const autoSpin = reducedMotion ? 0 : t * 0.2;
    const targetRotY = autoSpin + userRotationY;
    smoothRotY.current = THREE.MathUtils.lerp(smoothRotY.current, targetRotY, 1 - Math.exp(-dt * 6.5));
    smoothTiltX.current = THREE.MathUtils.lerp(smoothTiltX.current, userTiltX, 1 - Math.exp(-dt * 6.5));

    // Calculate rotational velocity so silk ribbon tails & gift tag respond physically to dragging!
    const rotVel = (smoothRotY.current - prevRotY.current) / Math.max(0.008, dt);
    prevRotY.current = smoothRotY.current;

    if (spinGroupRef.current) {
      spinGroupRef.current.rotation.y = smoothRotY.current;
      spinGroupRef.current.rotation.x = 0.08 + smoothTiltX.current;
    }

    const aT = assembleTime.current;
    for (let i = 0; i < BOUQUET_COMPOSITION.length; i++) {
      const grp = flowerRefs.current[i];
      if (!grp) continue;
      const spec = BOUQUET_COMPOSITION[i];
      const localP = THREE.MathUtils.clamp((aT - spec.delay * 1.45) / 0.95, 0, 1);
      const eased = 1 - Math.pow(1 - localP, 3);
      grp.scale.setScalar(0.001 + eased * 0.999);
      grp.position.set(
        spec.pos[0] * eased,
        spec.pos[1] - (1 - eased) * 0.5,
        spec.pos[2] * eased
      );
      grp.rotation.set(
        spec.rot[0] * eased,
        spec.rot[1] + (1 - eased) * 0.3,
        spec.rot[2] * eased
      );
    }

    if (wrapGroupRef.current) {
      const wrapP = THREE.MathUtils.clamp((aT - 0.35) / 1.05, 0, 1);
      const wrapEase = 1 - Math.pow(1 - wrapP, 3);
      wrapGroupRef.current.scale.set(
        0.45 + wrapEase * 0.55,
        0.01 + wrapEase * 0.99,
        0.45 + wrapEase * 0.55
      );
      wrapGroupRef.current.position.y = -0.34 - (1 - wrapEase) * 0.35;
    }

    // Silk ribbon tails & "برای آتنا" gift tag react dynamically to user drag momentum
    if (ribbonTailsRef.current && !reducedMotion) {
      const targetSway = THREE.MathUtils.clamp(-rotVel * 0.14, -0.42, 0.42) + Math.sin(t * 1.6) * 0.04;
      ribbonTailsRef.current.rotation.z = THREE.MathUtils.lerp(
        ribbonTailsRef.current.rotation.z,
        targetSway,
        1 - Math.exp(-dt * 5)
      );
    }

    if (tagRef.current && !reducedMotion) {
      const tagSway = -0.18 + THREE.MathUtils.clamp(-rotVel * 0.18, -0.45, 0.45) + Math.sin(t * 1.8) * 0.05;
      tagRef.current.rotation.z = THREE.MathUtils.lerp(tagRef.current.rotation.z, tagSway, 1 - Math.exp(-dt * 5));
      tagRef.current.rotation.y = 0.14 + Math.cos(t * 1.4) * 0.07;
    }
  });

  return (
    <group ref={rootRef} position={[0, 0.02, 0]}>
      <group ref={spinGroupRef}>
        {/* Florist-composed 3D flowers — individually touchable for localized pollen puffs & nods! */}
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
              windStrength={0.25}
              windPhase={idx * 0.65}
              interactive={spec.species !== 'eucalyptus' && spec.species !== 'gypsophila'}
              onClick={(wp) => onFlowerTouch?.(wp, spec.accentColor ?? '#E8B7C5')}
              reducedMotion={reducedMotion}
            />
          </group>
        ))}

        {/* Tailored 3-sheet open-front Parisian ivory parchment wrap + silk satin bow + "برای آتنا" tag */}
        <group ref={wrapGroupRef} position={[0, -0.34, 0]}>
          {/* Tall luminous back parchment collar */}
          <mesh geometry={backSheetGeo} material={paperMatOuter} position={[0, 0.34, -0.02]} castShadow receiveShadow />

          {/* Overlapping left & right folded side-front parchment wings (low enough in front to NEVER clip blooms!) */}
          <mesh geometry={leftSheetGeo} material={paperMatInner} position={[-0.01, 0.16, 0.01]} castShadow receiveShadow />
          <mesh geometry={rightSheetGeo} material={paperMatOuter} position={[0.01, 0.15, 0.02]} castShadow receiveShadow />

          {/* Lower front folded stem-cuff skirt */}
          <mesh position={[0, -0.22, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.175, 0.125, 0.68, 24, 1, false]} />
            <meshStandardMaterial
              color="#F8F0E3"
              emissive="#F4E8D6"
              emissiveIntensity={0.14}
              roughness={0.85}
            />
          </mesh>

          {/* Champagne gold silk satin waist band & sculpted flat-ribbon bow */}
          <group position={[0, -0.01, 0]}>
            {/* Flat satin waist band */}
            <mesh position={[0, 0, 0]} castShadow>
              <cylinderGeometry args={[0.195, 0.195, 0.095, 32, 1, true]} />
              <primitive object={silkMat} attach="material" />
            </mesh>

            {/* Front pinched silk bow knot */}
            <mesh position={[0, 0, 0.205]} scale={[1.15, 0.85, 0.65]} castShadow>
              <sphereGeometry args={[0.044, 14, 12]} />
              <primitive object={silkMat} attach="material" />
            </mesh>

            {/* Sculpted flat silky bow loops */}
            <mesh geometry={bowLeftGeo} material={silkMat} position={[0, 0, 0.2]} castShadow />
            <mesh geometry={bowRightGeo} material={silkMat} position={[0, 0, 0.2]} castShadow />

            {/* Flowing swallowtail silk ribbon tails reacting to bouquet rotation */}
            <group ref={ribbonTailsRef} position={[0, -0.01, 0.195]}>
              <mesh geometry={tailLeftGeo} material={silkMat} castShadow />
              <mesh geometry={tailRightGeo} material={silkMat} castShadow />
            </group>

            {/* Physical hanging ivory gift tag reading "برای آتنا" */}
            <group ref={tagRef} position={[0.18, 0.01, 0.215]} rotation={[0.04, 0.14, -0.18]}>
              <mesh position={[-0.035, -0.055, 0]} rotation={[0, 0, 0.32]}>
                <cylinderGeometry args={[0.0032, 0.0032, 0.14, 6]} />
                <meshStandardMaterial color="#C8AE7D" roughness={0.38} metalness={0.45} />
              </mesh>
              <mesh position={[0.11, -0.17, 0.014]} castShadow>
                <boxGeometry args={[0.46, 0.23, 0.012]} />
                <meshStandardMaterial
                  map={tagTexture}
                  emissive="#FFF8EC"
                  emissiveIntensity={0.12}
                  roughness={0.62}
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
