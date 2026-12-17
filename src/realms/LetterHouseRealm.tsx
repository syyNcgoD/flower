import React, { useState } from 'react';
import { Check, Sparkles, X } from 'lucide-react';
import { UNIVERSE_ASSETS } from '../config/assets';
import { MOOD_OPTIONS, OPEN_WHEN_LETTERS, OpenWhenLetter } from '../config/universe';
import { useUniverse } from '../state/useUniverseStore';
import { RealmBackdrop } from '../universe/RealmBackdrop';

interface LetterHouseRealmProps {
  onPaperOpenSound?: () => void;
}

export const LetterHouseRealm: React.FC<LetterHouseRealmProps> = ({ onPaperOpenSound }) => {
  const { state, markLetterUnlocked } = useUniverse();
  const [openingId, setOpeningId] = useState<string | null>(null);
  const [activeLetter, setActiveLetter] = useState<OpenWhenLetter | null>(null);

  const recommendedId = MOOD_OPTIONS.find((m) => m.id === state.mood)?.recommendedLetterId;

  const handleOpenEnvelope = (letter: OpenWhenLetter) => {
    setOpeningId(letter.id);
    onPaperOpenSound?.();
    markLetterUnlocked(letter.id);
    window.setTimeout(() => {
      setActiveLetter(letter);
      setOpeningId(null);
    }, 480);
  };

  return (
    <div className="realm-shell realm-letter-house" dir="rtl">
      <RealmBackdrop asset={UNIVERSE_ASSETS.letterHouse} variant="warm" />
      <div className="realm-header-band">
        <div>
          <h1 className="realm-title">خانه نامه‌ها</h1>
          <p className="realm-subtitle">
            ده پاکت مهروموم‌شده، هر کدام برای یک حالِ مشخص — هر زمان که نیازش داشتی بازش کن
          </p>
        </div>
      </div>

      <div className="envelopes-shelf-grid">
        {OPEN_WHEN_LETTERS.map((letter) => {
          const isRead = state.unlockedLetters.includes(letter.id);
          const isRecommended = recommendedId === letter.id;
          const isAnimating = openingId === letter.id;

          return (
            <button
              key={letter.id}
              type="button"
              className={`sealed-envelope-card ${isAnimating ? 'is-opening' : ''} ${isRecommended ? 'is-recommended' : ''}`}
              onClick={() => handleOpenEnvelope(letter)}
            >
              {isRecommended && (
                <span className="envelope-recommend-tag">
                  <Sparkles size={11} />
                  <span>پیشنهاد امروز</span>
                </span>
              )}

              <div className="envelope-visual">
                <div className="envelope-flap-top" />
                <div className="envelope-wax-seal" style={{ background: letter.sealColor }}>
                  <span>✿</span>
                </div>
                <div className="envelope-paper-peek" />
              </div>

              <div className="envelope-meta">
                <strong className="envelope-title">{letter.titleFa}</strong>
                {isRead && (
                  <span className="envelope-read-badge">
                    <Check size={12} />
                    <span>خوانده شده</span>
                  </span>
                )}
              </div>
            </button>
          );
        })}
      </div>

      {/* Realistic Unfolded Stationery Modal */}
      {activeLetter && (
        <div
          className="letter-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={activeLetter.titleFa}
          onClick={(e) => {
            if (e.target === e.currentTarget) setActiveLetter(null);
          }}
        >
          <article className="letter-paper" dir="rtl">
            <button
              type="button"
              className="letter-close-btn"
              onClick={() => setActiveLetter(null)}
              aria-label="بستن نامه"
            >
              <X size={18} />
            </button>

            <div className="letter-seal-mark" aria-hidden="true">
              <div className="open-letter-wax-badge" style={{ background: activeLetter.sealColor }}>
                ✿
              </div>
            </div>

            <h2 className="open-letter-heading">{activeLetter.titleFa}</h2>

            <div className="letter-scroll-body">
              {activeLetter.paragraphs.map((p, idx) => (
                <p key={idx} className={idx === 0 ? 'letter-salutation' : 'letter-paragraph'}>
                  {p}
                </p>
              ))}
              <p className="letter-closing">{activeLetter.closingFa}</p>
            </div>
          </article>
        </div>
      )}
    </div>
  );
};
export default LetterHouseRealm;
