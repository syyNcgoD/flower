import { EXPERIENCE_CONFIG, PALETTE, PostcardStyleId } from '../config/experience';

// Shared botanical painterly primitives for all 3 museum-grade local postcard styles
function drawEucalyptus(
  ctx: CanvasRenderingContext2D,
  startX: number,
  startY: number,
  ctrlX: number,
  ctrlY: number,
  endX: number,
  endY: number,
  leafFillA: string,
  leafFillB: string,
  stemStroke: string
) {
  ctx.save();
  ctx.strokeStyle = stemStroke;
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(startX, startY);
  ctx.quadraticCurveTo(ctrlX, ctrlY, endX, endY);
  ctx.stroke();

  for (let i = 1; i <= 7; i++) {
    const t = i / 8;
    const inv = 1 - t;
    const x = inv * inv * startX + 2 * inv * t * ctrlX + t * t * endX;
    const y = inv * inv * startY + 2 * inv * t * ctrlY + t * t * endY;
    const tangentX = 2 * inv * (ctrlX - startX) + 2 * t * (endX - ctrlX);
    const tangentY = 2 * inv * (ctrlY - startY) + 2 * t * (endY - ctrlY);
    const ang = Math.atan2(tangentY, tangentX);
    const s = 1 - t * 0.34;

    [-1, 1].forEach((side) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(ang + side * 0.78);
      ctx.fillStyle = side === 1 ? leafFillA : leafFillB;
      ctx.beginPath();
      ctx.ellipse(22 * s, 0, 22 * s, 14 * s, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });
  }
  ctx.restore();
}

function drawLavender(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  angle: number,
  length: number,
  floretA: string,
  floretB: string,
  stemStroke: string
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.strokeStyle = stemStroke;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(10, -length * 0.5, 0, -length);
  ctx.stroke();

  for (let i = 0; i < 12; i++) {
    const ly = -length * 0.46 - i * 16;
    const sz = 1 - i * 0.042;
    [-1, 1].forEach((side) => {
      ctx.fillStyle = i % 2 === 0 ? floretA : floretB;
      ctx.beginPath();
      ctx.ellipse(side * 9 * sz, ly, 7 * sz, 11 * sz, side * 0.35, 0, Math.PI * 2);
      ctx.fill();
    });
  }
  ctx.restore();
}

