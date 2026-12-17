import React, { useEffect, useRef } from 'react';
import { Compass, KeyRound, Lock, Sparkles } from 'lucide-react';
import { UNIVERSE_ASSETS } from '../config/assets';
import { GOLDEN_KEYS, SECRET_ROOM_CONFIG } from '../config/universe';
import { useUniverse } from '../state/useUniverseStore';
import { RealmBackdrop } from '../universe/RealmBackdrop';

interface SecretRoomRealmProps {
  reducedMotion?: boolean;
}

/**
 * The Secret Room (اتاق مخفی):
 * - Before collecting 5 keys: ornate velvet sanctuary door listing clues to remaining keys.
 * - After collecting all 5 keys: unforgettable 2,000-particle luminous rose & starlight chamber
 *   displaying ATENA surrounded by stars, blooming velvet roses, personal letter, collectible flower,
 *   and the exact closing Persian message.
 */
export const SecretRoomRealm: React.FC<SecretRoomRealmProps> = ({
  reducedMotion = false,
}) => {
  const { state, setActiveRealm, awardCollectible, unlockAchievement } = useUniverse();
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const unlocked = state.collectedKeys.length >= GOLDEN_KEYS.length;

  useEffect(() => {
    if (!unlocked) return;
    awardCollectible('flower', SECRET_ROOM_CONFIG.collectibleFlowerFa);
    unlockAchievement('فاتح اتاق مخفی آتنا');
  }, [unlocked, awardCollectible, unlockAchievement]);

  // 2,000+ soft glowing particles + twinkling starlight chamber when unlocked
  useEffect(() => {
    if (!unlocked) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let raf = 0;
    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, rect.width) * dpr;
      canvas.height = Math.max(1, rect.height) * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize, { passive: true });

    const count = window.innerWidth < 768 ? 1100 : 2100;
    const particles = Array.from({ length: count }, (_, i) => ({
      angle: (i / count) * Math.PI * 2 * 14,
      radius: 0.08 + Math.sqrt(Math.random()) * 0.65,
      speed: 0.06 + Math.random() * 0.16,
      size: 0.7 + Math.random() * 1.9,
      phase: Math.random() * Math.PI * 2,
      color:
        i % 4 === 0
          ? '242, 214, 152'
          : i % 4 === 1
            ? '234, 174, 194'
            : i % 4 === 2
              ? '206, 192, 238'
              : '255, 246, 234',
    }));

    const render = (now: number) => {
      const rect = canvas.getBoundingClientRect();
      const w = rect.width;
      const h = rect.height;
      ctx.clearRect(0, 0, w, h);

      const t = reducedMotion ? 0 : now * 0.001;
      const cx = w * 0.5;
      const cy = h * 0.44;
      const scale = Math.max(w, h) * 0.85;

      for (let i = 0; i < count; i++) {
        const p = particles[i];
        const a = p.angle + t * p.speed;
        const px = cx + Math.cos(a) * p.radius * scale * 0.7;
        const py = cy + Math.sin(a * 0.85) * p.radius * scale * 0.52;
        const alpha = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(t * 2.2 + p.phase));

        ctx.fillStyle = `rgba(${p.color}, ${alpha})`;
        ctx.beginPath();
        ctx.arc(px, py, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
      raf = window.requestAnimationFrame(render);
    };

    raf = window.requestAnimationFrame(render);
    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
  }, [unlocked, reducedMotion]);

  if (!unlocked) {
    return (
      <div className="realm-shell realm-secret-locked" dir="rtl">
        <RealmBackdrop asset={UNIVERSE_ASSETS.gateOpen} variant="dark" />
        <div className="secret-door-card">
          <div className="secret-lock-badge">
            <Lock size={28} />
          </div>
          <h1 className="realm-title">{SECRET_ROOM_CONFIG.titleFa}</h1>
          <p className="realm-subtitle">
            برای باز شدن درِ این پناهگاه پنهان، ۵ کلید طلایی در بخش‌های مختلف باغ پنهان شده‌اند:
          </p>

          <div className="keys-checklist">
            {GOLDEN_KEYS.map((k) => {
              const found = state.collectedKeys.includes(k.id);
              return (
                <div key={k.id} className={`key-clue-row ${found ? 'is-found' : ''}`}>
                  <div className="key-clue-info">
                    <strong>
                      <KeyRound size={14} /> {k.titleFa}
                    </strong>
                    <p>{found ? 'پیدا شد ✓' : k.clueFa}</p>
                  </div>
                  {!found && (
                    <button
                      type="button"
                      className="universe-soft-btn"
                      onClick={() => setActiveRealm(k.realmId)}
                    >
                      <Compass size={14} />
                      <span>رفتن به مکان</span>
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="realm-shell realm-secret-unlocked" dir="rtl">
      <RealmBackdrop asset={UNIVERSE_ASSETS.celestialSky} variant="sky" />
      <canvas ref={canvasRef} className="secret-particles-canvas" aria-hidden="true" />

      <div className="secret-sanctuary-content">
        {/* Starry ATENA Emblem */}
        <div className="secret-atena-halo" dir="ltr">
          <span className="secret-stars-ring">✦  ✧  ✦</span>
          <h1 className="secret-atena-word">ATENA</h1>
          <span className="secret-stars-ring">✦  ✧  ✦</span>
        </div>

        {/* Animated Blooming Crimson-Blush Roses Illustration */}
        <svg viewBox="0 0 260 110" className="secret-roses-svg" aria-hidden="true">
          {[65, 130, 195].map((rx, idx) => (
            <g key={rx} transform={`translate(${rx}, ${idx === 1 ? 48 : 58}) scale(${idx === 1 ? 1.15 : 0.9})`}>
              <path d="M0 16 L0 52" stroke="#6E9474" strokeWidth="2.4" />
              {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
                <ellipse
                  key={deg}
                  cx="0"
                  cy="-10"
                  rx="10"
                  ry="14"
                  fill={idx === 1 ? '#D97B98' : '#E8A5B8'}
                  fillOpacity="0.88"
                  stroke="rgba(255,245,235,0.45)"
                  strokeWidth="0.9"
                  transform={`rotate(${deg})`}
                />
              ))}
              <circle cx="0" cy="0" r="5" fill="#F0D492" />
            </g>
          ))}
        </svg>

        {/* Personal Letter */}
        <article className="secret-letter-card">
          {SECRET_ROOM_CONFIG.letterParagraphs.map((p, idx) => (
            <p key={idx}>{p}</p>
          ))}
          <blockquote className="secret-final-quote">
            «{SECRET_ROOM_CONFIG.finalMessageFa}»
          </blockquote>
          <div className="secret-collectible-pill">
            <Sparkles size={14} />
            <span>گل اختصاصی «{SECRET_ROOM_CONFIG.collectibleFlowerFa}» در کلکسیونت ثبت شد</span>
          </div>
        </article>
      </div>
    </div>
  );
};
export default SecretRoomRealm;
