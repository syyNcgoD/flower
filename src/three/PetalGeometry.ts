import * as THREE from 'three';

export interface PetalGeometryOptions {
  length?: number;
  width?: number;
  cupDepth?: number;
  archCurve?: number;
  tipCurl?: number;
  ruffleAmp?: number;
  ruffleFreq?: number;
  veinDepth?: number;
  tipPointiness?: number;
  baseColor?: string;
  midColor?: string;
  tipColor?: string;
  segmentsU?: number;
  segmentsV?: number;
}

/**
 * Generates an organic curved botanical petal mesh with receptacle origin at (0, 0, 0),
 * silky cupping, longitudinal S-arch, delicate veining, scalloped ruffle, and vertex color gradients.
 */
export function createPetalGeometry(opts: PetalGeometryOptions = {}): THREE.BufferGeometry {
  const {
    length = 0.42,
    width = 0.28,
    cupDepth = 0.085,
    archCurve = 0.12,
    tipCurl = 0.035,
    ruffleAmp = 0.014,
    ruffleFreq = 3.5,
    veinDepth = 0.004,
    tipPointiness = 0.56,
    baseColor = '#DF9CB2',
    midColor = '#F3C7D5',
    tipColor = '#FFF8F9',
    segmentsU = 12,
    segmentsV = 14,
  } = opts;

  const geom = new THREE.BufferGeometry();
  const vertices: number[] = [];
  const colors: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  const cBase = new THREE.Color(baseColor);
  const cMid = new THREE.Color(midColor);
  const cTip = new THREE.Color(tipColor);
  const tmpColor = new THREE.Color();

  for (let iv = 0; iv <= segmentsV; iv++) {
    const v = iv / segmentsV;

    // Rounded obovate botanical petal profile (lush upper fullness, soft rounded crown)
    const sinProfile = Math.sin(Math.min(1, v * 0.985) * Math.PI);
    const widthShape = Math.pow(sinProfile, tipPointiness);
    const upperFullness = 0.24 + 0.76 * Math.pow(v, 0.32);
    const halfW = width * 0.5 * widthShape * upperFullness;

    if (v < 0.44) {
      tmpColor.lerpColors(cBase, cMid, v / 0.44);
    } else {
      tmpColor.lerpColors(cMid, cTip, (v - 0.44) / 0.56);
    }

    for (let iu = 0; iu <= segmentsU; iu++) {
      const uNorm = iu / segmentsU;
      const u = uNorm * 2 - 1;

      const x = u * halfW;
      const edgeDrop = (1 - Math.sqrt(Math.max(0, 1 - u * u * 0.35))) * 0.035 * length * v;
      const y = v * length - edgeDrop;

      // Bowl-like inward curve near base, gentle outward grace near rim
      const longitudinalZ =
        -Math.sin(v * Math.PI * 0.92) * archCurve + Math.pow(v, 2.8) * tipCurl;

      // Deep natural botanical cupping (edges hug inward toward the center)
      const cupMask = Math.sin(v * Math.PI * 0.96) * (1 - u * u);
      const cupZ = -cupMask * cupDepth;

      // Delicate veining + velvety organic ruffle near outer margin
      const veins = Math.cos(u * Math.PI * 4) * veinDepth * Math.sin(v * Math.PI);
      const ruffleMask = Math.pow(v, 2.0) * (0.4 + 0.6 * Math.abs(u));
      const ruffle = Math.sin(u * Math.PI * ruffleFreq + v * 2.0) * ruffleAmp * ruffleMask;

      const z = longitudinalZ + cupZ + veins + ruffle;

      vertices.push(x, y, z);
      uvs.push(uNorm, v);

      const edgeLift = 1 + Math.abs(u) * 0.035;
      colors.push(
        Math.min(1, tmpColor.r * edgeLift),
        Math.min(1, tmpColor.g * edgeLift),
        Math.min(1, tmpColor.b * edgeLift)
      );
    }
  }

  const rowStride = segmentsU + 1;
  for (let iv = 0; iv < segmentsV; iv++) {
    for (let iu = 0; iu < segmentsU; iu++) {
      const a = iv * rowStride + iu;
      const b = a + 1;
      const c = a + rowStride;
      const d = c + 1;
      indices.push(a, b, d);
      indices.push(a, d, c);
    }
  }

  geom.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
  geom.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geom.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geom.setIndex(indices);
  geom.computeVertexNormals();
  return geom;
}

export interface LeafGeometryOptions {
  length?: number;
  width?: number;
  arch?: number;
  fold?: number;
  rounded?: boolean;
  baseColor?: string;
  tipColor?: string;
}

/**
 * Generates an arching botanical blade leaf or rounded silver-sage eucalyptus leaf.
 */
