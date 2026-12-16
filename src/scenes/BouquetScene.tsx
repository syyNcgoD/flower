import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { EXPERIENCE_CONFIG, FlowerSpecies, PALETTE } from '../config/experience';
import { Flower } from '../three/Flower';
import { createBouquetWrapGeometry } from '../three/PetalGeometry';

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

// Hand-composed dome-crowned Parisian florist bouquet — every stem converges cleanly inside the ivory wrap
const BOUQUET_COMPOSITION: BouquetFlowerSpec[] = [
  // Outer arching silver-sage eucalyptus halo framing the silhouette
  { species: 'eucalyptus', pos: [-0.08, -0.36, -0.06], rot: [-0.22, 0.3, 0.56], scale: 1.05, stemHeight: 1.52, stemBend: [-0.14, -0.04], delay: 0.0 },
  { species: 'eucalyptus', pos: [0.08, -0.36, -0.06], rot: [-0.22, -0.35, -0.56], scale: 1.04, stemHeight: 1.5, stemBend: [0.14, -0.04], delay: 0.05 },
  { species: 'eucalyptus', pos: [0.0, -0.34, -0.1], rot: [-0.36, 0.08, 0.06], scale: 1.12, stemHeight: 1.58, stemBend: [0.03, -0.1], delay: 0.09 },
  { species: 'eucalyptus', pos: [-0.1, -0.36, 0.04], rot: [0.24, 0.75, 0.58], scale: 0.94, stemHeight: 1.32, stemBend: [-0.1, 0.05], delay: 0.13 },
  { species: 'eucalyptus', pos: [0.1, -0.36, 0.04], rot: [0.24, -0.75, -0.58], scale: 0.94, stemHeight: 1.32, stemBend: [0.1, 0.05], delay: 0.17 },

  // Fragrant lavender spikes giving vertical editorial grace
  { species: 'lavender', pos: [-0.07, -0.3, -0.07], rot: [-0.18, 0.35, 0.34], scale: 1.04, stemHeight: 1.5, stemBend: [-0.06, -0.04], delay: 0.2 },
  { species: 'lavender', pos: [0.07, -0.3, -0.07], rot: [-0.16, -0.42, -0.35], scale: 1.02, stemHeight: 1.52, stemBend: [0.07, -0.04], delay: 0.24 },
  { species: 'lavender', pos: [-0.02, -0.28, -0.1], rot: [-0.26, 0.12, 0.1], scale: 1.08, stemHeight: 1.56, stemBend: [-0.02, -0.06], delay: 0.28 },
  { species: 'lavender', pos: [0.09, -0.32, 0.02], rot: [0.14, -0.9, -0.4], scale: 0.94, stemHeight: 1.38, stemBend: [0.06, 0.04], delay: 0.31 },

  // Silky ivory & blush-tipped tulips framing upper-mid dome
  { species: 'tulip', pos: [-0.05, -0.28, 0.02], rot: [0.16, 0.3, 0.32], headTilt: [0.22, 0, 0], scale: 1.04, stemHeight: 1.34, stemBend: [-0.06, 0.03], color: '#FFFDF8', accentColor: '#F3DCE2', delay: 0.34 },
  { species: 'tulip', pos: [0.05, -0.28, 0.02], rot: [0.15, -0.4, -0.32], headTilt: [0.22, 0, 0], scale: 1.05, stemHeight: 1.36, stemBend: [0.06, 0.02], color: '#FFFBF5', accentColor: '#EDD0DA', delay: 0.38 },
  { species: 'tulip', pos: [-0.01, -0.26, -0.06], rot: [-0.14, 0.18, 0.04], headTilt: [0.16, 0, 0], scale: 1.1, stemHeight: 1.44, stemBend: [-0.02, -0.04], color: '#FFFDF9', accentColor: '#F2DCE3', delay: 0.42 },
  { species: 'tulip', pos: [-0.09, -0.32, 0.06], rot: [0.34, 0.5, 0.44], headTilt: [0.26, 0, 0], scale: 0.96, stemHeight: 1.24, stemBend: [-0.06, 0.04], color: '#FAF0F3', accentColor: '#E5B2C2', delay: 0.46 },
  { species: 'tulip', pos: [0.09, -0.32, 0.06], rot: [0.32, -0.5, -0.44], headTilt: [0.26, 0, 0], scale: 0.96, stemHeight: 1.24, stemBend: [0.06, 0.04], color: '#FFFDF8', accentColor: '#F3DFCA', delay: 0.5 },

  // Lush pillowy rose-blush peonies forming the sculptural heart of the bouquet
  { species: 'peony', pos: [0.0, -0.28, 0.03], rot: [0.24, 0.1, -0.02], headTilt: [0.28, 0, 0], scale: 1.24, stemHeight: 1.22, stemBend: [0.02, 0.02], color: '#F3C4D3', accentColor: '#D68CA4', delay: 0.52 },
  { species: 'peony', pos: [-0.06, -0.3, 0.06], rot: [0.38, 0.35, 0.28], headTilt: [0.32, 0, 0], scale: 1.14, stemHeight: 1.14, stemBend: [-0.04, 0.04], color: '#F9DBE4', accentColor: '#DF9EB3', delay: 0.56 },
  { species: 'peony', pos: [0.06, -0.3, 0.06], rot: [0.36, -0.35, -0.28], headTilt: [0.32, 0, 0], scale: 1.15, stemHeight: 1.15, stemBend: [0.04, 0.04], color: '#EDB9C9', accentColor: '#CF849C', delay: 0.6 },
  { species: 'peony', pos: [-0.04, -0.26, -0.04], rot: [-0.06, 0.75, 0.22], headTilt: [0.18, 0, 0], scale: 1.1, stemHeight: 1.32, stemBend: [-0.03, -0.03], color: '#F5CFD9', accentColor: '#D994AA', delay: 0.64 },
  { species: 'peony', pos: [0.05, -0.26, -0.04], rot: [-0.08, -0.65, -0.22], headTilt: [0.18, 0, 0], scale: 1.08, stemHeight: 1.33, stemBend: [0.03, -0.03], color: '#FBE5EC', accentColor: '#E5AEC0', delay: 0.68 },

  // Dainty golden-hearted daisies tucked around the rim for fresh botanical light
  { species: 'daisy', pos: [-0.03, -0.32, 0.08], rot: [0.56, 0.14, 0.18], headTilt: [0.35, 0, 0], scale: 0.9, stemHeight: 1.08, stemBend: [-0.02, 0.05], delay: 0.7 },
  { species: 'daisy', pos: [0.04, -0.32, 0.08], rot: [0.54, -0.18, -0.18], headTilt: [0.35, 0, 0], scale: 0.88, stemHeight: 1.07, stemBend: [0.02, 0.05], delay: 0.74 },
  { species: 'daisy', pos: [-0.09, -0.3, 0.0], rot: [0.18, 0.6, 0.48], headTilt: [0.25, 0, 0], scale: 0.86, stemHeight: 1.2, stemBend: [-0.06, 0.01], delay: 0.77 },
  { species: 'daisy', pos: [0.09, -0.3, 0.0], rot: [0.16, -0.65, -0.48], headTilt: [0.25, 0, 0], scale: 0.86, stemHeight: 1.2, stemBend: [0.06, 0.01], delay: 0.8 },
  { species: 'daisy', pos: [0.01, -0.24, -0.08], rot: [-0.22, 0.3, 0.02], headTilt: [0.15, 0, 0], scale: 0.9, stemHeight: 1.42, stemBend: [0.01, -0.04], delay: 0.84 },
];

