import React, { useState } from 'react';
import { AtmosphereMode, ChapterId, EXPERIENCE_CONFIG } from '../config/experience';
import { ChapterNavigation } from './ChapterNavigation';
import { AudioToggle } from './AudioToggle';
import { Letter } from './Letter';
import { PostcardModal } from './PostcardModal';

interface FallbackGardenProps {
  chapter: ChapterId;
  setChapter: (ch: ChapterId) => void;
  atmosphere: AtmosphereMode;
  onToggleAtmosphere: () => void;
  audioEnabled: boolean;
  onToggleAudio: () => void;
  onReplay: () => void;
}

/**
 * Graceful non-WebGL botanical SVG fallback so visitors never see a blank screen.
 * Preserves all 7 chapters, every Persian message, interactive blooms, letter, and postcard download.
 */
export const FallbackGarden: React.FC<FallbackGardenProps> = ({
  chapter,
  setChapter,
  atmosphere,
  onToggleAtmosphere,
  audioEnabled,
  onToggleAudio,
  onReplay,
}) => {
  const [openedBlooms, setOpenedBlooms] = useState<Record<string, boolean>>({});
  const [showAtena, setShowAtena] = useState(false);
  const [letterOpen, setLetterOpen] = useState(false);
  const [postcardOpen, setPostcardOpen] = useState(false);

  const allOpened = EXPERIENCE_CONFIG.chapter3.blooms.every((b) => openedBlooms[b.id]);

  return (
    <div className={`fallback-shell theme-${atmosphere} chapter-${chapter}`} dir="rtl">
      <AudioToggle
        audioEnabled={audioEnabled}
        onToggleAudio={onToggleAudio}
        atmosphere={atmosphere}
        onToggleAtmosphere={onToggleAtmosphere}
      />
      <ChapterNavigation currentChapter={chapter} onSelectChapter={setChapter} />

      <main className="fallback-stage">
        <p className="fallback-badge">{EXPERIENCE_CONFIG.ui.fallbackNotice}</p>

        {/* Hand-crafted botanical SVG centerpiece */}
        <svg className="fallback-botanical-art" viewBox="0 0 360 280" fill="none" aria-hidden="true">
          <defs>
            <radialGradient id="fbGlow" cx="50%" cy="45%" r="50%">
              <stop offset="0%" stopColor="#E8B7C5" stopOpacity="0.34" />
              <stop offset="100%" stopColor="#FFF9F1" stopOpacity="0" />
            </radialGradient>
          </defs>
          <circle cx="180" cy="128" r="115" fill="url(#fbGlow)" />
          {/* Eucalyptus arcs */}
          <path d="M180 250 Q125 180 95 95" stroke="#8CA38A" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M180 250 Q235 180 265 95" stroke="#8CA38A" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M180 250 L180 86" stroke="#5D765F" strokeWidth="2.6" strokeLinecap="round" />
          {/* Peony bloom */}
          <g transform="translate(180 108)">
            {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
              <ellipse
                key={deg}
                cx="0"
                cy="-22"
                rx="16"
                ry="26"
                fill="#E8B7C5"
                fillOpacity="0.82"
                transform={`rotate(${deg})`}
              />
            ))}
            {[22, 82, 142, 202, 262, 322].map((deg) => (
              <ellipse
                key={deg}
                cx="0"
                cy="-14"
                rx="12"
                ry="18"
                fill="#FADEE6"
                fillOpacity="0.9"
                transform={`rotate(${deg})`}
              />
            ))}
            <circle cx="0" cy="0" r="8" fill="#D9C49A" />
          </g>
          {/* Lavender & Tulip accents */}
          <ellipse cx="116" cy="120" rx="16" ry="26" fill="#FFFBF4" stroke="#E8B7C5" strokeWidth="1.2" transform="rotate(-18 116 120)" />
          <ellipse cx="244" cy="120" rx="16" ry="26" fill="#C8BCE8" fillOpacity="0.82" transform="rotate(18 244 120)" />
        </svg>

        {chapter === 0 && (
          <section className="fallback-copy">
            <span className="display-name-watermark">{EXPERIENCE_CONFIG.chapter1.nameDisplay}</span>
            <h1 className="editorial-heading">{EXPERIENCE_CONFIG.chapter1.greeting}</h1>
            <p className="editorial-subtext">{EXPERIENCE_CONFIG.chapter1.subtitle}</p>
            <button type="button" className="editorial-btn editorial-btn-primary" onClick={() => setChapter(1)}>
              {EXPERIENCE_CONFIG.chapter1.cta}
            </button>
          </section>
        )}

        {chapter === 1 && (
          <section className="fallback-copy">
            <h2 className="editorial-heading">{EXPERIENCE_CONFIG.chapter2.line1}</h2>
            <p className="editorial-subtext">{EXPERIENCE_CONFIG.chapter2.line2}</p>
            <button type="button" className="editorial-btn editorial-btn-primary" onClick={() => setChapter(2)}>
              {EXPERIENCE_CONFIG.chapter2.nextCta}
            </button>
          </section>
        )}

        {chapter === 2 && (
          <section className="fallback-copy">
            <h2 className="editorial-heading">{EXPERIENCE_CONFIG.chapter3.prompt}</h2>
            <div className="fallback-bloom-row">
              {EXPERIENCE_CONFIG.chapter3.blooms.map((b) => {
                const isOpen = !!openedBlooms[b.id];
                return (
                  <button
                    key={b.id}
                    type="button"
                    className={`fallback-bloom-btn ${isOpen ? 'is-open' : ''}`}
                    onClick={() => setOpenedBlooms((prev) => ({ ...prev, [b.id]: true }))}
                  >
                    <span>{isOpen ? b.message : 'غنچه'}</span>
                  </button>
                );
              })}
            </div>
            <div className="action-row">
              {allOpened && (
                <button type="button" className="editorial-btn editorial-btn-primary" onClick={() => setChapter(3)}>
                  {EXPERIENCE_CONFIG.chapter3.completionCta}
                </button>
              )}
              <button type="button" className="editorial-link-btn" onClick={() => setChapter(3)}>
                {EXPERIENCE_CONFIG.chapter3.skipCta}
              </button>
            </div>
          </section>
        )}

        {chapter === 3 && (
          <section className="fallback-copy">
            <span className="fallback-tag">{EXPERIENCE_CONFIG.chapter4.tagText}</span>
            <h2 className="editorial-heading">{EXPERIENCE_CONFIG.chapter4.line1}</h2>
            <p className="editorial-subtext">{EXPERIENCE_CONFIG.chapter4.line2}</p>
            <button type="button" className="editorial-btn editorial-btn-primary" onClick={() => setChapter(4)}>
              {EXPERIENCE_CONFIG.chapter4.nextCta}
            </button>
          </section>
        )}

        {chapter === 4 && (
          <section className="fallback-copy">
            {showAtena && <p className="fallback-spark-name">{EXPERIENCE_CONFIG.chapter5.particleName}</p>}
            <h2 className="editorial-heading">{EXPERIENCE_CONFIG.chapter5.line1}</h2>
            <p className="editorial-subtext">{EXPERIENCE_CONFIG.chapter5.line2}</p>
            <div className="action-row">
              <button type="button" className="editorial-btn" onClick={() => setShowAtena(true)}>
                {EXPERIENCE_CONFIG.chapter5.tapHint}
              </button>
              <button type="button" className="editorial-btn editorial-btn-primary" onClick={() => setChapter(5)}>
                {EXPERIENCE_CONFIG.chapter5.nextCta}
              </button>
            </div>
          </section>
        )}

        {chapter === 5 && (
          <section className="fallback-copy">
            <h2 className="editorial-heading">{EXPERIENCE_CONFIG.chapter6.prompt}</h2>
            <button type="button" className="editorial-btn editorial-btn-primary" onClick={() => setLetterOpen(true)}>
              {EXPERIENCE_CONFIG.chapter6.openCta}
            </button>
          </section>
        )}

        {chapter === 6 && (
          <section className="fallback-copy">
            <h2 className="editorial-heading">{EXPERIENCE_CONFIG.chapter7.line1}</h2>
            <p className="editorial-subtext">{EXPERIENCE_CONFIG.chapter7.line2}</p>
            <p className="closing-signature">{EXPERIENCE_CONFIG.chapter7.signature}</p>
            <div className="action-row">
              <button type="button" className="editorial-btn editorial-btn-primary" onClick={() => setPostcardOpen(true)}>
                {EXPERIENCE_CONFIG.chapter7.souvenirCta}
              </button>
              <button
                type="button"
                className="editorial-btn"
                onClick={() => {
                  setOpenedBlooms({});
                  setShowAtena(false);
                  setLetterOpen(false);
                  onReplay();
                }}
              >
                {EXPERIENCE_CONFIG.chapter7.replayCta}
              </button>
            </div>
          </section>
        )}
      </main>

      <Letter
        open={letterOpen}
        onClose={() => setLetterOpen(false)}
        onContinue={() => setChapter(6)}
      />
      <PostcardModal open={postcardOpen} onClose={() => setPostcardOpen(false)} />
    </div>
  );
};