export function createLeafGeometry(opts: LeafGeometryOptions = {}): THREE.BufferGeometry {
  const {
    length = 0.65,
    width = 0.16,
    arch = 0.22,
    fold = 0.028,
    rounded = false,
    baseColor = '#4B6351',
    tipColor = '#A8B9A0',
  } = opts;

  const segU = 6;
  const segV = 12;
  const vertices: number[] = [];
  const colors: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  const cBase = new THREE.Color(baseColor);
  const cTip = new THREE.Color(tipColor);
  const tmp = new THREE.Color();

  for (let iv = 0; iv <= segV; iv++) {
    const v = iv / segV;
    const widthProfile = rounded
      ? Math.pow(Math.sin(v * Math.PI), 0.52)
      : Math.sin(Math.pow(v, 0.72) * Math.PI);
    const halfW = width * 0.5 * widthProfile;

    tmp.lerpColors(cBase, cTip, Math.pow(v, 0.75));

    for (let iu = 0; iu <= segU; iu++) {
      const uNorm = iu / segU;
      const u = uNorm * 2 - 1;
      const x = u * halfW;
      const y = v * length;

      const zArch = Math.pow(v, 1.85) * arch;
      const zFold = (1 - Math.abs(u)) * fold * Math.sin(v * Math.PI);
      const z = zArch - zFold;

      vertices.push(x, y, z);
      uvs.push(uNorm, v);
      colors.push(tmp.r, tmp.g, tmp.b);
    }
  }

  const stride = segU + 1;
  for (let iv = 0; iv < segV; iv++) {
    for (let iu = 0; iu < segU; iu++) {
      const a = iv * stride + iu;
      const b = a + 1;
      const c = a + stride;
      const d = c + 1;
      indices.push(a, b, d);
      indices.push(a, d, c);
    }
  }

  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
  geom.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geom.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geom.setIndex(indices);
  geom.computeVertexNormals();
  return geom;
}

/**
 * Creates a gracefully curved, tapered botanical stem from (0,0,0) to tip.
 */
export function createCurvedStemGeometry(
  height = 1.25,
  bendX = 0.08,
  bendZ = 0.04,
  radiusBottom = 0.02,
  radiusTop = 0.012,
  radialSegs = 8,
  tubularSegs = 16
): { geometry: THREE.BufferGeometry; tipPosition: THREE.Vector3; tipTangent: THREE.Vector3 } {
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(bendX * 0.35, height * 0.34, bendZ * 0.45),
    new THREE.Vector3(bendX * 0.85, height * 0.72, bendZ * 0.8),
    new THREE.Vector3(bendX, height, bendZ),
  ]);

  const geom = new THREE.TubeGeometry(curve, tubularSegs, radiusBottom, radialSegs, false);
  const pos = geom.attributes.position;
  const center = new THREE.Vector3();
  const v = new THREE.Vector3();

  for (let i = 0; i <= tubularSegs; i++) {
    const t = i / tubularSegs;
    curve.getPointAt(t, center);
    const scale = THREE.MathUtils.lerp(1, radiusTop / radiusBottom, t);
    for (let j = 0; j <= radialSegs; j++) {
      const idx = i * (radialSegs + 1) + j;
      v.fromBufferAttribute(pos, idx);
      v.sub(center).multiplyScalar(scale).add(center);
      pos.setXYZ(idx, v.x, v.y, v.z);
    }
  }
  pos.needsUpdate = true;
  geom.computeVertexNormals();

  return {
    geometry: geom,
    tipPosition: curve.getPointAt(1),
    tipTangent: curve.getTangentAt(1).normalize(),
  };
}

/**
 * Generates an artistically shaped 3D butterfly wing (right side; mirror X for left).
 * Lies cleanly in the XY plane so flapping around Y reveals the painted wing face clearly.
 */
export function createButterflyWingGeometry(isForewing = true): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  if (isForewing) {
    shape.moveTo(0, 0.02);
    shape.bezierCurveTo(0.08, 0.22, 0.26, 0.32, 0.4, 0.24);
    shape.bezierCurveTo(0.47, 0.19, 0.44, 0.04, 0.32, -0.03);
    shape.bezierCurveTo(0.22, -0.09, 0.09, -0.06, 0, -0.01);
  } else {
    shape.moveTo(0, -0.01);
    shape.bezierCurveTo(0.14, -0.02, 0.28, -0.1, 0.25, -0.22);
    shape.bezierCurveTo(0.22, -0.32, 0.09, -0.33, 0.04, -0.24);
    shape.bezierCurveTo(0.01, -0.16, 0, -0.08, 0, -0.01);
  }

  const geom = new THREE.ShapeGeometry(shape, 16);
  const pos = geom.attributes.position;
  const uvs = geom.attributes.uv;

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const camber = Math.sin(Math.min(1, x / 0.44) * Math.PI) * 0.026;
    pos.setZ(i, camber);
    uvs.setXY(
      i,
      THREE.MathUtils.clamp(x / 0.46, 0, 1),
      THREE.MathUtils.clamp((y + 0.34) / 0.66, 0, 1)
    );
  }
  pos.needsUpdate = true;
  uvs.needsUpdate = true;
  geom.computeVertexNormals();
  return geom;
}

