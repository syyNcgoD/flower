import * as THREE from 'three';

let cachedPetalBumpMap: THREE.CanvasTexture | null = null;
let cachedPaperTexture: THREE.CanvasTexture | null = null;

/**
 * Shared procedural silky botanical petal veining bump/roughness map (cached once).
 */
export function getPetalBumpTexture(): THREE.CanvasTexture {
  if (cachedPetalBumpMap) return cachedPetalBumpMap;
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, 256, 256);

    // Delicate fanning longitudinal botanical veins from receptacle base (bottom) to crown (top)
    for (let i = -14; i <= 14; i++) {
      const xStart = 128 + i * 3.5;
      const xEnd = 128 + i * 11.5;
      const grad = ctx.createLinearGradient(xStart, 256, xEnd, 0);
      grad.addColorStop(0, 'rgba(215, 215, 215, 0.55)');
      grad.addColorStop(0.55, 'rgba(195, 195, 195, 0.32)');
      grad.addColorStop(1, 'rgba(135, 135, 135, 0.08)');
      ctx.strokeStyle = grad;
      ctx.lineWidth = i === 0 ? 3.2 : 1.6;
      ctx.beginPath();
      ctx.moveTo(xStart, 256);
      ctx.quadraticCurveTo((xStart + xEnd) * 0.5, 130, xEnd, 4);
      ctx.stroke();
    }

    // Fine velvety epidermal sheen grain
    for (let i = 0; i < 1600; i++) {
      const gx = (i * 7919) % 256;
      const gy = (i * 104729) % 256;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.04)';
      ctx.fillRect(gx, gy, 1, 3);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.needsUpdate = true;
  cachedPetalBumpMap = tex;
  return tex;
}

/**
 * Shared archival linen cotton paper texture for bouquet parchment wrap & letter envelope.
 */
export function getCottonPaperTexture(): THREE.CanvasTexture {
  if (cachedPaperTexture) return cachedPaperTexture;
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, 512, 512);
    grad.addColorStop(0, '#FFFDF9');
    grad.addColorStop(0.5, '#FBF4E8');
    grad.addColorStop(1, '#F4E8D5');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 512);

    // Fine horizontal & vertical cotton weave fibers
    ctx.strokeStyle = 'rgba(182, 162, 132, 0.065)';
    ctx.lineWidth = 1;
    for (let y = 0; y < 512; y += 5) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(512, y);
      ctx.stroke();
    }
    for (let x = 0; x < 512; x += 7) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, 512);
      ctx.stroke();
    }

    // Subtle natural cotton pulp flecks
    for (let i = 0; i < 1800; i++) {
      const px = (i * 3571) % 512;
      const py = (i * 7919) % 512;
      ctx.fillStyle = i % 3 === 0 ? 'rgba(217, 196, 154, 0.14)' : 'rgba(255, 255, 255, 0.18)';
      ctx.fillRect(px, py, 2, 1);
    }

    // Delicate gold-champagne deckle accent near top edge
    const edgeGrad = ctx.createLinearGradient(0, 0, 0, 26);
    edgeGrad.addColorStop(0, 'rgba(217, 196, 154, 0.42)');
    edgeGrad.addColorStop(1, 'rgba(217, 196, 154, 0)');
    ctx.fillStyle = edgeGrad;
    ctx.fillRect(0, 0, 512, 26);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.needsUpdate = true;
  cachedPaperTexture = tex;
  return tex;
}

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
  heartNotch?: number;
  baseColor?: string;
  midColor?: string;
  tipColor?: string;
  throatShadow?: number;
  segmentsU?: number;
  segmentsV?: number;
}

/**
 * High-craft parametric curved botanical petal mesh with smooth rounded margins,
 * natural throat AO depth, longitudinal veining, silky cupping, and gentle tip curl.
 */
