import React, { useState } from 'react';
import {
  BookHeart,
  Compass,
  Gift,
  Heart,
  KeyRound,
  Music,
  Sparkles,
  Sun,
  X,
} from 'lucide-react';
import { REALMS, SEASONS, TIME_MODES } from '../config/universe';
import { useUniverse } from '../state/useUniverseStore';

interface UniverseHUDProps {
  audioPlaying: boolean;
  onOpenMap: () => void;
  onOpenGift: () => void;
  onOpenMusic: () => void;
  onOpenMood: () => void;
  onOpenCollection: () => void;
}

export const UniverseHUD: React.FC<UniverseHUDProps> = ({
  audioPlaying,
  onOpenMap,
  onOpenGift,
  onOpenMusic,
  onOpenMood,
  onOpenCollection,
}) => {
  const {
    state,
    welcomeMessage,
    activeOccasion,
    todayGiftClaimed,
    toasts,
    dismissToast,
    setSeason,
    setTimeMode,
  } = useUniverse();

  const [showWelcomeBanner, setShowWelcomeBanner] = useState(true);
  const [seasonMenuOpen, setSeasonMenuOpen] = useState(false);

  const currentRealm = REALMS.find((r) => r.id === state.activeRealm) ?? REALMS[0];
  const isDarkSurface =
    state.activeRealm === 'atena-sky' ||
    state.activeRealm === 'secret-room' ||
    state.timeMode === 'night';

  return (
    <>
      <header className={`universe-hud ${isDarkSurface ? 'is-dark-surface' : ''}`} dir="rtl">
        <div className="hud-right-group">
          <button
            type="button"
            className="hud-pill-btn hud-map-btn"
            onClick={onOpenMap}
            aria-label="باز کردن نقشه دنیای آتنا"
          >
            <Compass size={16} />
            <span>نقشه دنیا</span>
          </button>

          <button
            type="button"
            className="hud-realm-chip"
            onClick={onOpenMap}
            title="تغییر بخش باغ"
          >
            <span className="hud-realm-dot" style={{ background: currentRealm.accent }} />
            <span>{currentRealm.nameFa}</span>
          </button>
        </div>

        <div className="hud-left-group">
          <button
            type="button"
            className="hud-icon-btn"
            onClick={onOpenGift}
            aria-label="جعبه هدیه روزانه"
            title="سورپرایز روزانه"
          >
            <Gift size={17} />
            {!todayGiftClaimed && <span className="hud-notify-dot" aria-hidden="true" />}
          </button>

          <button
            type="button"
            className={`hud-icon-btn ${audioPlaying ? 'is-active' : ''}`}
            onClick={onOpenMusic}
            aria-label="جعبه موسیقی جادویی"
            title="جعبه موسیقی"
          >
            <Music size={17} />
          </button>

          <button
            type="button"
            className={`hud-icon-btn ${state.mood ? 'is-active' : ''}`}
            onClick={onOpenMood}
            aria-label="انتخاب حال‌وهوا"
            title="آتنا، امروز حالت چطوره؟"
          >
            <Heart size={17} />
          </button>

          <button
            type="button"
            className="hud-icon-btn"
            onClick={onOpenCollection}
            aria-label="دفترچه کلکسیون آتنا"
            title="دفترچه یادگاری و کلکسیون"
          >
            <BookHeart size={17} />
          </button>

          <div className="hud-season-wrap">
            <button
              type="button"
              className="hud-icon-btn"
              onClick={() => setSeasonMenuOpen((o) => !o)}
              aria-label="تنظیم فصل و نور آسمان"
              title="فصل و ساعت روز"
            >
              <Sun size={17} />
            </button>

            {seasonMenuOpen && (
              <div className="hud-season-popover" role="region" aria-label="تنظیمات فصل و زمان">
                <div className="popover-section-label">فصل باغ</div>
                <div className="popover-chip-row">
                  {SEASONS.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      className={`popover-chip ${state.season === s.id ? 'is-selected' : ''}`}
                      onClick={() => setSeason(s.id)}
                    >
                      {s.labelFa}
                    </button>
                  ))}
                </div>
                <div className="popover-section-label">نور آسمان</div>
                <div className="popover-chip-row">
                  {TIME_MODES.map((tm) => (
                    <button
                      key={tm.id}
                      type="button"
                      className={`popover-chip ${state.timeMode === tm.id ? 'is-selected' : ''}`}
                      onClick={() => setTimeMode(tm.id)}
                    >
                      {tm.labelFa}
                    </button>
                  ))}
                </div>
                <div className="popover-keys-status">
                  <KeyRound size={13} />
                  <span>کلیدهای پیداشده: {state.collectedKeys.length} از ۵</span>
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Personal Welcome Ribbon & Special Occasion Notice */}
      {showWelcomeBanner && (
        <div
          className={`welcome-ribbon ${isDarkSurface ? 'is-dark-surface' : ''}`}
          dir="rtl"
          role="status"
        >
          <Sparkles size={14} className="welcome-ribbon-icon" aria-hidden="true" />
          <div className="welcome-ribbon-text">
            <span>{activeOccasion ? activeOccasion.greetingFa : welcomeMessage}</span>
          </div>
          <button
            type="button"
            className="welcome-ribbon-close"
            onClick={() => setShowWelcomeBanner(false)}
            aria-label="بستن پیام خوش‌آمدگویی"
          >
            <X size={13} />
          </button>
        </div>
      )}

      {/* Achievement / Key Discovery Toasts */}
      {toasts.length > 0 && (
        <div className="universe-toast-stack" dir="rtl" aria-live="polite">
          {toasts.map((t) => (
            <div
              key={t.id}
              className="universe-toast"
              onClick={() => dismissToast(t.id)}
              role="status"
            >
              <strong>{t.title}</strong>
              {t.subtitle && <span>{t.subtitle}</span>}
            </div>
          ))}
        </div>
      )}
    </>
  );
};