function drawRosePeony(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  deepHex: string,
  midHex: string,
  lightHex: string
) {
  ctx.save();
  ctx.translate(x, y);
  const rings = [
    { count: 10, r: radius, color: midHex, alpha: 0.84 },
    { count: 9, r: radius * 0.78, color: lightHex, alpha: 0.88 },
    { count: 7, r: radius * 0.56, color: deepHex, alpha: 0.88 },
    { count: 6, r: radius * 0.36, color: midHex, alpha: 0.94 },
    { count: 5, r: radius * 0.2, color: '#FFF6F8', alpha: 0.95 },
  ];
  rings.forEach((ring, ri) => {
    for (let i = 0; i < ring.count; i++) {
      const a = (i / ring.count) * Math.PI * 2 + ri * 0.48;
      ctx.save();
      ctx.rotate(a);
      ctx.globalAlpha = ring.alpha;
      ctx.fillStyle = ring.color;
      ctx.beginPath();
      ctx.ellipse(ring.r * 0.44, 0, ring.r * 0.56, ring.r * 0.44, 0.14, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.38)';
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.restore();
    }
  });
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#E0B962';
  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.11, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawTulip(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  angle: number,
  size: number,
  outerTint: string,
  innerTint: string,
  stemStroke: string
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.strokeStyle = stemStroke;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(8, 120, 0, 230);
  ctx.stroke();

  [-1, 1].forEach((side) => {
    ctx.save();
    ctx.rotate(side * 0.22);
    ctx.fillStyle = outerTint;
    ctx.beginPath();
    ctx.ellipse(side * size * 0.2, -size * 0.48, size * 0.34, size * 0.56, side * 0.12, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  });
  ctx.fillStyle = innerTint;
  ctx.beginPath();
  ctx.ellipse(0, -size * 0.54, size * 0.32, size * 0.62, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(217, 196, 154, 0.45)';
  ctx.lineWidth = 1.4;
  ctx.stroke();
  ctx.restore();
}

function drawDaisy(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, petalColor = 'rgba(255, 253, 248, 0.96)') {
  ctx.save();
  ctx.translate(x, y);
  for (let i = 0; i < 16; i++) {
    ctx.save();
    ctx.rotate((i / 16) * Math.PI * 2);
    ctx.fillStyle = petalColor;
    ctx.beginPath();
    ctx.ellipse(r * 0.68, 0, r * 0.5, r * 0.15, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  const cg = ctx.createRadialGradient(0, 0, 2, 0, 0, r * 0.3);
  cg.addColorStop(0, '#B97B28');
  cg.addColorStop(1, '#ECC667');
  ctx.fillStyle = cg;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.29, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawPaperGrain(ctx: CanvasRenderingContext2D, width: number, height: number, dark: boolean) {
  for (let i = 0; i < 4200; i++) {
    const x = (i * 7919) % width;
    const y = (i * 104729) % height;
    ctx.fillStyle = dark
      ? i % 2 === 0
        ? 'rgba(255, 245, 224, 0.03)'
        : 'rgba(10, 14, 22, 0.05)'
      : i % 2 === 0
        ? 'rgba(120, 102, 82, 0.025)'
        : 'rgba(255, 255, 255, 0.08)';
    ctx.fillRect(x, y, 2, 2);
  }
}

/**
 * Renders any of the 3 original high-resolution (1200×1600) botanical postcards locally onto a Canvas.
 */
export async function renderPostcardToCanvas(
  canvas: HTMLCanvasElement,
  style: PostcardStyleId
): Promise<void> {
  if (document.fonts && document.fonts.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // Proceed cleanly
    }
  }

  const width = 1200;
  const height = 1600;
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const isNight = style === 'night';
  const cx = width * 0.5;

  // 1. Background canvas wash per style
  if (style === 'editorial') {
    const bg = ctx.createLinearGradient(0, 0, 0, height);
    bg.addColorStop(0, '#FFFDF9');
    bg.addColorStop(0.6, '#FAF4EA');
    bg.addColorStop(1, '#F2E8D8');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, width, height);
  } else if (style === 'bouquet') {
    const bg = ctx.createLinearGradient(0, 0, width, height);
    bg.addColorStop(0, '#FFFDF9');
    bg.addColorStop(0.5, PALETTE.ivory);
    bg.addColorStop(1, '#F2E5D4');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, width, height);

    const glow = ctx.createRadialGradient(cx, height * 0.41, 40, cx, height * 0.41, 470);
    glow.addColorStop(0, 'rgba(232, 183, 197, 0.24)');
    glow.addColorStop(0.55, 'rgba(217, 196, 154, 0.14)');
    glow.addColorStop(1, 'rgba(255, 249, 241, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, width, height);
  } else {
    // Dreamy Night Garden
    const bg = ctx.createLinearGradient(0, 0, 0, height);
    bg.addColorStop(0, '#121B27');
    bg.addColorStop(0.52, '#1E2C3B');
    bg.addColorStop(1, '#1A2628');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, width, height);

    const moonHalo = ctx.createRadialGradient(cx - 260, 310, 20, cx - 260, 310, 340);
    moonHalo.addColorStop(0, 'rgba(255, 242, 208, 0.26)');
    moonHalo.addColorStop(0.5, 'rgba(217, 196, 154, 0.08)');
    moonHalo.addColorStop(1, 'rgba(18, 27, 39, 0)');
    ctx.fillStyle = moonHalo;
    ctx.fillRect(0, 0, width, height);
  }

  drawPaperGrain(ctx, width, height, isNight);

  // 2. Editorial double champagne-gold border
  ctx.strokeStyle = isNight ? 'rgba(234, 211, 162, 0.65)' : PALETTE.champagneGold;
  ctx.lineWidth = 2.4;
  ctx.strokeRect(56, 56, width - 112, height - 112);
  ctx.lineWidth = 1;
  ctx.strokeStyle = isNight ? 'rgba(234, 211, 162, 0.35)' : 'rgba(217, 196, 154, 0.65)';
  ctx.strokeRect(72, 72, width - 144, height - 144);

  // Header monogram
  ctx.fillStyle = isNight ? 'rgba(246, 234, 210, 0.62)' : 'rgba(52, 72, 60, 0.56)';
  ctx.font = '300 22px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('ATENA’S SECRET GARDEN', cx, 134);

  // 3. Unique Artwork per Postcard Style
  if (style === 'editorial') {
    // Archival Pressed Botanical Plate (minimalist oval botanical study)
    ctx.save();
    ctx.strokeStyle = 'rgba(217, 196, 154, 0.55)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(cx, 620, 340, 410, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Soft botanical pressed stems crossing organically
    drawEucalyptus(ctx, cx - 150, 960, cx - 180, 650, cx + 160, 310, 'rgba(168,185,160,0.75)', 'rgba(130,152,126,0.7)', '#6E8570');
    drawLavender(ctx, cx + 135, 950, -0.32, 540, 'rgba(200,188,232,0.88)', 'rgba(148,132,198,0.82)', '#748976');
    drawTulip(ctx, cx - 118, 520, -0.18, 86, '#F4CFD9', '#FFFDF8', '#5E775F');
    drawRosePeony(ctx, cx + 28, 565, 118, '#CC7692', '#EBBAca', '#FCE8EE');
    drawDaisy(ctx, cx - 150, 720, 44);
    drawDaisy(ctx, cx + 162, 695, 38);

    // Subtle botanical plate edition caption
    ctx.fillStyle = 'rgba(52, 72, 60, 0.45)';
    ctx.font = 'italic 20px Georgia, serif';
    ctx.fillText('Plate I — Rosa, Paeonia & Lavandula', cx, 1084);
    ctx.restore();
  } else if (style === 'bouquet') {
    // Luxury Floral Bouquet with tailored parchment paper & silk ribbon
    const cy = height * 0.44;
    drawEucalyptus(ctx, cx - 10, cy + 250, cx - 220, cy + 40, cx - 295, cy - 175, 'rgba(168,185,160,0.86)', 'rgba(138,160,134,0.8)', '#768F76');
    drawEucalyptus(ctx, cx + 10, cy + 250, cx + 220, cy + 30, cx + 298, cy - 170, 'rgba(168,185,160,0.86)', 'rgba(138,160,134,0.8)', '#768F76');
    drawEucalyptus(ctx, cx, cy + 240, cx - 40, cy - 80, cx - 15, cy - 305, 'rgba(168,185,160,0.86)', 'rgba(138,160,134,0.8)', '#768F76');

    drawLavender(ctx, cx - 25, cy + 160, -0.42, 395, 'rgba(200,188,232,0.92)', 'rgba(154,136,204,0.86)', '#768A76');
    drawLavender(ctx, cx + 28, cy + 160, 0.44, 390, 'rgba(200,188,232,0.92)', 'rgba(154,136,204,0.86)', '#768A76');
    drawLavender(ctx, cx + 5, cy + 140, 0.08, 420, 'rgba(200,188,232,0.92)', 'rgba(154,136,204,0.86)', '#768A76');

    drawTulip(ctx, cx - 128, cy - 88, -0.32, 88, '#F4CFD9', '#FFFDF9', '#5E775F');
    drawTulip(ctx, cx + 128, cy - 82, 0.34, 88, '#F6E4D5', '#FFFDF9', '#5E775F');
    drawTulip(ctx, cx - 4, cy - 152, -0.04, 92, '#FAF0F3', '#FFFDF9', '#5E775F');

    drawRosePeony(ctx, cx - 96, cy + 18, 94, '#CC7692', '#E9B6C6', '#F9E0E8');
    drawRosePeony(ctx, cx + 98, cy + 22, 90, '#C9738F', '#E5AEC0', '#F6D5DF');
    drawRosePeony(ctx, cx + 4, cy - 32, 112, '#CF7C98', '#EEBECA', '#FCEAF0');

    drawDaisy(ctx, cx - 178, cy + 48, 42);
    drawDaisy(ctx, cx + 180, cy + 42, 40);
    drawDaisy(ctx, cx - 28, cy + 106, 36);
    drawDaisy(ctx, cx + 56, cy + 96, 34);

    // Tailored ivory parchment paper wrap & sculpted silk ribbon bow
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(cx - 146, cy + 118);
    ctx.lineTo(cx + 146, cy + 118);
    ctx.lineTo(cx + 24, cy + 350);
    ctx.lineTo(cx - 24, cy + 350);
    ctx.closePath();
    const wrapGrad = ctx.createLinearGradient(cx - 146, cy + 118, cx + 146, cy + 350);
    wrapGrad.addColorStop(0, '#FFFDF9');
    wrapGrad.addColorStop(0.55, '#F6ECDD');
    wrapGrad.addColorStop(1, '#E8DAC4');
    ctx.fillStyle = wrapGrad;
    ctx.fill();
    ctx.strokeStyle = 'rgba(217, 196, 154, 0.72)';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = PALETTE.champagneGold;
    ctx.fillRect(cx - 58, cy + 236, 116, 20);
    ctx.beginPath();
    ctx.ellipse(cx - 38, cy + 246, 38, 17, -0.25, 0, Math.PI * 2);
    ctx.ellipse(cx + 38, cy + 246, 38, 17, 0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#C3A876';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(cx - 8, cy + 252);
    ctx.quadraticCurveTo(cx - 34, cy + 304, cx - 22, cy + 340);
    ctx.moveTo(cx + 8, cy + 252);
    ctx.quadraticCurveTo(cx + 36, cy + 302, cx + 26, cy + 336);
    ctx.stroke();
    ctx.restore();

    // Delicate butterfly hovering upper-right
    ctx.save();
    ctx.translate(cx + 215, cy - 205);
    ctx.rotate(-0.28);
    ctx.fillStyle = 'rgba(232, 183, 197, 0.88)';
    ctx.beginPath();
    ctx.ellipse(-18, -8, 22, 14, -0.4, 0, Math.PI * 2);
    ctx.ellipse(18, -8, 22, 14, 0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(217, 196, 154, 0.88)';
    ctx.beginPath();
    ctx.ellipse(-12, 12, 14, 10, 0.3, 0, Math.PI * 2);
    ctx.ellipse(12, 12, 14, 10, -0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#4A3F3A';
    ctx.fillRect(-2, -16, 4, 34);
    ctx.restore();
  } else {
    // Dreamy Night Garden: crescent moon, twinkling stars, ATENA constellation, fireflies & moonlit flowers
    // Starfield
    for (let i = 0; i < 110; i++) {
      const sx = 95 + ((i * 2399) % (width - 190));
      const sy = 165 + ((i * 1531) % 740);
      const sr = 1 + (i % 3) * 1.1;
      ctx.fillStyle = `rgba(255, 245, 220, ${0.28 + (i % 5) * 0.14})`;
      ctx.beginPath();
      ctx.arc(sx, sy, sr, 0, Math.PI * 2);
      ctx.fill();
    }

    // Glowing crescent moon upper-left
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx - 260, 310, 62, 0, Math.PI * 2);
    ctx.fillStyle = '#FFF4D4';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx - 234, 294, 54, 0, Math.PI * 2);
    ctx.fillStyle = '#182433';
    ctx.fill();
    ctx.restore();

    // Subtle starry constellation spelling ATENA across upper night sky
    ctx.save();
    ctx.fillStyle = 'rgba(246, 228, 182, 0.88)';
    ctx.font = '300 44px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('A  ·  T  ·  E  ·  N  ·  A', cx + 45, 455);
    ctx.restore();

    // Moonlit luminous night-garden blooms rising from bottom of frame
    drawEucalyptus(ctx, cx - 220, 1060, cx - 270, 820, cx - 320, 640, 'rgba(130,156,144,0.72)', 'rgba(98,124,114,0.68)', '#506A5E');
    drawEucalyptus(ctx, cx + 220, 1060, cx + 270, 820, cx + 320, 640, 'rgba(130,156,144,0.72)', 'rgba(98,124,114,0.68)', '#506A5E');
    drawLavender(ctx, cx - 140, 1060, -0.14, 340, 'rgba(200,188,232,0.82)', 'rgba(148,132,198,0.76)', '#556B62');
    drawLavender(ctx, cx + 150, 1060, 0.16, 355, 'rgba(200,188,232,0.82)', 'rgba(148,132,198,0.76)', '#556B62');
    drawTulip(ctx, cx - 230, 770, -0.18, 72, '#EBC5D4', '#FFF9F0', '#506A5E');
    drawTulip(ctx, cx + 235, 760, 0.18, 74, '#EBC5D4', '#FFF9F0', '#506A5E');
    drawRosePeony(ctx, cx - 80, 825, 86, '#C47791', '#E3B0C1', '#F7DCE5');
    drawRosePeony(ctx, cx + 88, 835, 82, '#BC6F89', '#DFA9BC', '#F5D5E0');
    drawDaisy(ctx, cx, 920, 44, 'rgba(255, 249, 238, 0.92)');

    // Glowing golden fireflies hovering above the flowers
    for (let i = 0; i < 28; i++) {
      const fx = cx + Math.sin(i * 2.1) * 380;
      const fy = 660 + Math.cos(i * 1.7) * 210;
      const fg = ctx.createRadialGradient(fx, fy, 1, fx, fy, 20);
      fg.addColorStop(0, 'rgba(255, 236, 168, 0.95)');
      fg.addColorStop(0.4, 'rgba(240, 205, 122, 0.35)');
      fg.addColorStop(1, 'rgba(240, 205, 122, 0)');
      ctx.fillStyle = fg;
      ctx.beginPath();
      ctx.arc(fx, fy, 20, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // 4. Shared Champagne Hairline Divider & Crisp Persian Calligraphy
  ctx.strokeStyle = isNight ? 'rgba(234, 211, 162, 0.65)' : PALETTE.champagneGold;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(width * 0.34, 1142);
  ctx.lineTo(width * 0.66, 1142);
  ctx.stroke();

  ctx.direction = 'rtl';
  ctx.textAlign = 'center';
  ctx.fillStyle = isNight ? '#FAF3E6' : PALETTE.botanicalGreen;
  ctx.font = '300 84px "Vazirmatn", "Tahoma", sans-serif';
  ctx.fillText(EXPERIENCE_CONFIG.recipient.nameFa, cx, 1246);

  ctx.fillStyle = isNight ? 'rgba(248, 239, 224, 0.88)' : '#4B6052';
  ctx.font = '400 38px "Vazirmatn", "Tahoma", sans-serif';
  ctx.fillText(EXPERIENCE_CONFIG.chapter7.postcardLine, cx, 1346);

  ctx.direction = 'ltr';
  ctx.fillStyle = isNight ? 'rgba(234, 211, 162, 0.62)' : 'rgba(52, 72, 60, 0.52)';
  ctx.font = 'italic 24px Georgia, serif';
  ctx.fillText(EXPERIENCE_CONFIG.chapter7.signature, cx, 1465);
}

export async function downloadBotanicalPostcard(style: PostcardStyleId = 'bouquet'): Promise<void> {
  const canvas = document.createElement('canvas');
  await renderPostcardToCanvas(canvas, style);
  const dataUrl = canvas.toDataURL('image/png');
  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = `atena-secret-garden-${style}.png`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
