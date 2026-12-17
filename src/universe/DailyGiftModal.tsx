import React, { useState } from 'react';
import { Gift, Sparkles, X } from 'lucide-react';
import { DAILY_SURPRISES, DailySurpriseItem } from '../config/universe';
import { getTodayKey, useUniverse } from '../state/useUniverseStore';

interface DailyGiftModalProps {
  open: boolean;
  onClose: () => void;
  onSparkle?: () => void;
}

export const DailyGiftModal: React.FC<DailyGiftModalProps> = ({
  open,
  onClose,
  onSparkle,
}) => {
  const { state, todayGiftClaimed, claimDailyGift, setActiveRealm } = useUniverse();
  const [opening, setOpening] = useState(false);

  const todayKey = getTodayKey();
  const daySeed = Number(todayKey.replace(/-/g, '')) || 0;
  const lastClaimedId = state.claimedGiftIds[state.claimedGiftIds.length - 1];
  const revealedToday: DailySurpriseItem | null = todayGiftClaimed
    ? DAILY_SURPRISES.find((g) => g.id === lastClaimedId) ??
      DAILY_SURPRISES[daySeed % DAILY_SURPRISES.length]
    : null;

  const [justClaimed, setJustClaimed] = useState<DailySurpriseItem | null>(null);

  if (!open) return null;

  const activeSurprise = justClaimed || revealedToday;

  const handleOpenBox = () => {
    if (opening || activeSurprise) return;
    setOpening(true);
    onSparkle?.();
    window.setTimeout(() => {
      const item = claimDailyGift();
      setJustClaimed(item);
      setOpening(false);
    }, 520);
  };

  return (
    <div
      className="universe-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="جعبه هدیه روزانه آتنا"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="universe-card-modal daily-gift-modal" dir="rtl">
        <button
          type="button"
          className="universe-icon-btn modal-close-corner"
          onClick={onClose}
          aria-label="بستن"
        >
          <X size={18} />
        </button>

        <h2 className="modal-editorial-title">سورپرایز روزانه باغ</h2>
        <p className="modal-editorial-sub">
          هر روز یک هدیه یا پیام تازه از دنیای آتنا (تا الان {state.claimedGiftIds.length} از ۱۰۰+ هدیه باز شده)
        </p>

        {!activeSurprise ? (
          <div className="gift-box-stage">
            <button
              type="button"
              className={`gift-box-interactive ${opening ? 'is-untying' : ''}`}
              onClick={handleOpenBox}
              aria-label="باز کردن جعبه هدیه امروز"
            >
              <svg viewBox="0 0 180 180" className="gift-box-svg" fill="none">
                <ellipse cx="90" cy="154" rx="58" ry="12" fill="rgba(52,72,60,0.12)" />
                {/* Gift base */}
                <rect x="34" y="70" width="112" height="78" rx="8" fill="#FAF0E2" stroke="#D9C49A" strokeWidth="2.2" />
                <rect x="80" y="70" width="20" height="78" fill="#E8B7C5" />
                {/* Lid */}
                <g className="gift-lid">
                  <rect x="28" y="48" width="124" height="26" rx="6" fill="#FFFDF8" stroke="#D9C49A" strokeWidth="2.2" />
                  <rect x="80" y="48" width="20" height="26" fill="#E8B7C5" />
                  {/* Ribbon bow */}
                  <ellipse cx="72" cy="40" rx="18" ry="11" transform="rotate(-18 72 40)" fill="#E8B7C5" stroke="#D495A9" strokeWidth="1.5" />
                  <ellipse cx="108" cy="40" rx="18" ry="11" transform="rotate(18 108 40)" fill="#E8B7C5" stroke="#D495A9" strokeWidth="1.5" />
                  <circle cx="90" cy="44" r="7" fill="#D9C49A" />
                </g>
              </svg>
              <span className="gift-tap-label">
                <Gift size={15} />
                <span>برای باز کردن هدیه امروز بزن</span>
              </span>
            </button>
          </div>
        ) : (
          <div className="gift-revealed-panel" style={{ '--gift-accent': activeSurprise.accentColor } as React.CSSProperties}>
            <span className="gift-category-tag">
              <Sparkles size={13} />
              <span>{activeSurprise.categoryLabelFa}</span>
            </span>
            <h3 className="gift-revealed-title">{activeSurprise.titleFa}</h3>
            <p className="gift-revealed-desc">{activeSurprise.descriptionFa}</p>

            <div className="gift-revealed-actions">
              {activeSurprise.category === 'seed' && (
                <button
                  type="button"
                  className="universe-gold-btn"
                  onClick={() => {
                    setActiveRealm('magic-greenhouse');
                    onClose();
                  }}
                >
                  کاشت در گلخانه جادویی
                </button>
              )}
              {(activeSurprise.category === 'wallpaper' || activeSurprise.category === 'flower' || activeSurprise.category === 'artwork') && (
                <button
                  type="button"
                  className="universe-soft-btn"
                  onClick={onClose}
                >
                  ذخیره شد در کلکسیون آتنا
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
