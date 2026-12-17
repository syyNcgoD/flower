import React, { useEffect, useMemo, useRef, useState } from 'react';
import { KeyRound, Sparkles, Star, X } from 'lucide-react';
import { UNIVERSE_ASSETS } from '../config/assets';
import { SKY_STARS, SkyStarItem } from '../config/universe';
import { useUniverse } from '../state/useUniverseStore';
import { RealmBackdrop } from '../universe/RealmBackdrop';

interface AtenaSkyRealmProps {
  onSparkleSound?: () => void;
  reducedMotion?: boolean;
}

// Normalized coordinates (0..100%) forming ATENA across the night sky
const ATENA_CONSTELLATION_SEGMENTS: [number, number, number, number][] = [
  // A
  [14, 52, 18, 30],
  [18, 30, 22, 52],
  [15.6, 43, 20.4, 43],
  // T
  [28, 30, 36, 30],
  [32, 30, 32, 52],
  // E
  [43, 30, 43, 52],
  [43, 30, 50, 30],
  [43, 41, 49, 41],
  [43, 52, 50, 52],
  // N
  [57, 52, 57, 30],
  [57, 30, 65, 52],
  [65, 52, 65, 30],
  // A
  [73, 52, 77, 30],
  [77, 30, 81, 52],
  [74.6, 43, 79.4, 43],
];

