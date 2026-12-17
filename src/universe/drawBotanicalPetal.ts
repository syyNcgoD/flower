/**
 * Shared 2D Canvas helper to paint an organic heart-notched rose / cherry-blossom petal
 * with delicate radial coloration and subtle perspective flutter instead of flat ellipses.
 */
export function drawBotanicalPetal(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  rotation: number,
  flutterPhase: number,
  tipColor: string,
  baseColor: string,
  alpha = 0.85
): void {
  const s = Math.max(3, size);
  const foldY = 0.56 + 0.44 * Math.cos(flutterPhase);

  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);
  ctx.scale(1, Math.max(0.32, foldY));
  ctx.globalAlpha *= alpha;

  const grad = ctx.createRadialGradient(0, s * 0.48, s * 0.1, 0, -s * 0.2, s * 1.45);
  grad.addColorStop(0, baseColor);
  grad.addColorStop(0.62, tipColor);
  grad.addColorStop(1, 'rgba(255, 250, 246, 0.96)');

  // Silky obovate petal silhouette with subtle heart cleft at the crown
  ctx.beginPath();
  ctx.moveTo(0, s * 0.95);
  ctx.bezierCurveTo(-s * 1.05, s * 0.45, -s * 1.15, -s * 0.65, -s * 0.34, -s * 0.96);
  ctx.quadraticCurveTo(0, -s * 0.72, s * 0.34, -s * 0.96);
  ctx.bezierCurveTo(s * 1.15, -s * 0.65, s * 1.05, s * 0.45, 0, s * 0.95);
  ctx.closePath();

  ctx.fillStyle = grad;
  ctx.fill();

  // Delicate center vein highlight
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.28)';
  ctx.lineWidth = Math.max(0.7, s * 0.08);
  ctx.beginPath();
  ctx.moveTo(0, s * 0.82);
  ctx.quadraticCurveTo(s * 0.05, s * 0.1, 0, -s * 0.55);
  ctx.stroke();

  ctx.restore();
}
