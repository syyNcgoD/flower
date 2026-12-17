import React from 'react';
import { KeyRound, Lock, RotateCcw, Sparkles, X } from 'lucide-react';
import { UNIVERSE_ASSETS } from '../config/assets';
import { GOLDEN_KEYS, REALMS, RealmId, UNIVERSE_IDENTITY } from '../config/universe';
import { useUniverse } from '../state/useUniverseStore';

interface WorldMapModalProps {
  open: boolean;
  onClose: () => void;
}

export const WorldMapModal: React.FC<WorldMapModalProps> = ({ open, onClose }) => {
  const { state, setActiveRealm, replayIntro } = useUniverse();

  if (!open) return null;

  const keysCount = state.collectedKeys.length;
  const secretUnlocked = keysCount >= GOLDEN_KEYS.length;

  const handleSelectRealm = (id: RealmId) => {
    setActiveRealm(id);
    onClose();
  };

  return (
    <div
      className="universe-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="نقشه جادویی دنیای آتنا"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="world-map-modal" dir="rtl">
        <header className="world-map-header">
          <div>
            <h2 className="world-map-title">{UNIVERSE_IDENTITY.titleFa}</h2>
            <p className="world-map-sub">یک مکان را برای گشت‌وگذار انتخاب کن</p>
          </div>
          <div className="world-map-meta">
            <span className="key-pill" title="کلیدهای طلایی اتاق مخفی">
              <KeyRound size={15} />
              <span>{keysCount} از ۵ کلید</span>
            </span>
            <button
              type="button"
              className="universe-icon-btn"
              onClick={() => {
                onClose();
                replayIntro();
              }}
              title="پخش دوباره مقدمه"
              aria-label="پخش دوباره مقدمه"
            >
              <RotateCcw size={16} />
            </button>
            <button
              type="button"
              className="universe-icon-btn"
              onClick={onClose}
              aria-label="بستن نقشه"
            >
              <X size={18} />
            </button>
          </div>
        </header>

        {/* Illustrated Interactive Magical Garden Map with Hotspots */}
        <div className="world-map-canvas-wrap">
          <div className="world-map-art-stage">
            <picture>
              <source media="(max-width: 768px)" srcSet={UNIVERSE_ASSETS.worldMap.mobile} type="image/webp" />
              <img
                src={UNIVERSE_ASSETS.worldMap.desktop}
                alt={UNIVERSE_ASSETS.worldMap.alt}
                className="world-map-bg-img"
                loading="eager"
                decoding="async"
              />
            </picture>
            <div className="world-map-img-scrim" aria-hidden="true" />

            {REALMS.map((realm) => {
              const isCurrent = state.activeRealm === realm.id;
              const isLockedSecret = realm.id === 'secret-room' && !secretUnlocked;
              return (
                <button
                  key={realm.id}
                  type="button"
                  style={{ left: `${realm.mapX}%`, top: `${realm.mapY}%` }}
                  className={`map-hotspot-btn ${isCurrent ? 'is-current' : ''} ${isLockedSecret ? 'is-locked' : ''}`}
                  onClick={() => handleSelectRealm(realm.id)}
                  aria-label={`${realm.nameFa} — ${realm.subtitleFa}`}
                >
                  <span
                    className="map-hotspot-orb"
                    style={{ borderColor: realm.accent, background: isCurrent ? realm.accent : undefined }}
                  >
                    {isLockedSecret ? (
                      <Lock size={11} />
                    ) : (
                      <span className="map-hotspot-core" style={{ background: realm.accent }} />
                    )}
                  </span>
                  <span className="map-hotspot-label">{realm.nameFa}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Accessible Touch-Friendly Realm Grid (seamless on narrow phones & keyboard nav) */}
        <div className="world-map-grid">
          {REALMS.map((realm) => {
            const isCurrent = state.activeRealm === realm.id;
            const isLocked = realm.id === 'secret-room' && !secretUnlocked;
            return (
              <button
                key={realm.id}
                type="button"
                className={`world-map-card ${isCurrent ? 'is-active' : ''}`}
                onClick={() => handleSelectRealm(realm.id)}
              >
                <span className="map-card-dot" style={{ background: realm.accent }} />
                <div className="map-card-text">
                  <span className="map-card-title">
                    {realm.nameFa}
                    {isLocked && <Lock size={13} className="inline-icon" aria-label="قفل شده" />}
                    {realm.id === 'secret-room' && secretUnlocked && (
                      <Sparkles size={13} className="inline-icon" />
                    )}
                  </span>
                  <span className="map-card-sub">{realm.subtitleFa}</span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