export const AtenaSkyRealm: React.FC<AtenaSkyRealmProps> = ({
  onSparkleSound,
  reducedMotion = false,
}) => {
  const { state, saveConstellation, collectKey, addWish } = useUniverse();
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const [selectedStar, setSelectedStar] = useState<SkyStarItem | null>(null);
  const [builderMode, setBuilderMode] = useState(false);
  const [draftStarIds, setDraftStarIds] = useState<string[]>([]);
  const [constellationName, setConstellationName] = useState('');
  const [showAtenaConstellation, setShowAtenaConstellation] = useState(false);
  const [atenaAnimProgress, setAtenaAnimProgress] = useState(0);
  const [shootingWishOpen, setShootingWishOpen] = useState(false);
  const [shootingWishText, setShootingWishText] = useState('');

  const keyFound = state.collectedKeys.includes('key-atena-sky');

  // Animate ATENA constellation beam draw
  useEffect(() => {
    if (!showAtenaConstellation) {
      setAtenaAnimProgress(0);
      return;
    }
    if (reducedMotion) {
      setAtenaAnimProgress(1);
      return;
    }
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / 2800);
      setAtenaAnimProgress(p);
      if (p < 1) raf = window.requestAnimationFrame(tick);
    };
    raf = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(raf);
  }, [showAtenaConstellation, reducedMotion]);

  // Ambient twinkling background stars, drifting night clouds, and periodic shooting stars
  useEffect(() => {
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

    const bgStars = Array.from({ length: 130 }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: 0.6 + Math.random() * 1.5,
      phase: Math.random() * Math.PI * 2,
    }));

    let meteor = { active: false, x: 0, y: 0, vx: 0, vy: 0, life: 0 };
    let nextMeteorAt = performance.now() + 2600;

    const render = (now: number) => {
      const rect = canvas.getBoundingClientRect();
      const w = rect.width;
      const h = rect.height;
      ctx.clearRect(0, 0, w, h);

      const t = now * 0.001;

      // Subtle drifting moonlit clouds
      for (let c = 0; c < 3; c++) {
        const cx = (((c * 0.38 + t * 0.008) % 1.3) - 0.15) * w;
        const cy = (0.18 + c * 0.22) * h;
        const cg = ctx.createRadialGradient(cx, cy, 10, cx, cy, 180);
        cg.addColorStop(0, 'rgba(130, 145, 195, 0.08)');
        cg.addColorStop(1, 'rgba(20, 26, 42, 0)');
        ctx.fillStyle = cg;
        ctx.beginPath();
        ctx.ellipse(cx, cy, 220, 65, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      // Background twinkle starfield
      for (let i = 0; i < bgStars.length; i++) {
        const s = bgStars[i];
        const alpha = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(t * 2 + s.phase));
        ctx.fillStyle = `rgba(255, 246, 224, ${alpha})`;
        ctx.beginPath();
        ctx.arc(s.x * w, s.y * h, s.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Periodic gentle shooting star
      if (!reducedMotion && !meteor.active && now > nextMeteorAt) {
        meteor = {
          active: true,
          x: w * (0.55 + Math.random() * 0.35),
          y: h * (0.08 + Math.random() * 0.22),
          vx: -6.5,
          vy: 3.1,
          life: 1.0,
        };
      }

      if (meteor.active) {
        meteor.x += meteor.vx;
        meteor.y += meteor.vy;
        meteor.life -= 0.018;
        if (meteor.life <= 0) {
          meteor.active = false;
          nextMeteorAt = now + 4500 + Math.random() * 5000;
        } else {
          const grad = ctx.createLinearGradient(
            meteor.x,
            meteor.y,
            meteor.x - meteor.vx * 14,
            meteor.y - meteor.vy * 14
          );
          grad.addColorStop(0, `rgba(255, 244, 210, ${meteor.life})`);
          grad.addColorStop(1, 'rgba(255, 244, 210, 0)');
          ctx.strokeStyle = grad;
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.moveTo(meteor.x, meteor.y);
          ctx.lineTo(meteor.x - meteor.vx * 14, meteor.y - meteor.vy * 14);
          ctx.stroke();
        }
      }

      raf = window.requestAnimationFrame(render);
    };

    raf = window.requestAnimationFrame(render);
    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
  }, [reducedMotion]);

  const starById = useMemo(() => {
    const map = new Map<string, SkyStarItem>();
    SKY_STARS.forEach((s) => map.set(s.id, s));
    return map;
  }, []);

  const handleStarClick = (star: SkyStarItem) => {
    onSparkleSound?.();
    if (builderMode) {
      setDraftStarIds((prev) =>
        prev.includes(star.id) ? prev.filter((x) => x !== star.id) : [...prev, star.id]
      );
    } else {
      setSelectedStar(star);
    }
  };

  return (
    <div className="realm-shell realm-atena-sky" dir="rtl">
      <RealmBackdrop asset={UNIVERSE_ASSETS.celestialSky} variant="sky" eager />
      <canvas ref={canvasRef} className="sky-bg-canvas" aria-hidden="true" />

      {/* Header & Controls */}
      <div className="realm-header-band sky-header">
        <div>
          <h1 className="realm-title">آسمان ستاره‌های آتنا</h1>
          <p className="realm-subtitle">
            روی هر ستاره بزن تا پیامش را بخوانی، صورت فلکی خودت را بساز یا شهاب‌سنگ آرزو را ببین
          </p>
        </div>

        <div className="sky-toolbar">
          <button
            type="button"
            className={`universe-gold-btn ${showAtenaConstellation ? 'is-active' : ''}`}
            onClick={() => {
              onSparkleSound?.();
              setShowAtenaConstellation((v) => !v);
            }}
          >
            <Sparkles size={15} />
            <span>صورت فلکی ATENA</span>
          </button>

          <button
            type="button"
            className={`universe-soft-btn ${builderMode ? 'is-active' : ''}`}
            onClick={() => {
              setBuilderMode((b) => !b);
              setDraftStarIds([]);
            }}
          >
            <Star size={15} />
            <span>{builderMode ? 'پایان ساخت صورت فلکی' : 'ساخت صورت فلکی'}</span>
          </button>

          <button
            type="button"
            className="universe-soft-btn"
            onClick={() => {
              onSparkleSound?.();
              setShootingWishOpen(true);
            }}
          >
            <span>آرزو با شهاب‌سنگ</span>
          </button>

          {!keyFound && (
            <button
              type="button"
              className="hidden-key-btn"
              onClick={() => {
                onSparkleSound?.();
                collectKey('key-atena-sky');
              }}
              aria-label="برداشتن کلید ستاره‌ای"
            >
              <KeyRound size={15} />
              <span>ستاره طلایی</span>
            </button>
          )}
        </div>
      </div>

      {/* Interactive Sky Stage */}
      <div className="sky-stage">
        <svg viewBox="0 0 100 80" preserveAspectRatio="none" className="sky-constellation-svg">
          {/* Saved user constellations */}
          {state.constellations.map((c) =>
            c.starIds.map((sid, idx) => {
              if (idx === 0) return null;
              const a = starById.get(c.starIds[idx - 1]);
              const b = starById.get(sid);
              if (!a || !b) return null;
              return (
                <line
                  key={`${c.id}-${idx}`}
                  x1={a.x}
                  y1={a.y}
                  x2={b.x}
                  y2={b.y}
                  stroke="#C8BCE8"
                  strokeOpacity="0.55"
                  strokeWidth="0.24"
                />
              );
            })
          )}

          {/* Live draft lines */}
          {draftStarIds.map((sid, idx) => {
            if (idx === 0) return null;
            const a = starById.get(draftStarIds[idx - 1]);
            const b = starById.get(sid);
            if (!a || !b) return null;
            return (
              <line
                key={`draft-${idx}`}
                x1={a.x}
                y1={a.y}
                x2={b.x}
                y2={b.y}
                stroke="#F2D79A"
                strokeWidth="0.32"
              />
            );
          })}

          {/* Animated ATENA starlight constellation */}
          {showAtenaConstellation &&
            ATENA_CONSTELLATION_SEGMENTS.map(([x1, y1, x2, y2], idx) => {
              const segStart = idx / ATENA_CONSTELLATION_SEGMENTS.length;
              const segP = Math.max(0, Math.min(1, (atenaAnimProgress - segStart) * 5.5));
              if (segP <= 0) return null;
              const cx = x1 + (x2 - x1) * segP;
              const cy = y1 + (y2 - y1) * segP;
              return (
                <g key={idx}>
                  <line
                    x1={x1}
                    y1={y1}
                    x2={cx}
                    y2={cy}
                    stroke="#F4DDA6"
                    strokeWidth="0.45"
                    strokeLinecap="round"
                  />
                  <circle cx={x1} cy={y1} r="0.65" fill="#FFF7DF" />
                  {segP > 0.95 && <circle cx={x2} cy={y2} r="0.65" fill="#FFF7DF" />}
                </g>
              );
            })}
        </svg>

        {/* 24 Clickable Message Stars */}
        {SKY_STARS.map((star) => {
          const inDraft = draftStarIds.includes(star.id);
          return (
            <button
              key={star.id}
              type="button"
              className={`sky-star-pin ${inDraft ? 'is-draft' : ''} ${selectedStar?.id === star.id ? 'is-active' : ''}`}
              style={{
                left: `${star.x}%`,
                top: `${star.y}%`,
                '--star-scale': star.size,
              } as React.CSSProperties}
              onClick={() => handleStarClick(star)}
              aria-label={`ستاره: ${star.messageFa}`}
            >
              <span className="sky-star-core" />
            </button>
          );
        })}

        {/* Constellation Builder Save Bar */}
        {builderMode && (
          <div className="sky-builder-bar">
            <span>{draftStarIds.length} ستاره انتخاب شده</span>
            <input
              type="text"
              className="universe-input"
              maxLength={40}
              value={constellationName}
              onChange={(e) => setConstellationName(e.target.value)}
              placeholder="نام صورت فلکی..."
            />
            <button
              type="button"
              className="universe-gold-btn"
              disabled={draftStarIds.length < 2}
              onClick={() => {
                saveConstellation(constellationName, draftStarIds);
                setDraftStarIds([]);
                setConstellationName('');
                setBuilderMode(false);
              }}
            >
              ذخیره صورت فلکی
            </button>
          </div>
        )}

        {/* Selected Star Message Reveal */}
        {selectedStar && (
          <aside className="sky-message-card" role="status">
            <button
              type="button"
              className="universe-icon-btn"
              onClick={() => setSelectedStar(null)}
              aria-label="بستن پیام ستاره"
            >
              <X size={15} />
            </button>
            <p>«{selectedStar.messageFa}»</p>
          </aside>
        )}
      </div>

      {/* Shooting Star Instant Wish Modal */}
      {shootingWishOpen && (
        <div
          className="universe-modal-backdrop"
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShootingWishOpen(false);
          }}
        >
          <div className="universe-card-modal" dir="rtl">
            <button
              type="button"
              className="universe-icon-btn modal-close-corner"
              onClick={() => setShootingWishOpen(false)}
              aria-label="بستن"
            >
              <X size={18} />
            </button>
            <h2 className="modal-editorial-title">آرزو با شهاب‌سنگ</h2>
            <p className="modal-editorial-sub">
              آرزوت رو بنویس؛ کاملاً محرمانه فقط روی دستگاه خودت ذخیره می‌شه.
            </p>
            <input
              type="text"
              className="universe-input"
              maxLength={200}
              value={shootingWishText}
              onChange={(e) => setShootingWishText(e.target.value)}
              placeholder="آرزوی امشب من..."
            />
            <div style={{ marginTop: '1rem', display: 'flex', justifyContent: 'center' }}>
              <button
                type="button"
                className="universe-gold-btn"
                onClick={() => {
                  if (shootingWishText.trim()) {
                    addWish(shootingWishText);
                    onSparkleSound?.();
                  }
                  setShootingWishText('');
                  setShootingWishOpen(false);
                }}
              >
                فرستادن به آسمان
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
export default AtenaSkyRealm;
