import { EXPERIENCE_CONFIG, PALETTE } from '../config/experience';

/**
 * Generates an original high-resolution botanical fine-art postcard locally on an offscreen HTML5 Canvas
 * and triggers a clean PNG download with zero network or external API dependencies.
 */
export async function downloadBotanicalPostcard(): Promise<void> {
  if (document.fonts && document.fonts.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // Proceed cleanly with available fonts
    }
  }

  const width = 1200;
  const height = 1600;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // 1. Warm archival ivory cotton paper backdrop
  const bg = ctx.createLinearGradient(0, 0, width, height);
  bg.addColorStop(0, '#FFFDF9');
  bg.addColorStop(0.52, PALETTE.ivory);
  bg.addColorStop(1, '#F3E8D8');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  // Soft warm sunlight radial wash behind botanical illustration
  const glow = ctx.createRadialGradient(width * 0.5, height * 0.41, 40, width * 0.5, height * 0.41, 460);
  glow.addColorStop(0, 'rgba(232, 183, 197, 0.22)');
  glow.addColorStop(0.55, 'rgba(217, 196, 154, 0.14)');
  glow.addColorStop(1, 'rgba(255, 249, 241, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, width, height);

  // Subtle organic paper grain
  for (let i = 0; i < 4200; i++) {
    const x = (i * 7919) % width;
    const y = (i * 104729) % height;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(120, 102, 82, 0.025)' : 'rgba(255, 255, 255, 0.08)';
    ctx.fillRect(x, y, 2, 2);
  }

  // 2. Editorial double champagne-gold hairline frame
  ctx.strokeStyle = PALETTE.champagneGold;
  ctx.lineWidth = 2.4;
  ctx.strokeRect(56, 56, width - 112, height - 112);
  ctx.lineWidth = 1;
  ctx.strokeStyle = 'rgba(217, 196, 154, 0.65)';
  ctx.strokeRect(72, 72, width - 144, height - 144);

  // Subtle top editorial caption
  ctx.fillStyle = 'rgba(52, 72, 60, 0.56)';
  ctx.font = '300 22px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('ATENA’S SECRET GARDEN', width / 2, 134);

  // 3. Original painterly botanical bouquet composition
  const cx = width * 0.5;
  const cy = height * 0.44;

  // Helper: Draw arching eucalyptus branch
  const drawEucalyptus = (
    startX: number,
    startY: number,
    ctrlX: number,
    ctrlY: number,
    endX: number,
    endY: number
  ) => {
    ctx.save();
    ctx.strokeStyle = '#7E967D';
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
      const s = 1 - t * 0.35;

      [-1, 1].forEach((side) => {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(ang + side * 0.78);
        ctx.fillStyle = side === 1 ? 'rgba(168, 185, 160, 0.84)' : 'rgba(138, 160, 134, 0.78)';
        ctx.beginPath();
        ctx.ellipse(22 * s, 0, 22 * s, 14 * s, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });
    }
    ctx.restore();
  };

  // Helper: Draw lavender sprig
  const drawLavender = (x: number, y: number, angle: number, length: number) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.strokeStyle = '#7A8E7A';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(10, -length * 0.5, 0, -length);
    ctx.stroke();

    for (let i = 0; i < 11; i++) {
      const ly = -length * 0.48 - i * 16;
      const sz = 1 - i * 0.045;
      [-1, 1].forEach((side) => {
        ctx.fillStyle = i % 2 === 0 ? 'rgba(200, 188, 232, 0.92)' : 'rgba(158, 142, 204, 0.85)';
        ctx.beginPath();
        ctx.ellipse(side * 9 * sz, ly, 7 * sz, 11 * sz, side * 0.35, 0, Math.PI * 2);
        ctx.fill();
      });
    }
    ctx.restore();
  };

  // Helper: Draw layered ruffled peony
  const drawPeony = (x: number, y: number, radius: number, baseHex: string, lightHex: string) => {
    ctx.save();
    ctx.translate(x, y);
    const rings = [
      { count: 10, r: radius, color: baseHex, alpha: 0.78 },
      { count: 8, r: radius * 0.76, color: lightHex, alpha: 0.84 },
      { count: 7, r: radius * 0.52, color: baseHex, alpha: 0.9 },
      { count: 5, r: radius * 0.3, color: '#FFF7F9', alpha: 0.92 },
    ];
    rings.forEach((ring, ri) => {
      for (let i = 0; i < ring.count; i++) {
        const a = (i / ring.count) * Math.PI * 2 + ri * 0.45;
        ctx.save();
        ctx.rotate(a);
        ctx.globalAlpha = ring.alpha;
        ctx.fillStyle = ring.color;
        ctx.beginPath();
        ctx.ellipse(ring.r * 0.48, 0, ring.r * 0.58, ring.r * 0.42, 0.15, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
        ctx.lineWidth = 1.2;
        ctx.stroke();
        ctx.restore();
      }
    });
    // Golden pollen heart
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#DFC07A';
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.14, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };

  // Helper: Draw cupped ivory/blush tulip
  const drawTulip = (x: number, y: number, angle: number, size: number, tint: string) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    // Stem
    ctx.strokeStyle = '#627B63';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(8, 120, 0, 230);
    ctx.stroke();

    // Left & right cupped outer petals
    [-1, 1].forEach((side) => {
      ctx.save();
      ctx.rotate(side * 0.24);
      ctx.fillStyle = tint;
      ctx.beginPath();
      ctx.ellipse(side * size * 0.2, -size * 0.48, size * 0.34, size * 0.56, side * 0.12, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });
    // Center creamy petal
    ctx.fillStyle = '#FFFDF9';
    ctx.beginPath();
    ctx.ellipse(0, -size * 0.54, size * 0.32, size * 0.62, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(217, 196, 154, 0.45)';
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.restore();
  };

  // Helper: Draw dainty daisy
  const drawDaisy = (x: number, y: number, r: number) => {
    ctx.save();
    ctx.translate(x, y);
    for (let i = 0; i < 14; i++) {
      ctx.save();
      ctx.rotate((i / 14) * Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 253, 248, 0.95)';
      ctx.beginPath();
      ctx.ellipse(r * 0.68, 0, r * 0.52, r * 0.16, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.fillStyle = '#DFB85C';
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.28, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };

  // Compose botanical arrangement
  drawEucalyptus(cx - 10, cy + 250, cx - 220, cy + 40, cx - 290, cy - 170);
  drawEucalyptus(cx + 10, cy + 250, cx + 220, cy + 30, cx + 295, cy - 165);
  drawEucalyptus(cx, cy + 240, cx - 40, cy - 80, cx - 15, cy - 300);

  drawLavender(cx - 25, cy + 160, -0.42, 390);
  drawLavender(cx + 28, cy + 160, 0.44, 385);
  drawLavender(cx + 5, cy + 140, 0.08, 415);

  drawTulip(cx - 125, cy - 85, -0.32, 86, '#F5D6DF');
  drawTulip(cx + 125, cy - 80, 0.34, 88, '#F6E6D7');
  drawTulip(cx - 6, cy - 148, -0.04, 92, '#FAF0F3');

  drawPeony(cx - 95, cy + 18, 92, '#E8B7C5', '#F7DCE4');
  drawPeony(cx + 98, cy + 22, 88, '#E3AAB9', '#F4CFD9');
  drawPeony(cx + 4, cy - 30, 108, '#EABAC8', '#FAE7ED');

  drawDaisy(cx - 178, cy + 48, 42);
  drawDaisy(cx + 180, cy + 42, 40);
  drawDaisy(cx - 28, cy + 105, 36);
  drawDaisy(cx + 55, cy + 96, 34);

  // Sculpted ivory paper wrap triangle & champagne satin bow at bottom of bouquet
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(cx - 140, cy + 120);
  ctx.lineTo(cx + 140, cy + 120);
  ctx.lineTo(cx + 22, cy + 345);
  ctx.lineTo(cx - 22, cy + 345);
  ctx.closePath();
  const wrapGrad = ctx.createLinearGradient(cx - 140, cy + 120, cx + 140, cy + 345);
  wrapGrad.addColorStop(0, '#FFFBF4');
  wrapGrad.addColorStop(0.55, '#F5EBDC');
  wrapGrad.addColorStop(1, '#E9DBC6');
  ctx.fillStyle = wrapGrad;
  ctx.fill();
  ctx.strokeStyle = 'rgba(217, 196, 154, 0.7)';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Champagne satin ribbon tie & bow
  ctx.fillStyle = PALETTE.champagneGold;
  ctx.fillRect(cx - 56, cy + 236, 112, 18);
  ctx.beginPath();
  ctx.ellipse(cx - 34, cy + 245, 34, 15, -0.25, 0, Math.PI * 2);
  ctx.ellipse(cx + 34, cy + 245, 34, 15, 0.25, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#C3A876';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(cx - 8, cy + 252);
  ctx.quadraticCurveTo(cx - 32, cy + 300, cx - 22, cy + 335);
  ctx.moveTo(cx + 8, cy + 252);
  ctx.quadraticCurveTo(cx + 34, cy + 298, cx + 26, cy + 332);
  ctx.stroke();
  ctx.restore();

  // Delicate butterfly hovering upper-right
  ctx.save();
  ctx.translate(cx + 215, cy - 205);
  ctx.rotate(-0.28);
  ctx.fillStyle = 'rgba(232, 183, 197, 0.85)';
  ctx.beginPath();
  ctx.ellipse(-18, -8, 22, 14, -0.4, 0, Math.PI * 2);
  ctx.ellipse(18, -8, 22, 14, 0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(217, 196, 154, 0.85)';
  ctx.beginPath();
  ctx.ellipse(-12, 12, 14, 10, 0.3, 0, Math.PI * 2);
  ctx.ellipse(12, 12, 14, 10, -0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#4A3F3A';
  ctx.fillRect(-2, -16, 4, 34);
  ctx.restore();

  // Subtle floating golden pollen sparkles
  for (let i = 0; i < 42; i++) {
    const sx = cx + Math.sin(i * 2.4) * 340;
    const sy = cy - 40 + Math.cos(i * 1.9) * 300;
    const sr = 2 + (i % 4) * 1.3;
    ctx.fillStyle = i % 3 === 0 ? 'rgba(217, 196, 154, 0.72)' : 'rgba(232, 183, 197, 0.55)';
    ctx.beginPath();
    ctx.arc(sx, sy, sr, 0, Math.PI * 2);
    ctx.fill();
  }

  // 4. Elegant hairline divider
  ctx.strokeStyle = PALETTE.champagneGold;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(width * 0.34, 1142);
  ctx.lineTo(width * 0.66, 1142);
  ctx.stroke();

  // 5. Persian recipient name & postcard blessing
  ctx.direction = 'rtl';
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.botanicalGreen;
  ctx.font = '300 84px "Vazirmatn", "Tahoma", sans-serif';
  ctx.fillText(EXPERIENCE_CONFIG.recipient.nameFa, width / 2, 1245);

  ctx.fillStyle = '#4B6052';
  ctx.font = '400 38px "Vazirmatn", "Tahoma", sans-serif';
  ctx.fillText(EXPERIENCE_CONFIG.chapter7.postcardLine, width / 2, 1345);

  // Subtle English closing signature
  ctx.direction = 'ltr';
  ctx.fillStyle = 'rgba(52, 72, 60, 0.52)';
  ctx.font = 'italic 24px Georgia, serif';
  ctx.fillText(EXPERIENCE_CONFIG.chapter7.signature, width / 2, 1465);

  // Trigger clean local download
  const dataUrl = canvas.toDataURL('image/png');
  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = 'atena-secret-garden-postcard.png';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
