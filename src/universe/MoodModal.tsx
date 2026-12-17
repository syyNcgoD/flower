import React from 'react';
import { Mail, Music, X } from 'lucide-react';
import { MOOD_OPTIONS, MoodId } from '../config/universe';
import { useUniverse } from '../state/useUniverseStore';

interface MoodModalProps {
  open: boolean;
  onClose: () => void;
  onApplyMoodTrack: (track: 'piano' | 'rain' | 'forest' | 'night' | 'nature') => void;
}

export const MoodModal: React.FC<MoodModalProps> = ({
  open,
  onClose,
  onApplyMoodTrack,
}) => {
  const { state, setMood, setActiveRealm } = useUniverse();

  if (!open) return null;

  const selected = MOOD_OPTIONS.find((m) => m.id === state.mood) ?? null;

  const handleChoose = (id: MoodId) => {
    setMood(id);
  };

  return (
    <div
      className="universe-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="آتنا، امروز حالت چطوره؟"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="universe-card-modal" dir="rtl">
        <button
          type="button"
          className="universe-icon-btn modal-close-corner"
          onClick={onClose}
          aria-label="بستن"
        >
          <X size={18} />
        </button>

        <h2 className="modal-editorial-title">آتنا، امروز حالت چطوره؟</h2>
        <p className="modal-editorial-sub">
          باغ رنگ‌ها، نور و پیشنهادهاش رو با حس امروزت هماهنگ می‌کنه.
        </p>

        <div className="mood-options-grid">
          {MOOD_OPTIONS.map((m) => {
            const isSelected = state.mood === m.id;
            return (
              <button
                key={m.id}
                type="button"
                className={`mood-chip-btn ${isSelected ? 'is-selected' : ''}`}
                style={{ '--chip-accent': m.accentColor } as React.CSSProperties}
                onClick={() => handleChoose(m.id)}
              >
                <span className="mood-chip-dot" style={{ background: m.accentColor }} />
                <span>{m.labelFa}</span>
              </button>
            );
          })}
        </div>

        {selected && (
          <div className="mood-response-panel">
            <p className="mood-support-line">{selected.supportLineFa}</p>
            <p className="mood-flower-note">گل پیشنهادی امروز: {selected.flowerMoodFa}</p>
            <div className="mood-action-links">
              <button
                type="button"
                className="universe-gold-btn"
                onClick={() => {
                  setActiveRealm('letter-house');
                  onClose();
                }}
              >
                <Mail size={15} />
                <span>خواندن نامه مناسب امروز</span>
              </button>
              <button
                type="button"
                className="universe-soft-btn"
                onClick={() => {
                  onApplyMoodTrack(selected.recommendedTrack);
                }}
              >
                <Music size={15} />
                <span>پخش موسیقی هماهنگ</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