export function createPetalGeometry(opts: PetalGeometryOptions = {}): THREE.BufferGeometry {
  const {
    length = 0.42,
    width = 0.28,
    cupDepth = 0.09,
    archCurve = 0.12,
    tipCurl = 0.04,
    ruffleAmp = 0.01,
    ruffleFreq = 2.0,
    veinDepth = 0.0035,
    tipPointiness = 0.52,
    heartNotch = 0.0,
    baseColor = '#C97A95',
    midColor = '#F1C1D1',
    tipColor = '#FFF6F8',
    throatShadow = 0.82,
    segmentsU = 14,
    segmentsV = 16,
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

    // Smooth rounded obovate botanical petal profile (never jagged triangles)
    const sinProfile = Math.sin(Math.min(1, v * 0.99) * Math.PI);
    const widthShape = Math.pow(Math.max(0, sinProfile), tipPointiness);
    const upperFullness = 0.22 + 0.78 * Math.pow(v, 0.34);
    const halfW = width * 0.5 * widthShape * upperFullness;

    if (v < 0.42) {
      tmpColor.lerpColors(cBase, cMid, v / 0.42);
    } else {
      tmpColor.lerpColors(cMid, cTip, (v - 0.42) / 0.58);
    }

    // Natural interior ambient-occlusion depth near the base of the flower throat
    const ao = THREE.MathUtils.lerp(throatShadow, 1.0, Math.pow(v, 0.55));

    for (let iu = 0; iu <= segmentsU; iu++) {
      const uNorm = iu / segmentsU;
      const u = uNorm * 2 - 1;

      const x = u * halfW;

      // Soft rounded crown with optional delicate rose-petal heart cleft
      const crownRound = (1 - Math.sqrt(Math.max(0, 1 - u * u * 0.32))) * 0.04 * length * v;
      const cleft = heartNotch * Math.exp(-u * u * 18) * Math.pow(v, 3) * length;
      const y = v * length - crownRound - cleft;

      // Longitudinal S-arch + graceful outward recurved petal lip near v -> 1
      const longitudinalZ =
        -Math.sin(v * Math.PI * 0.9) * archCurve + Math.pow(v, 2.7) * tipCurl;

      // Silky transverse cupping (deepest mid-petal, smoothing toward the outer lip)
      const cupMask = Math.sin(v * Math.PI * 0.94) * (1 - u * u);
      const cupZ = -cupMask * cupDepth;

      // Subtle smooth longitudinal silk flutes + soft cosine wave along outer rim
      const veins = Math.cos(u * Math.PI * 3.0) * veinDepth * Math.sin(v * Math.PI);
      const ruffleMask = Math.pow(v, 2.2) * Math.sin(Math.abs(u) * Math.PI * 0.5);
      const ruffle = Math.cos(u * Math.PI * ruffleFreq) * ruffleAmp * ruffleMask;

      const z = longitudinalZ + cupZ + veins + ruffle;

      vertices.push(x, y, z);
      uvs.push(uNorm, v);

      const edgeGlow = 1 + Math.abs(u) * 0.03;
      colors.push(
        Math.min(1, tmpColor.r * ao * edgeGlow),
        Math.min(1, tmpColor.g * ao * edgeGlow),
        Math.min(1, tmpColor.b * ao * edgeGlow)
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
 * Generates an arching botanical blade leaf or rounded silver-dollar eucalyptus leaf.
 */
export function createLeafGeometry(opts: LeafGeometryOptions = {}): THREE.BufferGeometry {
  const {
    length = 0.65,
    width = 0.16,
    arch = 0.22,
    fold = 0.028,
    rounded = false,
    baseColor = '#3F5846',
    tipColor = '#9CB296',
  } = opts;

  const segU = 8;
  const segV = 14;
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
      ? Math.pow(Math.sin(v * Math.PI), 0.5)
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
 * Gracefully curved, tapered botanical stem from (0,0,0) to tip.
 */
export function createCurvedStemGeometry(
  height = 1.25,
  bendX = 0.08,
  bendZ = 0.04,
  radiusBottom = 0.019,
  radiusTop = 0.011,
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
 * Sculpted 3D butterfly wing (right side; mirror X for left) with natural aerodynamic camber.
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
 * Generates an open-front Parisian florist sculpted parchment paper sheet.
 * Wrapping three overlapping curved sheets (`back`, `left`, `right`) leaves the floral crown
 * completely unobstructed in front — zero petal clipping!
 */
export function createFloristPaperSheetGeometry(opts: {
  height: number;
  arcSpan: number;
  centerAngle: number;
  topRadius: number;
  bottomRadius: number;
  flareOut: number;
  foldCrease?: number;
}): THREE.BufferGeometry {
  const {
    height,
    arcSpan,
    centerAngle,
    topRadius,
    bottomRadius,
    flareOut,
    foldCrease = 0.035,
  } = opts;

  const segU = 28;
  const segV = 20;
  const vertices: number[] = [];
  const uvs: number[] = [];
  const colors: number[] = [];
  const indices: number[] = [];

  const cBottom = new THREE.Color('#E9DBC7');
  const cMid = new THREE.Color('#FAF3E8');
  const cTop = new THREE.Color('#FFFDF9');
  const tmp = new THREE.Color();

  for (let iv = 0; iv <= segV; iv++) {
    const v = iv / segV; // 0 = stem tail base, 1 = top fan rim
    const yBase = (v - 0.5) * height;

    // Ribbon waist pinch around v = 0.34
    const waist = 1 - 0.34 * Math.exp(-Math.pow((v - 0.34) / 0.14, 2));
    const baseR = THREE.MathUtils.lerp(bottomRadius, topRadius, Math.pow(v, 0.85)) * waist;
    const topCurl = v > 0.68 ? Math.pow((v - 0.68) / 0.32, 1.8) * flareOut : 0;

    if (v < 0.42) tmp.lerpColors(cBottom, cMid, v / 0.42);
    else tmp.lerpColors(cMid, cTop, (v - 0.42) / 0.58);

    for (let iu = 0; iu <= segU; iu++) {
      const uNorm = iu / segU;
      const u = uNorm * 2 - 1; // -1..1 across sheet arc
      const angle = centerAngle + u * (arcSpan * 0.5);

      // Natural paper diamond crown (higher at sheet center, gracefully sloped at wings)
      const crownArch = Math.cos(u * Math.PI * 0.48) * 0.24 * Math.pow(v, 1.3);
      // Soft tailored paper folds along sheet
      const crease = Math.sin(u * Math.PI * 2.5) * foldCrease * Math.pow(v, 1.15);

      const r = baseR + topCurl + crease;
      const x = Math.cos(angle) * r;
      const z = Math.sin(angle) * r;
      const y = yBase + crownArch;

      vertices.push(x, y, z);
      uvs.push(uNorm, 1 - v);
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
  geom.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geom.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geom.setIndex(indices);
  geom.computeVertexNormals();
  return geom;
}

/**
 * Generates a true flat, softly pinched silky satin ribbon bow loop along a closed 3D teardrop spline.
 */
export function createSilkBowLoopGeometry(side: 1 | -1 = 1): THREE.BufferGeometry {
  const segU = 28;
  const segV = 6;
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(side * 0.11, 0.085, 0.045),
    new THREE.Vector3(side * 0.22, 0.055, 0.025),
    new THREE.Vector3(side * 0.21, -0.045, -0.015),
    new THREE.Vector3(side * 0.1, -0.05, -0.01),
    new THREE.Vector3(0, 0, 0),
  ]);

  const vertices: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  const pt = new THREE.Vector3();
  const tang = new THREE.Vector3();
  const binorm = new THREE.Vector3();
  const forward = new THREE.Vector3(0, 0, 1);

  for (let iu = 0; iu <= segU; iu++) {
    const u = iu / segU;
    curve.getPointAt(u, pt);
    curve.getTangentAt(u, tang).normalize();

    // Ribbon pinches tightly at knot (u=0, u=1) and fans gracefully wide at outer bow curve (u=0.5)
    const width = 0.016 + Math.sin(u * Math.PI) * 0.068;
    binorm.crossVectors(tang, forward).normalize();
    if (binorm.lengthSq() < 0.01) binorm.set(0, 1, 0);

    for (let iv = 0; iv <= segV; iv++) {
      const vNorm = iv / segV;
      const v = vNorm * 2 - 1;
      // Soft convex satin puff across ribbon width
      const puff = (1 - v * v) * 0.012 * Math.sin(u * Math.PI);
      const px = pt.x + binorm.x * v * width * 0.35;
      const py = pt.y + v * width * 0.52;
      const pz = pt.z + puff;
      vertices.push(px, py, pz);
      uvs.push(u, vNorm);
    }
  }

  const stride = segV + 1;
  for (let iu = 0; iu < segU; iu++) {
    for (let iv = 0; iv < segV; iv++) {
      const a = iu * stride + iv;
      const b = a + 1;
      const c = a + stride;
      const d = c + 1;
      indices.push(a, b, d);
      indices.push(a, d, c);
    }
  }

  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
  geom.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geom.setIndex(indices);
  geom.computeVertexNormals();
  return geom;
}

/**
 * Generates a draped, gently twisting flat satin ribbon tail with swallowtail V-cut tip.
 */
export function createSilkRibbonTailGeometry(side: 1 | -1 = 1): THREE.BufferGeometry {
  const segU = 22;
  const segV = 5;
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(side * 0.015, 0, 0.01),
    new THREE.Vector3(side * 0.09, -0.18, 0.055),
    new THREE.Vector3(side * 0.14, -0.38, 0.025),
    new THREE.Vector3(side * 0.11, -0.62, 0.045),
  ]);

  const vertices: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  const pt = new THREE.Vector3();

  for (let iu = 0; iu <= segU; iu++) {
    const u = iu / segU;
    curve.getPointAt(u, pt);
    const halfW = THREE.MathUtils.lerp(0.016, 0.046, Math.pow(u, 0.55));
    const twist = Math.sin(u * Math.PI * 1.4) * 0.42 * side;

    for (let iv = 0; iv <= segV; iv++) {
      const vNorm = iv / segV;
      const v = vNorm * 2 - 1;
      // Swallowtail notch at the bottom tip
      const notch = u > 0.88 ? (1 - Math.abs(v)) * 0.045 * ((u - 0.88) / 0.12) : 0;
      const x = pt.x + Math.cos(twist) * v * halfW;
      const y = pt.y + notch;
      const z = pt.z + Math.sin(twist) * v * halfW;
      vertices.push(x, y, z);
      uvs.push(u, vNorm);
    }
  }

  const stride = segV + 1;
  for (let iu = 0; iu < segU; iu++) {
    for (let iv = 0; iv < segV; iv++) {
      const a = iu * stride + iv;
      const b = a + 1;
      const c = a + stride;
      const d = c + 1;
      indices.push(a, b, d);
      indices.push(a, d, c);
    }
  }

  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
  geom.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geom.setIndex(indices);
  geom.computeVertexNormals();
  return geom;
}

/**
 * Rich burnt-amber to saffron golden Fibonacci-textured floret dome for daisy centers.
 */
export function createDaisyCenterGeometry(radius = 0.118): THREE.BufferGeometry {
  const geom = new THREE.SphereGeometry(radius, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.56);
  const pos = geom.attributes.position;
  const colors: number[] = [];
  const cHeart = new THREE.Color('#B47725');
  const cMid = new THREE.Color('#DFAA3E');
  const cRim = new THREE.Color('#F5DA7F');
  const tmp = new THREE.Color();

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const r = Math.hypot(x, z) / radius;
    const angle = Math.atan2(z, x);
    // Phyllotaxis floret bumps
    const micro = 1 + Math.sin(r * 28 + angle * 8) * Math.cos(r * 24 - angle * 5) * 0.055;
    pos.setXYZ(i, x * micro, y * 0.58 * micro, z * micro);

    if (r < 0.45) tmp.lerpColors(cHeart, cMid, r / 0.45);
    else tmp.lerpColors(cMid, cRim, Math.min(1, (r - 0.45) / 0.55));
    colors.push(tmp.r, tmp.g, tmp.b);
  }
  geom.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  pos.needsUpdate = true;
  geom.computeVertexNormals();
  return geom;
}

/**
 * Radial-fading seamless meadow mist ground material (zero visible hard circular edges).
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
        vec3 col = mix(uInnerColor, uOuterColor, smoothstep(0.0, 0.82, dist));
        float alpha = 1.0 - smoothstep(0.36, 0.96, dist);
        gl_FragColor = vec4(col, alpha * 0.94);
      }
    `,
  });
}
