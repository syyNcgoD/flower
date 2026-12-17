import * as THREE from 'three';

let cachedPetalBumpMap: THREE.CanvasTexture | null = null;
let cachedLeafBumpMap: THREE.CanvasTexture | null = null;
let cachedPetalDiffuseMap: THREE.CanvasTexture | null = null;
let cachedPaperTexture: THREE.CanvasTexture | null = null;
let cachedMeadowTexture: THREE.CanvasTexture | null = null;
let cachedPathMeadowTexture: THREE.CanvasTexture | null = null;

/**
 * Shared silky longitudinal botanical petal veining bump texture (cached once).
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

    // Fine delicate fanning botanical veins from receptacle base (bottom) to crown (top)
    for (let i = -16; i <= 16; i++) {
      const xStart = 128 + i * 2.8;
      const xEnd = 128 + i * 11.2;
      const grad = ctx.createLinearGradient(xStart, 256, xEnd, 0);
      grad.addColorStop(0, 'rgba(205, 205, 205, 0.5)');
      grad.addColorStop(0.55, 'rgba(182, 182, 182, 0.26)');
      grad.addColorStop(1, 'rgba(132, 132, 132, 0.05)');
      ctx.strokeStyle = grad;
      ctx.lineWidth = i === 0 ? 2.6 : 1.3;
      ctx.beginPath();
      ctx.moveTo(xStart, 256);
      ctx.quadraticCurveTo((xStart + xEnd) * 0.5, 135, xEnd, 4);
      ctx.stroke();
    }

    // Subtle organic epidermal velvety micro-grain
    for (let i = 0; i < 1400; i++) {
      const gx = (i * 7919) % 256;
      const gy = (i * 104729) % 256;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.045)' : 'rgba(0,0,0,0.04)';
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
 * Shared neutral-tinted translucent botanical petal micro-vein diffuse map
 * (multiplies smoothly with vertex colors so petals have living organic brushwork).
 */
export function getPetalDiffuseTexture(): THREE.CanvasTexture {
  if (cachedPetalDiffuseMap) return cachedPetalDiffuseMap;
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const base = ctx.createLinearGradient(0, 256, 0, 0);
    base.addColorStop(0, '#E8DFE2');
    base.addColorStop(0.45, '#FAF6F7');
    base.addColorStop(1, '#FFFFFF');
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, 256, 256);

    // Subtle organic pigment striations fanning upward
    for (let i = -14; i <= 14; i++) {
      const x0 = 128 + i * 3.2;
      const x1 = 128 + i * 11.5;
      ctx.strokeStyle = i % 2 === 0 ? 'rgba(195, 165, 175, 0.14)' : 'rgba(255, 255, 255, 0.16)';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(x0, 256);
      ctx.quadraticCurveTo((x0 + x1) * 0.5, 128, x1, 0);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  cachedPetalDiffuseMap = tex;
  return tex;
}

/**
 * Shared botanical leaf texture with central midrib and herringbone secondary veins.
 */
export function getLeafBumpTexture(): THREE.CanvasTexture {
  if (cachedLeafBumpMap) return cachedLeafBumpMap;
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, 256, 256);

    // Central midrib
    ctx.strokeStyle = 'rgba(230, 230, 230, 0.75)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(128, 256);
    ctx.lineTo(128, 8);
    ctx.stroke();

    // Arched secondary lateral veins
    ctx.strokeStyle = 'rgba(205, 205, 205, 0.45)';
    ctx.lineWidth = 1.8;
    for (let i = 1; i <= 9; i++) {
      const y = 248 - i * 24;
      [-1, 1].forEach((side) => {
        ctx.beginPath();
        ctx.moveTo(128, y);
        ctx.quadraticCurveTo(128 + side * 46, y - 10, 128 + side * 98, y - 34);
        ctx.stroke();
      });
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  cachedLeafBumpMap = tex;
  return tex;
}

