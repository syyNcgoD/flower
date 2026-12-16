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
 * Generates an authentic cotton-rag folded envelope texture with realistic pocket seams,
 * soft bevel shadows, and debossed botanical border detailing.
 */
function createEnvelopeFaceTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 640;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    // Warm handmade cotton rag ivory base
    const grad = ctx.createLinearGradient(0, 0, 1024, 640);
    grad.addColorStop(0, '#FFFDF9');
    grad.addColorStop(0.55, '#FCF6EB');
    grad.addColorStop(1, '#F3E8D6');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1024, 640);

    // Subtle linen weave texture
    ctx.strokeStyle = 'rgba(176, 156, 128, 0.05)';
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

    // Left & right folded side envelope flaps with soft crease shadows
    ctx.save();
    ctx.fillStyle = 'rgba(235, 222, 202, 0.36)';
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

    // Lower trapezoidal folded pocket flap
    const lowerGrad = ctx.createLinearGradient(512, 285, 512, 640);
    lowerGrad.addColorStop(0, '#FFFBF4');
    lowerGrad.addColorStop(1, '#F6ECDC');
    ctx.fillStyle = lowerGrad;
    ctx.beginPath();
    ctx.moveTo(0, 640);
    ctx.lineTo(448, 295);
    ctx.quadraticCurveTo(512, 268, 576, 295);
    ctx.lineTo(1024, 640);
    ctx.closePath();
    ctx.fill();

    // Crisp subtle pocket seam lines & soft cast fold shadow
    ctx.strokeStyle = 'rgba(186, 166, 138, 0.42)';
    ctx.lineWidth = 2.2;
    ctx.stroke();

    // Delicate blind-debossed gold botanical hairline border
    ctx.strokeStyle = 'rgba(217, 196, 154, 0.52)';
    ctx.lineWidth = 1.6;
    ctx.strokeRect(24, 24, 976, 592);

    // Subtle botanical sprig embossing at bottom-right corner
    ctx.save();
    ctx.translate(880, 535);
    ctx.strokeStyle = 'rgba(194, 174, 140, 0.36)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 40);
    ctx.quadraticCurveTo(18, 0, 52, -32);
    ctx.stroke();
    ctx.fillStyle = 'rgba(217, 196, 154, 0.22)';
    ctx.beginPath();
    ctx.ellipse(24, 4, 14, 7, -0.5, 0, Math.PI * 2);
    ctx.ellipse(40, -14, 13, 6.5, -0.7, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    ctx.restore();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

function createWaxSealTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(104, 96, 14, 128, 128, 124);
    grad.addColorStop(0, '#EEDAB0');
    grad.addColorStop(0.58, '#CEAC74');
    grad.addColorStop(0.86, '#B08D55');
    grad.addColorStop(1, '#8F6E3E');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);

    ctx.strokeStyle = 'rgba(255, 247, 228, 0.62)';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(128, 128, 88, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(128, 96, 48, 0.35)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(128, 128, 81, 0, Math.PI * 2);
    ctx.stroke();

    // Embossed botanical flower motif inside wax seal
    ctx.save();
    ctx.translate(128, 128);
    ctx.fillStyle = 'rgba(255, 248, 234, 0.72)';
    for (let i = 0; i < 6; i++) {
      ctx.rotate((Math.PI * 2) / 6);
      ctx.beginPath();
      ctx.ellipse(0, -30, 12, 23, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.beginPath();
    ctx.arc(0, 0, 11, 0, Math.PI * 2);
    ctx.fillStyle = '#AD8B53';
    ctx.fill();
    ctx.restore();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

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

  const { flapGeo, sealGeo, envTex, waxTex } = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(-0.92, 0);
    shape.lineTo(0.92, 0);
    shape.lineTo(0.09, -0.57);
    shape.quadraticCurveTo(0, -0.63, -0.09, -0.57);
    shape.closePath();

    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.01,
      bevelEnabled: true,
      bevelThickness: 0.005,
      bevelSize: 0.005,
      bevelSegments: 3,
    });

    // Organic irregular melted wax seal silhouette
    const waxShape = new THREE.Shape();
    const pts = 32;
    for (let i = 0; i <= pts; i++) {
      const a = (i / pts) * Math.PI * 2;
      const r = 0.168 + Math.sin(a * 5) * 0.011 + Math.cos(a * 3 + 1.2) * 0.009;
      const x = Math.cos(a) * r;
      const y = Math.sin(a) * r;
      if (i === 0) waxShape.moveTo(x, y);
      else waxShape.lineTo(x, y);
    }
    const sGeo = new THREE.ExtrudeGeometry(waxShape, {
      depth: 0.024,
      bevelEnabled: true,
      bevelThickness: 0.012,
      bevelSize: 0.012,
      bevelSegments: 4,
    });
    // Normalize UVs cleanly onto the face of the wax seal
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
    };
  }, []);

  useEffect(() => {
    return () => {
      flapGeo.dispose();
      sealGeo.dispose();
      envTex.dispose();
      waxTex.dispose();
    };
  }, [flapGeo, sealGeo, envTex, waxTex]);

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
      1 - Math.exp(-dt * 4.2)
    );
    hoverAmt.current = THREE.MathUtils.lerp(
      hoverAmt.current,
      hovered && !opened ? 1 : 0,
      1 - Math.exp(-dt * 6.0)
    );
    const p = openProgress.current;
    const h = hoverAmt.current;

    if (envRef.current) {
      const floatY = reducedMotion ? 0 : Math.sin(t * 1.3) * 0.055;
      const swayZ = reducedMotion ? 0 : Math.sin(t * 0.85) * 0.025;
      envRef.current.position.y = 0.72 + floatY + h * 0.05;
      envRef.current.rotation.z = swayZ;
      envRef.current.rotation.y =
        (reducedMotion ? 0 : Math.sin(t * 0.6) * 0.085) * (1 - p * 0.65);
      envRef.current.rotation.x = -0.14 + p * 0.16 - h * 0.06;
    }

    // Subtle anticipation flap lift on hover before full choreographed open
    if (flapRef.current) {
      flapRef.current.rotation.x = -p * 2.4 - h * 0.16;
    }

    if (sealRef.current) {
      sealRef.current.scale.setScalar(Math.max(0.001, (1 + h * 0.08) * (1 - p * 1.45)));
      sealRef.current.position.z = 0.038 + p * 0.12;
    }

    if (letterCardRef.current) {
      const slideP = THREE.MathUtils.clamp((p - 0.25) / 0.75, 0, 1);
      letterCardRef.current.position.y = 0.02 + slideP * 0.72;
      letterCardRef.current.position.z = 0.008 + slideP * 0.055;
    }
  });

  return (
    <group ref={rootRef}>
      {/* Lush lower flower bed softly framing the floating envelope */}
      <group position={[0, -0.94, 0]}>
        <Flower species="rose" position={[-1.48, -0.1, -0.22]} headTilt={[0.36, 0.15, 0]} scale={1.12} stemHeight={0.94} bloomProgress={1} color="#F3C1D1" accentColor="#C9738F" windPhase={0.4} reducedMotion={reducedMotion} />
        <Flower species="tulip" position={[-0.76, -0.12, 0.24]} headTilt={[0.28, 0, 0]} scale={1.0} stemHeight={0.85} bloomProgress={1} color="#FFFBF4" accentColor="#E8B2C2" windPhase={1.2} reducedMotion={reducedMotion} />
        <Flower species="daisy" position={[0.02, -0.14, 0.38]} headTilt={[0.42, 0, 0]} scale={0.92} stemHeight={0.78} bloomProgress={1} windPhase={2.1} reducedMotion={reducedMotion} />
        <Flower species="peony" position={[0.88, -0.1, 0.18]} headTilt={[0.36, -0.15, 0]} scale={1.1} stemHeight={0.92} bloomProgress={1} color="#F7D6E1" accentColor="#D4849F" windPhase={2.9} reducedMotion={reducedMotion} />
        <Flower species="lavender" position={[1.55, -0.12, -0.2]} scale={1.06} stemHeight={1.12} bloomProgress={1} windPhase={3.6} reducedMotion={reducedMotion} />
        <Flower species="eucalyptus" position={[-1.88, -0.15, -0.58]} scale={1.0} stemHeight={1.15} windPhase={1.8} reducedMotion={reducedMotion} />
        <Flower species="eucalyptus" position={[1.88, -0.15, -0.58]} scale={1.0} stemHeight={1.15} windPhase={4.1} reducedMotion={reducedMotion} />
      </group>

      {/* Tactile textured ivory linen envelope with organic melted wax seal */}
      <group
        ref={envRef}
        position={[0, 0.72, 0.18]}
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
        {/* Envelope body with folded pocket seam texture */}
        <mesh castShadow receiveShadow>
          <boxGeometry args={[1.86, 1.18, 0.042]} />
          <meshStandardMaterial
            map={envTex}
            emissive="#FFF6E8"
            emissiveIntensity={0.14}
            roughness={0.82}
            metalness={0.01}
          />
        </mesh>

        {/* Champagne silk inner envelope liner */}
        <mesh position={[0, 0, 0.014]}>
          <boxGeometry args={[1.76, 1.08, 0.018]} />
          <meshStandardMaterial color="#EFE1CA" roughness={0.8} />
        </mesh>

        {/* Emerging cream archival letter sheet */}
        <mesh ref={letterCardRef} position={[0, 0.02, 0.008]} castShadow>
          <boxGeometry args={[1.66, 0.98, 0.014]} />
          <meshStandardMaterial color="#FFFDF9" emissive="#FFF8EC" emissiveIntensity={0.14} roughness={0.78} />
        </mesh>

        {/* Hinged top triangular envelope flap */}
        <group ref={flapRef} position={[0, 0.59, 0.024]}>
          <mesh geometry={flapGeo} castShadow receiveShadow>
            <meshStandardMaterial
              color="#FFFBF3"
              emissive="#FFF5E6"
              emissiveIntensity={0.15}
              roughness={0.78}
              metalness={0.01}
            />
          </mesh>
        </group>

        {/* Sculpted organic melted-edge botanical wax seal */}
        <group ref={sealRef} position={[0, 0.01, 0.038]}>
          <mesh geometry={sealGeo} castShadow>
            <meshPhysicalMaterial
              map={waxTex}
              roughness={0.34}
              metalness={0.18}
              clearcoat={0.28}
              clearcoatRoughness={0.42}
            />
          </mesh>
        </group>
      </group>
    </group>
  );
};