/**
 * Generates tailored Parisian florist pleated ivory paper wrap cone for the bouquet.
 * Higher sculptural back collar and gracefully folded front rim that cradles the blooms.
 */
export function createBouquetWrapGeometry(
  height = 1.62,
  topRadius = 0.78,
  bottomRadius = 0.16,
  pleats = 8
): THREE.BufferGeometry {
  const radSegs = 60;
  const hSegs = 22;
  const geom = new THREE.CylinderGeometry(topRadius, bottomRadius, height, radSegs, hSegs, true);
  const pos = geom.attributes.position;
  const colors: number[] = [];
  const cLower = new THREE.Color('#EFE3D0');
  const cMid = new THREE.Color('#FAF3E7');
  const cTop = new THREE.Color('#FFFDF8');
  const tmp = new THREE.Color();

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const v = (y + height * 0.5) / height;
    const angle = Math.atan2(z, x);

    // Tailored ribbon waist pinch around v = 0.33
    const waist = 1 - 0.34 * Math.exp(-Math.pow((v - 0.33) / 0.14, 2));

    // Higher sculptural Parisian florist fan collar behind the flowers (-z), lower scalloped dip in front (+z)
    const backFan = Math.max(0, -Math.sin(angle)) * 0.42 * Math.pow(v, 1.35);
    const frontDip = Math.max(0, Math.sin(angle)) * -0.18 * Math.pow(v, 1.8);
    const pleatWave = Math.sin(angle * pleats + v * 0.6) * 0.048 * Math.pow(v, 1.1);
    const upperFlare = v > 0.62 ? Math.pow((v - 0.62) / 0.38, 1.55) * 0.18 : 0;

    const r = Math.hypot(x, z) * waist + pleatWave + upperFlare;
    pos.setXYZ(i, Math.cos(angle) * r, y + backFan + frontDip, Math.sin(angle) * r);

    if (v < 0.45) {
      tmp.lerpColors(cLower, cMid, v / 0.45);
    } else {
      tmp.lerpColors(cMid, cTop, (v - 0.45) / 0.55);
    }
    colors.push(tmp.r, tmp.g, tmp.b);
  }

  geom.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  pos.needsUpdate = true;
  geom.computeVertexNormals();
  return geom;
}

/**
 * Creates a soft golden-ochre textured floret disc for daisy centers.
 */
export function createDaisyCenterGeometry(radius = 0.11): THREE.BufferGeometry {
  const geom = new THREE.SphereGeometry(radius, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.55);
  const pos = geom.attributes.position;
  const colors: number[] = [];
  const cCenter = new THREE.Color('#C9953B');
  const cOuter = new THREE.Color('#F0CE7A');
  const tmp = new THREE.Color();

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const r = Math.hypot(x, z) / radius;
    const bump = 1 + Math.sin(x * 75) * Math.cos(z * 75) * 0.05;
    pos.setXYZ(i, x * bump, y * 0.62 * bump, z * bump);

    tmp.lerpColors(cCenter, cOuter, THREE.MathUtils.clamp(r, 0, 1));
    colors.push(tmp.r, tmp.g, tmp.b);
  }
  geom.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  pos.needsUpdate = true;
  geom.computeVertexNormals();
  return geom;
}

/**
 * Creates a radial-fading seamless meadow ground material so the garden floor melts organically
 * into the atmospheric mist with zero visible hard circular disc edge.
 */
export function createSeamlessGroundMaterial(innerHex: string, outerHex: string): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: {
      uInnerColor: { value: new THREE.Color(innerHex) },
      uOuterColor: { value: new THREE.Color(outerHex) },
    },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform vec3 uInnerColor;
      uniform vec3 uOuterColor;
      varying vec2 vUv;
      void main() {
        float dist = length(vUv - vec2(0.5)) * 2.0;
        vec3 col = mix(uInnerColor, uOuterColor, smoothstep(0.0, 0.85, dist));
        float alpha = 1.0 - smoothstep(0.42, 0.98, dist);
        gl_FragColor = vec4(col, alpha * 0.92);
      }
    `,
  });
}
