import React, { useEffect, useRef } from 'react';
import { useUniverse } from '../state/useUniverseStore';
import { drawBotanicalPetal } from './drawBotanicalPetal';

interface SeasonalOverlayProps {
  reducedMotion: boolean;
}

/**
 * Ambient seasonal atmosphere canvas across all realms:
 * - Spring: cherry blossom petals drifting smoothly
 * - Summer: warm golden dust motes
 * - Autumn: swirling amber leaves & gentle silver rain streaks
 * - Winter: soft silent snowfall & frost glow
 */
export const SeasonalOverlay: React.FC<SeasonalOverlayProps> = ({ reducedMotion }) => {
  const { state } = useUniverse();
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (reducedMotion) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let raf = 0;
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize, { passive: true });

    const count = window.innerWidth < 768 ? 22 : 38;
    const items = Array.from({ length: count }, (_, i) => ({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      vy: 0.45 + Math.random() * 0.85,
      vx: (Math.random() - 0.5) * 0.45,
      size: 2.5 + Math.random() * 4.2,
      phase: i * 0.9 + Math.random() * 3,
      rot: Math.random() * Math.PI * 2,
    }));

    const render = (now: number) => {
      if (document.hidden) {
        raf = window.requestAnimationFrame(render);
        return;
      }
      const w = window.innerWidth;
      const h = window.innerHeight;
      ctx.clearRect(0, 0, w, h);

      const t = now * 0.001;
      const s = state.season;

      for (let i = 0; i < items.length; i++) {
        const p = items[i];
        if (s === 'autumn' && i % 3 === 0) {
          // Gentle autumn rain streak
          p.y += p.vy * 6.2;
          p.x -= 0.7;
          ctx.strokeStyle = 'rgba(210, 224, 238, 0.25)';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p.x - 2, p.y + 12);
          ctx.stroke();
        } else if (s === 'winter') {
          p.y += p.vy * 0.85;
          p.x += Math.sin(t + p.phase) * 0.45;
          ctx.fillStyle = 'rgba(255, 255, 255, 0.65)';
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * 0.55, 0, Math.PI * 2);
          ctx.fill();
        } else if (s === 'summer') {
          p.y -= p.vy * 0.3;
          p.x += Math.sin(t * 0.8 + p.phase) * 0.35;
          ctx.fillStyle = 'rgba(246, 214, 146, 0.42)';
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * 0.5, 0, Math.PI * 2);
          ctx.fill();
        } else {
          // Spring cherry blossoms or Autumn golden leaves using crisp Bezier petals
          p.y += p.vy * 0.75;
          p.x += Math.sin(t * 0.9 + p.phase) * 0.55 + p.vx;
          p.rot += 0.015;

          const tipCol =
            s === 'autumn'
              ? i % 2 === 0
                ? 'rgba(222, 154, 88, 0.85)'
                : 'rgba(198, 114, 78, 0.8)'
              : i % 2 === 0
                ? 'rgba(246, 204, 218, 0.88)'
                : 'rgba(255, 246, 244, 0.85)';
          const baseCol =
            s === 'autumn' ? 'rgba(164, 86, 48, 0.75)' : 'rgba(220, 150, 174, 0.78)';
          drawBotanicalPetal(
            ctx,
            p.x,
            p.y,
            p.size * 1.18,
            p.rot,
            t * 1.6 + p.phase,
            tipCol,
            baseCol,
            0.72
          );
        }

        if (p.y > h + 20) {
          p.y = -18;
          p.x = Math.random() * w;
        } else if (p.y < -20) {
          p.y = h + 18;
          p.x = Math.random() * w;
        }
        if (p.x > w + 20) p.x = -15;
        if (p.x < -20) p.x = w + 15;
      }

      raf = window.requestAnimationFrame(render);
    };

    raf = window.requestAnimationFrame(render);
    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
  }, [state.season, reducedMotion]);

  if (reducedMotion) return null;

  return (
    <canvas
      ref={canvasRef}
      className="seasonal-overlay-canvas"
      aria-hidden="true"
    />
  );
};
