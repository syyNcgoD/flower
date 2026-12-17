import React, { useEffect, useRef, useState } from 'react';
import { Lock, Send, Sparkles, Trash2 } from 'lucide-react';
import { UNIVERSE_ASSETS } from '../config/assets';
import { useUniverse } from '../state/useUniverseStore';
import { RealmBackdrop } from '../universe/RealmBackdrop';

interface WishingFountainRealmProps {
  onSparkleSound?: () => void;
  reducedMotion?: boolean;
}

interface FlyingButterflyWish {
  id: number;
  label: string;
}

export const WishingFountainRealm: React.FC<WishingFountainRealmProps> = ({
  onSparkleSound,
  reducedMotion = false,
}) => {
  const { state, addWish, deleteWish } = useUniverse();
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const [wishText, setWishText] = useState('');
  const [flyingWishes, setFlyingWishes] = useState<FlyingButterflyWish[]>([]);
  const [showArchive, setShowArchive] = useState(true);

  // Shimmering animated water ripple fountain & glowing mist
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

    const render = (now: number) => {
      const rect = canvas.getBoundingClientRect();
      const w = rect.width;
      const h = rect.height;
      ctx.clearRect(0, 0, w, h);
      const t = reducedMotion ? 0 : now * 0.001;

      const cx = w * 0.5;
      const cy = h * 0.62;

      // Fountain stone basin glow
      const glow = ctx.createRadialGradient(cx, cy, 12, cx, cy, 150);
      glow.addColorStop(0, 'rgba(200, 188, 232, 0.38)');
      glow.addColorStop(0.55, 'rgba(152, 180, 212, 0.16)');
      glow.addColorStop(1, 'rgba(20, 28, 42, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.ellipse(cx, cy, 165, 58, 0, 0, Math.PI * 2);
      ctx.fill();

      // Concentric water ripples
      for (let i = 0; i < 4; i++) {
        const phase = ((t * 0.42 + i * 0.25) % 1);
        const rx = 28 + phase * 120;
        const ry = 10 + phase * 38;
        ctx.strokeStyle = `rgba(232, 224, 248, ${(1 - phase) * 0.45})`;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Central fountain water arc & luminous droplets
      for (let d = 0; d < 14; d++) {
        const p = ((t * 0.8 + d / 14) % 1);
        const side = d % 2 === 0 ? 1 : -1;
        const x = cx + side * p * 46;
        const y = cy - 12 - Math.sin(p * Math.PI) * 78;
        ctx.fillStyle = `rgba(246, 238, 255, ${(1 - p) * 0.78})`;
        ctx.beginPath();
        ctx.arc(x, y, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }

      raf = window.requestAnimationFrame(render);
    };

    raf = window.requestAnimationFrame(render);
    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
  }, [reducedMotion]);

  const handleSubmitWish = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = wishText.trim();
    if (!clean) return;
    addWish(clean);
    onSparkleSound?.();
    const fid = Date.now();
    setFlyingWishes((prev) => [...prev, { id: fid, label: clean.slice(0, 28) }]);
    setWishText('');
    window.setTimeout(() => {
      setFlyingWishes((prev) => prev.filter((f) => f.id !== fid));
    }, 3400);
  };

  return (
    <div className="realm-shell realm-wishing-fountain" dir="rtl">
      <RealmBackdrop asset={UNIVERSE_ASSETS.mainGardenFountain} variant="dark" />
      <div className="realm-header-band">
        <div>
          <h1 className="realm-title">چشمه آرزوها</h1>
          <p className="realm-subtitle">
            آرزوی دلت را بنویس تا تبدیل به پروانه‌ای نورانی شود و در آسمان باغ پرواز کند
          </p>
        </div>
      </div>

      <div className="fountain-stage">
        <canvas ref={canvasRef} className="fountain-water-canvas" aria-hidden="true" />

        {/* Flying Luminous Butterflies spawned from submitted wishes */}
        {flyingWishes.map((fw) => (
          <div key={fw.id} className="flying-wish-butterfly" aria-hidden="true">
            <span className="wish-butterfly-wings">🦋</span>
            <span className="wish-butterfly-trail">{fw.label}</span>
          </div>
        ))}

        {/* Wish Form */}
        <form className="fountain-wish-form" onSubmit={handleSubmitWish}>
          <textarea
            className="universe-textarea"
            rows={3}
            maxLength={220}
            value={wishText}
            onChange={(e) => setWishText(e.target.value)}
            placeholder="اینجا یک آرزوی خصوصی بنویس..."
            aria-label="متن آرزوی خصوصی"
          />
          <div className="fountain-form-footer">
            <span className="privacy-local-note">
              <Lock size={12} />
              <span>کاملاً خصوصی: فقط در حافظه دستگاه خودت ذخیره می‌شود</span>
            </span>
            <button
              type="submit"
              className="universe-gold-btn"
              disabled={!wishText.trim()}
            >
              <Send size={14} />
              <span>رها کردن آرزو</span>
            </button>
          </div>
        </form>
      </div>

      {/* Private Saved Wishes Drawer */}
      <section className="fountain-wishes-archive">
        <button
          type="button"
          className="universe-soft-btn"
          onClick={() => setShowArchive((s) => !s)}
        >
          <Sparkles size={14} />
          <span>آرزوهای ذخیره‌شده ({state.wishes.length})</span>
        </button>

        {showArchive && state.wishes.length > 0 && (
          <div className="wishes-cards-list">
            {state.wishes.map((w) => (
              <article key={w.id} className="wish-saved-item">
                <div>
                  <p>{w.text}</p>
                  <small>{w.createdAt}</small>
                </div>
                <button
                  type="button"
                  className="universe-icon-btn"
                  onClick={() => deleteWish(w.id)}
                  aria-label="حذف آرزو"
                >
                  <Trash2 size={15} />
                </button>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
export default WishingFountainRealm;