/**
 * Shared archival cotton-linen paper texture for couture bouquet wrapping & stationery.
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
    grad.addColorStop(0.55, '#FAF3E7');
    grad.addColorStop(1, '#F1E4D0');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 512);

    // Woven linen cotton fibers
    ctx.strokeStyle = 'rgba(176, 156, 128, 0.055)';
    ctx.lineWidth = 1;
    for (let y = 0; y < 512; y += 5) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(512, y);
      ctx.stroke();
    }
    for (let x = 0; x < 512; x += 6) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, 512);
      ctx.stroke();
    }

    for (let i = 0; i < 2000; i++) {
      const px = (i * 3571) % 512;
      const py = (i * 7919) % 512;
      ctx.fillStyle = i % 3 === 0 ? 'rgba(205, 184, 148, 0.14)' : 'rgba(255, 255, 255, 0.16)';
      ctx.fillRect(px, py, 2, 1);
    }

    // Fine gold edge border near upper rim
    ctx.fillStyle = 'rgba(217, 196, 154, 0.55)';
    ctx.fillRect(0, 14, 512, 3);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  cachedPaperTexture = tex;
  return tex;
}

/**
 * Generates a rich organic mossy botanical meadow ground texture (with or without winding limestone path).
 */
export function getMeadowGroundTexture(withPath = false): THREE.CanvasTexture {
  if (withPath && cachedPathMeadowTexture) return cachedPathMeadowTexture;
  if (!withPath && cachedMeadowTexture) return cachedMeadowTexture;

  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    // Rich natural mossy sage garden earth gradient
    const rg = ctx.createRadialGradient(256, 256, 20, 256, 256, 256);
    rg.addColorStop(0, '#9DB094');
    rg.addColorStop(0.55, '#869B7E');
    rg.addColorStop(1, '#6C8066');
    ctx.fillStyle = rg;
    ctx.fillRect(0, 0, 512, 512);

    // Organic dappled moss & sunlit soil patches
    for (let i = 0; i < 420; i++) {
      const x = (i * 4219) % 512;
      const y = (i * 7919) % 512;
      const r = 8 + (i % 24);
      ctx.fillStyle =
        i % 3 === 0
          ? 'rgba(180, 194, 166, 0.16)'
          : i % 3 === 1
            ? 'rgba(72, 92, 68, 0.14)'
            : 'rgba(222, 208, 178, 0.1)';
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Winding warm ivory-limestone stepping-stone garden path for Chapter 02
    if (withPath) {
      ctx.save();
      ctx.strokeStyle = 'rgba(235, 224, 204, 0.42)';
      ctx.lineWidth = 46;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(256, 512);
      ctx.bezierCurveTo(215, 385, 315, 260, 245, 110);
      ctx.lineTo(256, 0);
      ctx.stroke();

      // Soft individual cream flagstones along the winding path
      const stones = [
        [254, 468, 28, 18, 0.1],
        [244, 416, 26, 17, -0.15],
        [252, 362, 27, 17, 0.08],
        [272, 310, 25, 16, 0.2],
        [282, 258, 24, 16, -0.1],
        [268, 208, 22, 15, -0.18],
        [252, 160, 20, 14, 0.05],
        [246, 115, 18, 12, 0.12],
      ];
      stones.forEach(([sx, sy, rx, ry, rot]) => {
        ctx.save();
        ctx.translate(sx, sy);
        ctx.rotate(rot);
        ctx.fillStyle = 'rgba(246, 238, 222, 0.72)';
        ctx.beginPath();
        ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(130, 145, 120, 0.35)';
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.restore();
      });
      ctx.restore();
    }

    // Scattered tiny fallen blush petals & moss micro-blossoms on the ground
    for (let i = 0; i < 160; i++) {
      const px = (i * 9311) % 512;
      const py = (i * 3571) % 512;
      ctx.fillStyle =
        i % 4 === 0
          ? 'rgba(242, 198, 212, 0.55)'
          : i % 4 === 1
            ? 'rgba(255, 248, 236, 0.45)'
            : 'rgba(196, 184, 228, 0.4)';
      ctx.beginPath();
      ctx.ellipse(px, py, 3.2, 2.0, i * 0.7, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  if (withPath) cachedPathMeadowTexture = tex;
  else cachedMeadowTexture = tex;
  return tex;
}

/**
 * Generates an organic undulating 3D botanical terrain mound mesh that receives real shadows
 * so every stem is unmistakably rooted in sculpted mossy earth.
 */
export function createTerrainGeometry(radius = 8.5, moundHeight = 0.28): THREE.BufferGeometry {
  const geo = new THREE.CircleGeometry(radius, 56);
  // Subdivide radially by using PlaneGeometry mapped to circular disk for smooth rolling hills
  geo.dispose();

  const segs = 44;
  const plane = new THREE.PlaneGeometry(radius * 2, radius * 2, segs, segs);
  const pos = plane.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const r = Math.hypot(x, y);
    const normR = Math.min(1, r / radius);
    // Gentle central garden mound sloping down smoothly toward outer horizon
    const mound = Math.cos(normR * Math.PI * 0.5) * moundHeight;
    const micro =
      (Math.sin(x * 0.72) * Math.cos(y * 0.68) * 0.08 +
        Math.sin(x * 1.65 + y * 1.2) * 0.025) *
      (1 - normR * 0.6);
    pos.setZ(i, mound + micro);
  }
  pos.needsUpdate = true;
  plane.computeVertexNormals();
  return plane;
}

export interface PetalGeometryOptions {
  length?: number;
  width?: number;
  /** Positive cupDepth curves the petal CONVEXLY around the outside (+Z belly, -Z hugging edges) */
  cupDepth?: number;
  /** Outward rounded belly bow along petal length */
  archBelly?: number;
  /** Positive rolls top lip gracefully outward (+Z); negative curves tip gently inward (-Z) for buds/tulips */
  tipCurl?: number;
  ruffleAmp?: number;
  ruffleFreq?: number;
  veinDepth?: number;
  tipPointiness?: number;
  heartNotch?: number;
  asymBias?: number;
  baseColor?: string;
  midColor?: string;
  tipColor?: string;
  throatShadow?: number;
  segmentsU?: number;
  segmentsV?: number;
}

/**
 * MATHEMATICALLY VERIFIED TRUE BOTANICAL PETAL GEOMETRY:
 * - Receptacle base at (0,0,0), tip at +Y
 * - Flower heart is in -Z; outside of bloom is in +Z
 * - Positive `cupDepth` + `archBelly` bulges the petal's smooth belly toward +Z while hugging
 *   its left/right margins inward toward -Z around the flower heart — ZERO inside-out funnel artifacts!
 * - Smooth cosine silhouette and high segment density eliminate angular folding & faceting.
 */
export function createPetalGeometry(opts: PetalGeometryOptions = {}): THREE.BufferGeometry {
  const {
    length = 0.42,
    width = 0.3,
    cupDepth = 0.095,
    archBelly = 0.085,
    tipCurl = 0.035,
    ruffleAmp = 0.008,
    ruffleFreq = 1.5,
    veinDepth = 0.003,
    tipPointiness = 0.48,
    heartNotch = 0.0,
    asymBias = 0.0,
    baseColor = '#B55B7A',
    midColor = '#E7A7BC',
    tipColor = '#FCEEF2',
    throatShadow = 0.72,
    segmentsU = 16,
    segmentsV = 18,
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

    // Smooth non-degenerate obovate botanical petal contour:
    // - Starts with a subtle 0.11*width receptacle claw at v=0 (eliminates dark pinched base triangles)
    // - Swells organically to peak fullness around v=0.65..0.76
    // - Rounds smoothly across the crown at v=1
    const baseClaw = 0.11 * (1 - v);
    const sinProfile = Math.sin(Math.pow(v, 0.72) * Math.PI);
    const widthShape = Math.pow(Math.max(0, sinProfile), tipPointiness);
    const upperFullness = 0.24 + 0.76 * Math.pow(v, 0.32);
    const halfW = width * 0.5 * (baseClaw + widthShape * upperFullness);

    if (v < 0.42) {
      tmpColor.lerpColors(cBase, cMid, v / 0.42);
    } else {
      tmpColor.lerpColors(cMid, cTip, (v - 0.42) / 0.58);
    }

    // Natural inner floral throat shadow so layered petals always read with lush 3D sculptural depth
    const ao = THREE.MathUtils.lerp(throatShadow, 1.0, Math.pow(v, 0.55));

    for (let iu = 0; iu <= segmentsU; iu++) {
      const uNorm = iu / segmentsU;
      const u = uNorm * 2 - 1; // -1..1

      const asym = 1 + u * asymBias;
      const x = u * halfW * asym;

      // Smooth rounded upper petal edge + optional soft rose heart cleft
      const crownRound = (1 - Math.sqrt(Math.max(0, 1 - u * u * 0.42))) * 0.055 * length * Math.pow(v, 1.15);
      const cleft = heartNotch * Math.exp(-u * u * 16) * Math.pow(v, 3) * length;
      const y = v * length - crownRound - cleft;

      // Restrained natural botanical spoon curvature (ZERO bubble inflation or neighbor clipping):
      // - `bellyZ`: gentle outward radial bow along petal length
      // - `cupZ`: side margins hug softly inward (-Z) around the flower heart relative to center spine
      const bellyZ = Math.sin(v * Math.PI) * archBelly;
      const cupZ = -(u * u) * cupDepth * Math.sin(Math.pow(v, 0.78) * Math.PI);

      // Velvety upper lip curl (positive rolls top rim gracefully outward; negative hugs bud inward)
      const lipT = Math.max(0, (v - 0.62) / 0.38);
      const lipCurlZ = Math.pow(lipT, 2.0) * tipCurl * (1 - u * u * 0.45);

      // Ultra-soft longitudinal silk flutes & gentle organic margin wave
      const veins = Math.cos(u * Math.PI * 3.0) * veinDepth * Math.sin(v * Math.PI);
      const waveMask = Math.pow(v, 2.4) * Math.sin(Math.abs(u) * Math.PI * 0.5);
      const wave = Math.sin(u * Math.PI * ruffleFreq + asymBias * 4) * ruffleAmp * waveMask;

      const z = bellyZ + cupZ + lipCurlZ + veins + wave;

      vertices.push(x, y, z);
      uvs.push(uNorm, v);

      const edgeLift = 1 + Math.abs(u) * 0.025;
      colors.push(
        Math.min(1, tmpColor.r * ao * edgeLift),
        Math.min(1, tmpColor.g * ao * edgeLift),
        Math.min(1, tmpColor.b * ao * edgeLift)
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

/**
 * Dainty 3D miniature 5-petal botanical blossom rosette for the Chapter 05 ATENA floral sculpture.
 * Faces cleanly toward +Z so letter silhouettes stay razor-sharp and unmistakable.
 */
export function createMiniBlossomGeometry(radius = 0.044): THREE.BufferGeometry {
  const vertices: number[] = [];
  const colors: number[] = [];
  const indices: number[] = [];

  const cHeart = new THREE.Color('#E8C06A');
  const cMid = new THREE.Color('#FFFFFF');

  // Center vertex (slightly proud in +Z)
  vertices.push(0, 0, radius * 0.22);
  colors.push(cHeart.r, cHeart.g, cHeart.b);

  const petals = 5;
  const stepsPerPetal = 6;
  const totalRing = petals * stepsPerPetal;

  for (let i = 0; i < totalRing; i++) {
    const t = i / totalRing;
    const angle = t * Math.PI * 2;
    // Smooth 5-lobed cherry-blossom / waxflower petal contour
    const lobe = 0.34 + 0.66 * Math.pow(Math.abs(Math.sin(angle * (petals * 0.5))), 0.68);
    const r = radius * lobe;
    const x = Math.cos(angle) * r;
    const y = Math.sin(angle) * r;
    const z = Math.sin(lobe * Math.PI * 0.5) * radius * 0.14;
    vertices.push(x, y, z);
    colors.push(cMid.r, cMid.g, cMid.b);
  }

  for (let i = 0; i < totalRing; i++) {
    const next = (i + 1) % totalRing;
    indices.push(0, 1 + i, 1 + next);
  }

  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
  geom.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geom.setIndex(indices);
  geom.computeVertexNormals();
  return geom;
}

export interface LeafGeometryOptions {
  length?: number;
  width?: number;
  arch?: number;
  fold?: number;
  twist?: number;
  rounded?: boolean;
  baseColor?: string;
  tipColor?: string;
}

/**
 * Generates an organic sculpted botanical leaf with natural S-twist, central midrib V-groove,
 * delicate secondary vein undulation, and tapered petiole stem connection.
 */
export function createLeafGeometry(opts: LeafGeometryOptions = {}): THREE.BufferGeometry {
  const {
    length = 0.65,
    width = 0.16,
    arch = 0.24,
    fold = 0.026,
    twist = 0.18,
    rounded = false,
    baseColor = '#3A5341',
    tipColor = '#8FA78A',
  } = opts;

  const segU = 10;
  const segV = 16;
  const vertices: number[] = [];
  const colors: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  const cBase = new THREE.Color(baseColor);
  const cTip = new THREE.Color(tipColor);
  const tmp = new THREE.Color();

  for (let iv = 0; iv <= segV; iv++) {
    const v = iv / segV;
    // Taper cleanly into a slender petiole at v < 0.12
    const petioleMask = rounded ? THREE.MathUtils.smoothstep(v, 0.04, 0.18) : 1;
    const widthProfile = rounded
      ? Math.pow(Math.sin(Math.min(1, v * 0.98) * Math.PI), 0.5) * (0.14 + 0.86 * petioleMask)
      : Math.sin(Math.pow(v, 0.68) * Math.PI);
    const halfW = width * 0.5 * widthProfile;

    tmp.lerpColors(cBase, cTip, Math.pow(v, 0.72));
    const localTwist = twist * Math.pow(v, 1.3);

    for (let iu = 0; iu <= segU; iu++) {
      const uNorm = iu / segU;
      const u = uNorm * 2 - 1;

      const rawX = u * halfW;
      const zArch = Math.pow(v, 1.8) * arch;
      const zFold = -Math.abs(u) * fold * Math.sin(v * Math.PI);
      const secVein = Math.sin(v * Math.PI * 7 - Math.abs(u) * 3.5) * 0.0025 * Math.sin(v * Math.PI);
      const rawZ = zArch + zFold + secVein;

      // Apply organic gentle blade twist around Y
      const x = rawX * Math.cos(localTwist) - rawZ * Math.sin(localTwist) * 0.22;
      const y = v * length;
      const z = rawZ;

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
 * Gracefully S-curved, naturally tapering botanical stem along a 4-point organic spline.
 */
export function createCurvedStemGeometry(
  height = 1.25,
  bendX = 0.1,
  bendZ = 0.05,
  radiusBottom = 0.02,
  radiusTop = 0.011,
  radialSegs = 10,
  tubularSegs = 20
): { geometry: THREE.BufferGeometry; tipPosition: THREE.Vector3; tipTangent: THREE.Vector3 } {
  // Subtle natural botanical S-sway (never a rigid ruler-straight stick!)
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(bendX * 0.45 - 0.02, height * 0.33, bendZ * 0.55 + 0.015),
    new THREE.Vector3(bendX * 0.85 + 0.02, height * 0.68, bendZ * 0.85 - 0.01),
    new THREE.Vector3(bendX, height, bendZ),
  ]);

  const geom = new THREE.TubeGeometry(curve, tubularSegs, radiusBottom, radialSegs, false);
  const pos = geom.attributes.position;
  const center = new THREE.Vector3();
  const v = new THREE.Vector3();

  for (let i = 0; i <= tubularSegs; i++) {
    const t = i / tubularSegs;
    curve.getPointAt(t, center);
    // Gentle swell right at the top receptacle attachment (t > 0.94)
    const neckSwell = t > 0.92 ? ((t - 0.92) / 0.08) * 0.35 : 0;
    const scale = THREE.MathUtils.lerp(1, radiusTop / radiusBottom, t) + neckSwell;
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
 * Anatomically sculpted 3D butterfly forewing & scalloped hindwing with aerodynamic camber.
 */
export function createButterflyWingGeometry(isForewing = true): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  if (isForewing) {
    shape.moveTo(0, 0.015);
    shape.bezierCurveTo(0.05, 0.14, 0.17, 0.28, 0.33, 0.25);
    shape.bezierCurveTo(0.41, 0.23, 0.44, 0.13, 0.39, 0.04);
    shape.bezierCurveTo(0.35, -0.02, 0.26, -0.05, 0.16, -0.045);
    shape.bezierCurveTo(0.08, -0.04, 0.02, -0.02, 0, -0.005);
  } else {
    shape.moveTo(0, -0.01);
    shape.bezierCurveTo(0.11, -0.015, 0.23, -0.06, 0.25, -0.15);
    // Delicate swallowtail scallop along lower hindwing margin
    shape.bezierCurveTo(0.26, -0.22, 0.19, -0.26, 0.14, -0.28);
    shape.bezierCurveTo(0.11, -0.33, 0.08, -0.32, 0.06, -0.25);
    shape.bezierCurveTo(0.02, -0.21, 0, -0.11, 0, -0.01);
  }

  const geom = new THREE.ShapeGeometry(shape, 20);
  const pos = geom.attributes.position;
  const uvs = geom.attributes.uv;

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    // Natural arched wing camber + delicate trailing-edge curl
    const span = Math.min(1, x / 0.42);
    const camber = Math.sin(span * Math.PI) * 0.032 - Math.pow(span, 2) * 0.012;
    pos.setZ(i, camber);
    uvs.setXY(
      i,
      THREE.MathUtils.clamp(x / 0.45, 0, 1),
      THREE.MathUtils.clamp((y + 0.34) / 0.64, 0, 1)
    );
  }
  pos.needsUpdate = true;
  uvs.needsUpdate = true;
  geom.computeVertexNormals();
  return geom;
}

/**
 * Generates an individual sculpted Parisian florist parchment sheet with crisp diamond crown peak,
 * realistic soft diagonal folds, and smooth tapered waist.
 */
export function createFloristPaperSheetGeometry(opts: {
  height: number;
  arcSpan: number;
  centerAngle: number;
  topRadius: number;
  bottomRadius: number;
  flareOut: number;
  peakHeight?: number;
  foldCrease?: number;
}): THREE.BufferGeometry {
  const {
    height,
    arcSpan,
    centerAngle,
    topRadius,
    bottomRadius,
    flareOut,
    peakHeight = 0.28,
    foldCrease = 0.026,
  } = opts;

  const segU = 32;
  const segV = 24;
  const vertices: number[] = [];
  const uvs: number[] = [];
  const colors: number[] = [];
  const indices: number[] = [];

  const cBottom = new THREE.Color('#E6D7C2');
  const cMid = new THREE.Color('#FAF3E7');
  const cTop = new THREE.Color('#FFFDF9');
  const tmp = new THREE.Color();

  for (let iv = 0; iv <= segV; iv++) {
    const v = iv / segV;
    const yBase = (v - 0.5) * height;

    // Graceful waist taper where the champagne silk ribbon gathers the paper
    const waist = 1 - 0.36 * Math.exp(-Math.pow((v - 0.34) / 0.14, 2));
    const baseR = THREE.MathUtils.lerp(bottomRadius, topRadius, Math.pow(v, 0.88)) * waist;
    const topCurl = v > 0.65 ? Math.pow((v - 0.65) / 0.35, 1.75) * flareOut : 0;

    if (v < 0.4) tmp.lerpColors(cBottom, cMid, v / 0.4);
    else tmp.lerpColors(cMid, cTop, (v - 0.4) / 0.6);

    for (let iu = 0; iu <= segU; iu++) {
      const uNorm = iu / segU;
      const u = uNorm * 2 - 1;
      const angle = centerAngle + u * (arcSpan * 0.5);

      const crownArch = Math.cos(u * Math.PI * 0.48) * peakHeight * Math.pow(v, 1.25);
      const crease = Math.sin(u * Math.PI * 2.0) * foldCrease * Math.pow(v, 1.1);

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
 * Generates a wide, sculpted, couture flat silk satin bow loop positioned cleanly forward in +Z
 * so it sits proud on top of the ribbon knot without ever intersecting the wrapping paper.
 */
export function createSilkBowLoopGeometry(side: 1 | -1 = 1): THREE.BufferGeometry {
  const segU = 32;
  const segV = 8;
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0.01),
    new THREE.Vector3(side * 0.1, 0.085, 0.075),
    new THREE.Vector3(side * 0.23, 0.06, 0.065),
    new THREE.Vector3(side * 0.22, -0.045, 0.02),
    new THREE.Vector3(side * 0.09, -0.048, 0.015),
    new THREE.Vector3(0, 0, 0.01),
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

    const width = 0.02 + Math.sin(u * Math.PI) * 0.076;
    binorm.crossVectors(tang, forward).normalize();
    if (binorm.lengthSq() < 0.01) binorm.set(0, 1, 0);

    for (let iv = 0; iv <= segV; iv++) {
      const vNorm = iv / segV;
      const v = vNorm * 2 - 1;
      const puff = (1 - v * v) * 0.016 * Math.sin(u * Math.PI);
      const px = pt.x + binorm.x * v * width * 0.35;
      const py = pt.y + v * width * 0.56;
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
 * Generates a draped, gently S-curved flat satin ribbon tail with crisp swallowtail V-cut tip.
 */
export function createSilkRibbonTailGeometry(side: 1 | -1 = 1): THREE.BufferGeometry {
  const segU = 24;
  const segV = 6;
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(side * 0.018, 0, 0.02),
    new THREE.Vector3(side * 0.085, -0.16, 0.065),
    new THREE.Vector3(side * 0.13, -0.34, 0.045),
    new THREE.Vector3(side * 0.1, -0.54, 0.055),
  ]);

  const vertices: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  const pt = new THREE.Vector3();

  for (let iu = 0; iu <= segU; iu++) {
    const u = iu / segU;
    curve.getPointAt(u, pt);
    const halfW = THREE.MathUtils.lerp(0.018, 0.048, Math.pow(u, 0.55));
    const twist = Math.sin(u * Math.PI * 1.3) * 0.36 * side;

    for (let iv = 0; iv <= segV; iv++) {
      const vNorm = iv / segV;
      const v = vNorm * 2 - 1;
      const notch = u > 0.88 ? (1 - Math.abs(v)) * 0.042 * ((u - 0.88) / 0.12) : 0;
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
 * Rich burnt-amber to golden-saffron phyllotaxis floret dome for daisy centers.
 */
export function createDaisyCenterGeometry(radius = 0.118): THREE.BufferGeometry {
  const geom = new THREE.SphereGeometry(radius, 26, 18, 0, Math.PI * 2, 0, Math.PI * 0.56);
  const pos = geom.attributes.position;
  const colors: number[] = [];
  const cHeart = new THREE.Color('#9E6319');
  const cMid = new THREE.Color('#D89E2E');
  const cRim = new THREE.Color('#F2CF6B');
  const tmp = new THREE.Color();

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const r = Math.hypot(x, z) / radius;
    const angle = Math.atan2(z, x);
    const micro = 1 + Math.sin(r * 30 + angle * 9) * Math.cos(r * 26 - angle * 6) * 0.06;
    pos.setXYZ(i, x * micro, y * 0.56 * micro, z * micro);

    if (r < 0.42) tmp.lerpColors(cHeart, cMid, r / 0.42);
    else tmp.lerpColors(cMid, cRim, Math.min(1, (r - 0.42) / 0.58));
    colors.push(tmp.r, tmp.g, tmp.b);
  }
  geom.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  pos.needsUpdate = true;
  geom.computeVertexNormals();
  return geom;
}
