import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { Flower } from '../three/Flower';

interface Envelope3DProps {
  active: boolean;
  opened: boolean;
  onEnvelopeTap: () => void;
  reducedMotion: boolean;
}

/**
 * Generates high-DPI handmade cotton rag stationery envelope texture with realistic overlapping pocket folds,
 * blind-debossed botanical corner sprig, and fine woven paper grain.
 */
function createEnvelopeFaceTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 640;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, 1024, 640);
    grad.addColorStop(0, '#FFFDF9');
    grad.addColorStop(0.55, '#FBF4E8');
    grad.addColorStop(1, '#F1E5D2');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1024, 640);

    // Fine cotton rag fibers
    ctx.strokeStyle = 'rgba(176, 156, 128, 0.055)';
    ctx.lineWidth = 1;
    for (let y = 0; y < 640; y += 4) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(1024, y);
      ctx.stroke();
    }
    for (let i = 0; i < 2400; i++) {
      const px = (i * 7919) % 1024;
      const py = (i * 104729) % 640;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(182, 160, 130, 0.05)' : 'rgba(255, 255, 255, 0.14)';
      ctx.fillRect(px, py, 2, 2);
    }

    // Folded side flaps with natural depth shading
    ctx.fillStyle = 'rgba(232, 219, 198, 0.42)';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(435, 320);
    ctx.lineTo(0, 640);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(1024, 0);
    ctx.lineTo(589, 320);
    ctx.lineTo(1024, 640);
    ctx.closePath();
    ctx.fill();

    // Lower overlapping trapezoidal pocket flap
    const lowerGrad = ctx.createLinearGradient(512, 285, 512, 640);
    lowerGrad.addColorStop(0, '#FFFBF4');
    lowerGrad.addColorStop(1, '#F5EADB');
    ctx.fillStyle = lowerGrad;
    ctx.beginPath();
    ctx.moveTo(0, 640);
    ctx.lineTo(448, 295);
    ctx.quadraticCurveTo(512, 268, 576, 295);
    ctx.lineTo(1024, 640);
    ctx.closePath();
    ctx.fill();

    // Soft cast crease shadow along diagonal envelope seams
    ctx.strokeStyle = 'rgba(176, 154, 126, 0.48)';
    ctx.lineWidth = 2.4;
    ctx.stroke();

    // Blind-debossed double champagne hairline border
    ctx.strokeStyle = 'rgba(210, 186, 144, 0.55)';
    ctx.lineWidth = 1.6;
    ctx.strokeRect(24, 24, 976, 592);

    // Subtle botanical embossing in corner
    ctx.save();
    ctx.translate(876, 535);
    ctx.strokeStyle = 'rgba(188, 166, 134, 0.4)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 42);
    ctx.quadraticCurveTo(18, 0, 54, -34);
    ctx.stroke();
    ctx.fillStyle = 'rgba(214, 190, 148, 0.24)';
    ctx.beginPath();
    ctx.ellipse(24, 4, 14, 7, -0.5, 0, Math.PI * 2);
    ctx.ellipse(42, -14, 13, 6.5, -0.7, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates warm architectural travertine-linen tabletop surface texture for Chapter 06.
 */
function createTravertineDeskTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(256, 256, 30, 256, 256, 340);
    grad.addColorStop(0, '#EFE6DA');
    grad.addColorStop(0.65, '#E4D9C9');
    grad.addColorStop(1, '#D6C9B8');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 512);

    // Subtle stone veins & warm plaster texture
    for (let i = 0; i < 36; i++) {
      const y = (i / 36) * 512;
      ctx.strokeStyle = i % 2 === 0 ? 'rgba(255, 252, 246, 0.14)' : 'rgba(164, 148, 130, 0.08)';
      ctx.lineWidth = 2 + (i % 4);
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.bezierCurveTo(170, y + Math.sin(i) * 14, 340, y - Math.cos(i) * 12, 512, y);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createWaxSealTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    // Rich muted dusty-rose-gold antique wax seal
    const grad = ctx.createRadialGradient(104, 96, 14, 128, 128, 124);
    grad.addColorStop(0, '#E9CBB8');
    grad.addColorStop(0.55, '#C89B82');
    grad.addColorStop(0.85, '#A67A62');
    grad.addColorStop(1, '#845D49');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);

    ctx.strokeStyle = 'rgba(255, 245, 232, 0.55)';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(128, 128, 88, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(105, 70, 52, 0.35)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(128, 128, 80, 0, Math.PI * 2);
    ctx.stroke();

    ctx.save();
    ctx.translate(128, 128);
    ctx.fillStyle = 'rgba(255, 246, 236, 0.72)';
    for (let i = 0; i < 6; i++) {
      ctx.rotate((Math.PI * 2) / 6);
      ctx.beginPath();
      ctx.ellipse(0, -30, 12, 22, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.beginPath();
    ctx.arc(0, 0, 10, 0, Math.PI * 2);
    ctx.fillStyle = '#9D715A';
    ctx.fill();
    ctx.restore();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Chapter 06: Luxury physical cotton-paper stationery envelope resting on a warm travertine desk
 * viewed at a refined three-quarter angle with laid-down eucalyptus sprig & rosebuds (zero edge clipping!).
 */
export const Envelope3D: React.FC<Envelope3DProps> = ({
  active,
  opened,
  onEnvelopeTap,
  reducedMotion,
}) => {
  const rootRef = useRef<THREE.Group>(null);
  const envRef = useRef<THREE.Group>(null);
  const flapRef = useRef<THREE.Group>(null);
  const letterCardRef = useRef<THREE.Mesh>(null);
  const sealRef = useRef<THREE.Group>(null);
  const visScale = useRef(active ? 1 : 0);
  const openProgress = useRef(0);
  const hoverAmt = useRef(0);
  const [hovered, setHovered] = useState(false);

  const { flapGeo, sealGeo, envTex, waxTex, deskTex } = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(-0.92, 0);
    shape.lineTo(0.92, 0);
    shape.lineTo(0.09, -0.57);
    shape.quadraticCurveTo(0, -0.63, -0.09, -0.57);
    shape.closePath();

    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.012,
      bevelEnabled: true,
      bevelThickness: 0.005,
      bevelSize: 0.005,
      bevelSegments: 3,
    });

    // Organic melted wax rim
    const waxShape = new THREE.Shape();
    const pts = 36;
    for (let i = 0; i <= pts; i++) {
      const a = (i / pts) * Math.PI * 2;
      const r = 0.165 + Math.sin(a * 5) * 0.012 + Math.cos(a * 3 + 1.1) * 0.01;
      const x = Math.cos(a) * r;
      const y = Math.sin(a) * r;
      if (i === 0) waxShape.moveTo(x, y);
      else waxShape.lineTo(x, y);
    }
    const sGeo = new THREE.ExtrudeGeometry(waxShape, {
      depth: 0.026,
      bevelEnabled: true,
      bevelThickness: 0.013,
      bevelSize: 0.012,
      bevelSegments: 4,
    });
    const pos = sGeo.attributes.position;
    const uvs = sGeo.attributes.uv;
    for (let i = 0; i < pos.count; i++) {
      uvs.setXY(i, pos.getX(i) / 0.36 + 0.5, pos.getY(i) / 0.36 + 0.5);
    }
    uvs.needsUpdate = true;

    return {
      flapGeo: geo,
      sealGeo: sGeo,
      envTex: createEnvelopeFaceTexture(),
      waxTex: createWaxSealTexture(),
      deskTex: createTravertineDeskTexture(),
    };
  }, []);

  useEffect(() => {
    return () => {
      flapGeo.dispose();
      sealGeo.dispose();
      envTex.dispose();
      waxTex.dispose();
      deskTex.dispose();
    };
  }, [flapGeo, sealGeo, envTex, waxTex, deskTex]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;

    const targetScale = active ? 1 : 0;
    visScale.current = THREE.MathUtils.lerp(visScale.current, targetScale, 1 - Math.exp(-dt * 6.8));
    if (rootRef.current) {
      const show = visScale.current > 0.03;
      rootRef.current.visible = show;
      if (show) rootRef.current.scale.setScalar(visScale.current);
    }

    openProgress.current = THREE.MathUtils.lerp(
      openProgress.current,
      opened ? 1 : 0,
      1 - Math.exp(-dt * 4.0)
    );
    hoverAmt.current = THREE.MathUtils.lerp(
      hoverAmt.current,
      hovered && !opened ? 1 : 0,
      1 - Math.exp(-dt * 6.0)
    );
    const p = openProgress.current;
    const h = hoverAmt.current;

    if (envRef.current) {
      // Gently lifts slightly above the travertine surface on hover or when opening
      const subtleBreath = reducedMotion ? 0 : Math.sin(t * 1.1) * 0.008;
      envRef.current.position.y = 0.045 + h * 0.055 + p * 0.09 + subtleBreath;
      envRef.current.rotation.x = -Math.PI * 0.48 + h * 0.06 + p * 0.24;
    }

    // Flap hinges cleanly along its real top crease
    if (flapRef.current) {
      flapRef.current.rotation.x = -p * 2.55 - h * 0.18;
    }

    // Wax seal releases smoothly as envelope opens
    if (sealRef.current) {
      sealRef.current.scale.setScalar(Math.max(0.001, (1 + h * 0.06) * (1 - p * 1.5)));
      sealRef.current.position.z = 0.04 + p * 0.14;
    }

    // Letter sheet glides out of the opened envelope
    if (letterCardRef.current) {
      const slideP = THREE.MathUtils.clamp((p - 0.25) / 0.75, 0, 1);
      letterCardRef.current.position.y = 0.02 + slideP * 0.85;
      letterCardRef.current.position.z = 0.012 + slideP * 0.055;
    }
  });

  return (
    <group ref={rootRef} position={[0, -0.05, 0]}>
      {/* Warm architectural travertine-linen stationery desk receiving real shadows */}
      <mesh position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[14, 14]} />
        <meshStandardMaterial map={deskTex} roughness={0.9} metalness={0} />
      </mesh>

      {/* Editorial botanical still-life props laid naturally BESIDE the envelope (zero edge obstruction!) */}
      <Flower
        species="eucalyptus"
        position={[-1.58, 0.04, 0.65]}
        rotation={[-Math.PI * 0.49, 0.12, -0.35]}
        scale={0.82}
        stemHeight={1.25}
        stemBend={[0.1, 0.04]}
        windStrength={0.12}
        reducedMotion={reducedMotion}
      />
      <Flower
        species="rose"
        position={[1.48, 0.05, 0.72]}
        rotation={[-Math.PI * 0.48, -0.25, 0.48]}
        headTilt={[0.25, 0, 0]}
        scale={0.78}
        stemHeight={1.08}
        bloomProgress={0.85}
        color="#EBA8BD"
        accentColor="#B95D7C"
        windStrength={0.1}
        reducedMotion={reducedMotion}
      />
      <Flower
        species="lavender"
        position={[1.28, 0.03, -0.82]}
        rotation={[-Math.PI * 0.49, 0.2, 1.12]}
        scale={0.78}
        stemHeight={1.15}
        windStrength={0.1}
        reducedMotion={reducedMotion}
      />

      {/* Thick physical folded cotton-rag envelope with irregular melted botanical wax seal */}
      <group
        ref={envRef}
        position={[0, 0.045, 0.06]}
        rotation={[-Math.PI * 0.48, 0, -0.06]}
        onClick={(e) => {
          e.stopPropagation();
          onEnvelopeTap();
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHovered(true);
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          setHovered(false);
          document.body.style.cursor = 'auto';
        }}
      >
        <mesh castShadow receiveShadow>
          <boxGeometry args={[1.86, 1.18, 0.052]} />
          <meshStandardMaterial map={envTex} roughness={0.86} metalness={0.01} />
        </mesh>

        {/* Champagne silk inner envelope liner */}
        <mesh position={[0, 0, 0.018]}>
          <boxGeometry args={[1.76, 1.08, 0.018]} />
          <meshStandardMaterial color="#ECDEC6" roughness={0.82} />
        </mesh>

        {/* Emerging cream archival letter sheet */}
        <mesh ref={letterCardRef} position={[0, 0.02, 0.012]} castShadow>
          <boxGeometry args={[1.66, 0.98, 0.014]} />
          <meshStandardMaterial color="#FFFDF8" roughness={0.8} />
        </mesh>

        {/* Hinged top triangular envelope flap */}
        <group ref={flapRef} position={[0, 0.59, 0.028]}>
          <mesh geometry={flapGeo} castShadow receiveShadow>
            <meshStandardMaterial color="#FBF5EA" roughness={0.82} metalness={0.01} />
          </mesh>
        </group>

        {/* Sculpted organic melted-edge dusty-rose-gold botanical wax seal */}
        <group ref={sealRef} position={[0, 0.01, 0.04]}>
          <mesh geometry={sealGeo} castShadow>
            <meshPhysicalMaterial
              map={waxTex}
              roughness={0.34}
              metalness={0.14}
              clearcoat={0.32}
              clearcoatRoughness={0.4}
            />
          </mesh>
        </group>
      </group>
    </group>
  );
};
