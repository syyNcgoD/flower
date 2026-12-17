import React, { useEffect, useRef, useState } from 'react';
import { UNIVERSE_ASSETS } from '../config/assets';
import { CINEMATIC_INTRO_LINES, UNIVERSE_IDENTITY } from '../config/universe';
import { drawBotanicalPetal } from './drawBotanicalPetal';

interface CinematicIntroProps {
  onComplete: () => void;
  reducedMotion: boolean;
}

/**
 * Full-screen cinematic introduction for ATENA'S UNIVERSE 2.0:
 * Begins in velvet darkness with drifting golden & blush starlight particles,
 * sequentially reveals the 3 personal Persian lines + luminous ATENA display,
 * swings open ornate floral garden gates with golden light, and transitions smoothly into the garden.
 */
export const CinematicIntro: React.FC<CinematicIntroProps> = ({
  onComplete,
  reducedMotion,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [step, setStep] = useState<0 | 1 | 2 | 3 | 4>(0);
  const [exiting, setExiting] = useState(false);

  const finishIntro = () => {
    if (exiting) return;
    setExiting(true);
    window.setTimeout(onComplete, reducedMotion ? 120 : 850);
  };

  useEffect(() => {
    if (reducedMotion) {
      setStep(3);
      return;
    }
    const timers: number[] = [];
    timers.push(window.setTimeout(() => setStep(1), 2200));
    timers.push(window.setTimeout(() => setStep(2), 4600));
    timers.push(window.setTimeout(() => setStep(3), 7000));
    timers.push(window.setTimeout(() => setStep(4), 9200));
    return () => timers.forEach((t) => window.clearTimeout(t));
  }, [reducedMotion]);

  // Ambient starry & petal canvas backdrop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let raf = 0;
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize, { passive: true });

    const particles = Array.from({ length: 85 }, (_, i) => ({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      vx: (Math.random() - 0.5) * 0.25,
      vy: -0.15 - Math.random() * 0.35,
      r: 1.1 + Math.random() * 2.2,
      phase: Math.random() * Math.PI * 2,
      isPetal: i % 5 === 0,
      color: i % 3 === 0 ? '#E8B7C5' : i % 3 === 1 ? '#EED5A4' : '#C8BCE8',
    }));

    const render = (time: number) => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      ctx.clearRect(0, 0, w, h);

      // Radial golden glow intensifying behind garden gates as step progresses
      const gateGlowAlpha = step >= 3 ? 0.22 : step >= 2 ? 0.12 : 0.05;
      const rg = ctx.createRadialGradient(w * 0.5, h * 0.52, 10, w * 0.5, h * 0.52, Math.min(w, h) * 0.5);
      rg.addColorStop(0, `rgba(232, 198, 148, ${gateGlowAlpha})`);
      rg.addColorStop(0.55, `rgba(200, 165, 206, ${gateGlowAlpha * 0.45})`);
      rg.addColorStop(1, 'rgba(16, 20, 30, 0)');
      ctx.fillStyle = rg;
      ctx.fillRect(0, 0, w, h);

      const t = time * 0.001;
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        if (!reducedMotion) {
          p.x += p.vx + Math.sin(t + p.phase) * 0.18;
          p.y += p.vy;
          if (p.y < -12) {
            p.y = h + 12;
            p.x = Math.random() * w;
          }
        }
        const alpha = 0.35 + 0.45 * Math.sin(t * 1.8 + p.phase);
        ctx.save();
        ctx.globalAlpha = Math.max(0.1, alpha);
        ctx.fillStyle = p.color;
        if (p.isPetal) {
          drawBotanicalPetal(
            ctx,
            p.x,
            p.y,
            p.r * 2.5,
            t * 0.4 + p.phase,
            t * 1.4 + p.phase,
            '#F9DCE4',
            p.color,
            0.85
          );
        } else {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
      raf = window.requestAnimationFrame(render);
    };

    raf = window.requestAnimationFrame(render);
    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
  }, [step, reducedMotion]);

  const gatesOpened = step >= 4 || exiting;

  return (
    <div
      className={`cinematic-intro ${exiting ? 'is-exiting' : ''}`}
      role="dialog"
      aria-modal="true"
      aria-label={UNIVERSE_IDENTITY.titleFa}
      dir="rtl"
    >
      {/* Custom Fantasy Gate Artwork Sequence: Closed Twilight Gate -> Open Golden Sanctuary Gate */}
      <div className={`intro-gate-artwork ${gatesOpened ? 'is-open' : ''}`} aria-hidden="true">
        <picture>
          <source media="(max-width: 768px)" srcSet={UNIVERSE_ASSETS.gateClosed.mobile} type="image/webp" />
          <img
            src={UNIVERSE_ASSETS.gateClosed.desktop}
            alt=""
            className="intro-gate-img is-closed-layer"
            loading="eager"
            decoding="async"
          />
        </picture>
        <picture>
          <source media="(max-width: 768px)" srcSet={UNIVERSE_ASSETS.gateOpen.mobile} type="image/webp" />
          <img
            src={UNIVERSE_ASSETS.gateOpen.desktop}
            alt=""
            className="intro-gate-img is-open-layer"
            loading="eager"
            decoding="async"
          />
        </picture>
        <div className="intro-gate-vignette" />
      </div>

      <canvas ref={canvasRef} className="intro-star-canvas" aria-hidden="true" />
      <div className={`intro-gates-stage ${step >= 2 ? 'is-revealed' : ''} ${gatesOpened ? 'is-open' : ''}`} aria-hidden="true">
        <svg className="intro-arch-svg" viewBox="0 0 360 320" fill="none">
          {/* Outer botanical arch */}
          <path
            d="M40 310 L40 155 C40 65, 320 65, 320 155 L320 310"
            stroke="url(#goldArch)"
            strokeWidth="2.4"
          />
          <path
            d="M52 310 L52 158 C52 80, 308 80, 308 158 L308 310"
            stroke="#D9C49A"
            strokeOpacity="0.45"
            strokeWidth="1"
          />
          {/* Corner climbing roses */}
          <g fill="#E8B7C5" fillOpacity="0.8">
            <circle cx="54" cy="145" r="7" />
            <circle cx="72" cy="116" r="6" />
            <circle cx="96" cy="96" r="5" />
            <circle cx="306" cy="145" r="7" />
            <circle cx="288" cy="116" r="6" />
            <circle cx="264" cy="96" r="5" />
          </g>
          <g stroke="#A8B9A0" strokeWidth="1.4" strokeOpacity="0.7">
            <path d="M44 210 Q32 160 64 115" />
            <path d="M316 210 Q328 160 296 115" />
          </g>
          <defs>
            <linearGradient id="goldArch" x1="40" y1="65" x2="320" y2="310">
              <stop offset="0%" stopColor="#F0DEC0" />
              <stop offset="50%" stopColor="#D9C49A" />
              <stop offset="100%" stopColor="#A99065" />
            </linearGradient>
          </defs>
        </svg>

        {/* Twin Opening Botanical Doors */}
        <div className="intro-gate-pair">
          <div className="intro-gate-leaf is-left">
            <svg viewBox="0 0 120 220" fill="none">
              <rect x="6" y="10" width="110" height="206" stroke="#D9C49A" strokeWidth="1.6" strokeOpacity="0.7" />
              <path d="M22 40 Q60 110 22 190" stroke="#D9C49A" strokeWidth="1.1" strokeOpacity="0.5" />
              <path d="M98 40 Q60 110 98 190" stroke="#D9C49A" strokeWidth="1.1" strokeOpacity="0.5" />
              <circle cx="60" cy="110" r="14" stroke="#E8B7C5" strokeWidth="1.2" strokeOpacity="0.7" />
            </svg>
          </div>
          <div className="intro-gate-leaf is-right">
            <svg viewBox="0 0 120 220" fill="none">
              <rect x="4" y="10" width="110" height="206" stroke="#D9C49A" strokeWidth="1.6" strokeOpacity="0.7" />
              <path d="M22 40 Q60 110 22 190" stroke="#D9C49A" strokeWidth="1.1" strokeOpacity="0.5" />
              <path d="M98 40 Q60 110 98 190" stroke="#D9C49A" strokeWidth="1.1" strokeOpacity="0.5" />
              <circle cx="60" cy="110" r="14" stroke="#E8B7C5" strokeWidth="1.2" strokeOpacity="0.7" />
            </svg>
          </div>
        </div>
      </div>

      {/* Sequential Persian Poetic Narrative */}
      <div className="intro-copy-stack">
        <p className={`intro-line ${step >= 0 ? 'is-visible' : ''} ${step > 0 ? 'is-dimmed' : ''}`}>
          {CINEMATIC_INTRO_LINES[0]}
        </p>
        <p className={`intro-line ${step >= 1 ? 'is-visible' : ''} ${step > 1 ? 'is-dimmed' : ''}`}>
          {CINEMATIC_INTRO_LINES[1]}
        </p>
        <p className={`intro-line intro-line-hero ${step >= 2 ? 'is-visible' : ''}`}>
          {CINEMATIC_INTRO_LINES[2]}
        </p>

        <div className={`intro-atena-emblem ${step >= 3 ? 'is-visible' : ''}`} dir="ltr">
          <span className="intro-atena-word">{UNIVERSE_IDENTITY.recipientEn}</span>
          <span className="intro-atena-sub" dir="rtl">
            {UNIVERSE_IDENTITY.titleFa}
          </span>
        </div>

        <div className={`intro-actions ${step >= 3 ? 'is-visible' : ''}`}>
          <button
            type="button"
            className="universe-gold-btn"
            onClick={finishIntro}
          >
            <span>ورود به باغ آتنا</span>
          </button>
        </div>
      </div>

      <button
        type="button"
        className="intro-skip-btn"
        onClick={finishIntro}
      >
        رد کردن مقدمه
      </button>
    </div>
  );
};