function createGiftTagTexture(text: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#FFFBF4';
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
  isButterflyBackdrop?: boolean;
  userRotationY: number;
  userTiltX: number;
  reducedMotion: boolean;
}

export const BouquetScene: React.FC<BouquetSceneProps> = ({
  active,
  isButterflyBackdrop = false,
  userRotationY,
  userTiltX,
  reducedMotion,
}) => {
  const rootRef = useRef<THREE.Group>(null);
  const spinGroupRef = useRef<THREE.Group>(null);
  const flowerRefs = useRef<(THREE.Group | null)[]>([]);
  const wrapGroupRef = useRef<THREE.Group>(null);
  const tagRef = useRef<THREE.Group>(null);

  const assembleTime = useRef(0);
  const wasVisible = useRef(false);
  const visScale = useRef(active ? 1 : 0);
  const smoothRotY = useRef(0);
  const smoothTiltX = useRef(0);

  const shouldShow = active || isButterflyBackdrop;

  const { outerWrapGeo, innerWrapGeo, ribbonTailLeft, ribbonTailRight, tagTexture } = useMemo(() => {
    const outer = createBouquetWrapGeometry(1.56, 0.78, 0.16, 8);
    const inner = createBouquetWrapGeometry(1.64, 0.72, 0.15, 11);

    const leftCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.03, -0.02, 0.2),
      new THREE.Vector3(-0.15, -0.22, 0.24),
      new THREE.Vector3(-0.11, -0.44, 0.2),
      new THREE.Vector3(-0.19, -0.62, 0.18),
    ]);
    const rightCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.03, -0.02, 0.2),
      new THREE.Vector3(0.14, -0.2, 0.23),
      new THREE.Vector3(0.18, -0.42, 0.18),
      new THREE.Vector3(0.12, -0.6, 0.19),
    ]);

    const tLeft = new THREE.TubeGeometry(leftCurve, 18, 0.024, 6, false);
    tLeft.scale(1, 1, 0.3);
    const tRight = new THREE.TubeGeometry(rightCurve, 18, 0.024, 6, false);
    tRight.scale(1, 1, 0.3);

    const tex = createGiftTagTexture(EXPERIENCE_CONFIG.chapter4.tagText);
    return {
      outerWrapGeo: outer,
      innerWrapGeo: inner,
      ribbonTailLeft: tLeft,
      ribbonTailRight: tRight,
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
      outerWrapGeo.dispose();
      innerWrapGeo.dispose();
      ribbonTailLeft.dispose();
      ribbonTailRight.dispose();
      tagTexture.dispose();
    };
  }, [outerWrapGeo, innerWrapGeo, ribbonTailLeft, ribbonTailRight, tagTexture]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;

    if (shouldShow && !wasVisible.current) {
      assembleTime.current = reducedMotion ? 4.0 : 0;
      wasVisible.current = true;
    } else if (!shouldShow) {
      wasVisible.current = false;
    }

    if (shouldShow) {
      assembleTime.current = Math.min(5, assembleTime.current + dt);
    }

    const targetScale = shouldShow ? (isButterflyBackdrop ? 0.84 : 0.94) : 0;
    visScale.current = THREE.MathUtils.lerp(visScale.current, targetScale, 1 - Math.exp(-dt * 7.2));

    if (rootRef.current) {
      const show = visScale.current > 0.04;
      rootRef.current.visible = show;
      if (show) {
        rootRef.current.scale.setScalar(visScale.current);
        const targetY = isButterflyBackdrop ? -0.28 : 0.14;
        rootRef.current.position.y = THREE.MathUtils.lerp(
          rootRef.current.position.y,
          targetY + (reducedMotion ? 0 : Math.sin(t * 1.1) * 0.035),
          1 - Math.exp(-dt * 3.5)
        );
      }
    }

    const autoSpin = reducedMotion ? 0 : t * 0.22;
    const targetRotY = autoSpin + userRotationY;
    smoothRotY.current = THREE.MathUtils.lerp(smoothRotY.current, targetRotY, 1 - Math.exp(-dt * 6.5));
    smoothTiltX.current = THREE.MathUtils.lerp(smoothTiltX.current, userTiltX, 1 - Math.exp(-dt * 6.5));

    if (spinGroupRef.current) {
      spinGroupRef.current.rotation.y = smoothRotY.current;
      spinGroupRef.current.rotation.x = 0.06 + smoothTiltX.current;
    }

    const aT = assembleTime.current;
    for (let i = 0; i < BOUQUET_COMPOSITION.length; i++) {
      const grp = flowerRefs.current[i];
      if (!grp) continue;
      const spec = BOUQUET_COMPOSITION[i];
      const localP = THREE.MathUtils.clamp((aT - spec.delay * 1.55) / 1.0, 0, 1);
      const eased = 1 - Math.pow(1 - localP, 3);
      grp.scale.setScalar(0.001 + eased * 0.999);
      grp.position.set(
        spec.pos[0] * eased,
        spec.pos[1] - (1 - eased) * 0.55,
        spec.pos[2] * eased
      );
      grp.rotation.set(
        spec.rot[0] * eased,
        spec.rot[1] + (1 - eased) * 0.35,
        spec.rot[2] * eased
      );
    }

    if (wrapGroupRef.current) {
      const wrapP = THREE.MathUtils.clamp((aT - 0.45) / 1.1, 0, 1);
      const wrapEase = 1 - Math.pow(1 - wrapP, 3);
      wrapGroupRef.current.scale.set(
        0.4 + wrapEase * 0.6,
        0.01 + wrapEase * 0.99,
        0.4 + wrapEase * 0.6
      );
      wrapGroupRef.current.position.y = -0.34 - (1 - wrapEase) * 0.35;
    }

    if (tagRef.current && !reducedMotion) {
      tagRef.current.rotation.z = -0.22 + Math.sin(t * 1.7) * 0.05;
      tagRef.current.rotation.y = 0.16 + Math.cos(t * 1.35) * 0.07;
    }
  });

  return (
    <group ref={rootRef} position={[0, 0.14, 0]}>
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
              windStrength={0.3}
              windPhase={idx * 0.65}
              reducedMotion={reducedMotion}
            />
          </group>
        ))}

        {/* Luminous ivory parchment florist wrap, satin bow & "برای آتنا" gift tag */}
        <group ref={wrapGroupRef} position={[0, -0.34, 0]}>
          {/* Inner cream tissue collar */}
          <mesh geometry={innerWrapGeo} position={[0, 0.32, -0.02]} rotation={[0, 0.42, 0]} castShadow receiveShadow>
            <meshStandardMaterial
              vertexColors
              color="#FFFDF8"
              emissive="#FFF5E6"
              emissiveIntensity={0.22}
              roughness={0.82}
              metalness={0.0}
              side={THREE.DoubleSide}
            />
          </mesh>

          {/* Outer pleated ivory botanical paper wrap */}
          <mesh geometry={outerWrapGeo} position={[0, 0.24, 0]} castShadow receiveShadow>
            <meshStandardMaterial
              vertexColors
              color="#FFFBF4"
              emissive="#F6EBDC"
              emissiveIntensity={0.18}
              roughness={0.76}
              metalness={0.01}
              side={THREE.DoubleSide}
            />
          </mesh>

          {/* Champagne gold satin ribbon & bow snug around the pinched waist */}
          <group position={[0, -0.02, 0]}>
            <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
              <torusGeometry args={[0.19, 0.036, 12, 32]} />
              <meshStandardMaterial
                color={PALETTE.champagneGold}
                emissive="#D9C49A"
                emissiveIntensity={0.14}
                roughness={0.32}
                metalness={0.24}
              />
            </mesh>

            {/* Satin center knot */}
            <mesh position={[0, 0, 0.2]} castShadow>
              <sphereGeometry args={[0.044, 14, 12]} />
              <meshStandardMaterial
                color={PALETTE.champagneBright}
                emissive="#D9C49A"
                emissiveIntensity={0.15}
                roughness={0.28}
                metalness={0.28}
              />
            </mesh>

            {/* Sculpted satin bow loops */}
            <mesh position={[-0.11, 0.03, 0.2]} rotation={[0.18, 0.3, 0.35]} scale={[1.25, 0.65, 0.36]} castShadow>
              <torusGeometry args={[0.078, 0.026, 10, 22]} />
              <meshStandardMaterial
                color={PALETTE.champagneGold}
                emissive="#D9C49A"
                emissiveIntensity={0.12}
                roughness={0.3}
                metalness={0.25}
              />
            </mesh>
            <mesh position={[0.11, 0.03, 0.2]} rotation={[0.18, -0.3, -0.35]} scale={[1.25, 0.65, 0.36]} castShadow>
              <torusGeometry args={[0.078, 0.026, 10, 22]} />
              <meshStandardMaterial
                color={PALETTE.champagneGold}
                emissive="#D9C49A"
                emissiveIntensity={0.12}
                roughness={0.3}
                metalness={0.25}
              />
            </mesh>

            {/* Draped satin ribbon tails */}
            <mesh geometry={ribbonTailLeft} castShadow>
              <meshStandardMaterial
                color={PALETTE.champagneGold}
                emissive="#D9C49A"
                emissiveIntensity={0.1}
                roughness={0.34}
                metalness={0.22}
              />
            </mesh>
            <mesh geometry={ribbonTailRight} castShadow>
              <meshStandardMaterial
                color={PALETTE.champagneGold}
                emissive="#D9C49A"
                emissiveIntensity={0.1}
                roughness={0.34}
                metalness={0.22}
              />
            </mesh>

            {/* Physical hanging ivory gift tag reading "برای آتنا" */}
            <group ref={tagRef} position={[0.2, 0.01, 0.22]} rotation={[0.04, 0.16, -0.22]}>
              <mesh position={[-0.04, -0.055, 0]} rotation={[0, 0, 0.36]}>
                <cylinderGeometry args={[0.0032, 0.0032, 0.14, 6]} />
                <meshStandardMaterial color="#C8AE7D" roughness={0.4} metalness={0.4} />
              </mesh>
              <mesh position={[0.12, -0.17, 0.014]} castShadow>
                <boxGeometry args={[0.46, 0.23, 0.012]} />
                <meshStandardMaterial
                  map={tagTexture}
                  emissive="#FFF8EC"
                  emissiveIntensity={0.1}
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
