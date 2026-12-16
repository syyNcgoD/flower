import React from 'react';
import { Download, RotateCcw, Sparkles, ZoomIn, ZoomOut } from 'lucide-react';
import { AtmosphereMode, ChapterId, EXPERIENCE_CONFIG } from '../config/experience';

interface ExperienceUIProps {
  chapter: ChapterId;
  atmosphere: AtmosphereMode;
  budOpening: boolean;
  openedBlooms: Record<string, boolean>;
  butterflyTriggered: boolean;
  envelopeOpened: boolean;
  easterWhisper: string | null;
  onDismissWhisper: () => void;
  onStartJourney: () => void;
  onNextChapter: () => void;
  onBloomTriggerById: (id: string, index: number) => void;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onButterflyMagic: () => void;
  onOpenEnvelope: () => void;
  onDownloadPostcard: () => void;
  onReplay: () => void;
}

export const ExperienceUI: React.FC<ExperienceUIProps> = ({
  chapter,
  atmosphere,
  budOpening,
  openedBlooms,
  butterflyTriggered,
  envelopeOpened,
  easterWhisper,
  onDismissWhisper,
  onStartJourney,
  onNextChapter,
  onBloomTriggerById,
  onZoomIn,
  onZoomOut,
  onButterflyMagic,
  onOpenEnvelope,
  onDownloadPostcard,
  onReplay,
}) => {
  const openedCount = EXPERIENCE_CONFIG.chapter3.blooms.filter((b) => openedBlooms[b.id]).length;
  const allBloomsOpen = openedCount === EXPERIENCE_CONFIG.chapter3.blooms.length;

  return (
    <div className={`ui-layer theme-${atmosphere} chapter-${chapter}`} dir="rtl">
      {/* Subtle chapter index header */}
      <header className="editorial-top-meta" aria-hidden="true">
        <span className="chapter-code">{EXPERIENCE_CONFIG.chapters[chapter].code}</span>
        <span className="chapter-hairline" />
        <span className="chapter-label">{EXPERIENCE_CONFIG.chapters[chapter].titleFa}</span>
      </header>

      {/* Subtle Easter Egg whisper overlay */}
      {easterWhisper && (
        <aside
          className="easter-whisper"
          role="status"
          aria-live="polite"
          onClick={onDismissWhisper}
        >
          <span className="easter-whisper-dot" aria-hidden="true" />
          <p>{easterWhisper}</p>
        </aside>
      )}

      {/* CHAPTER 01 — A Quiet Beginning */}
      {chapter === 0 && (
        <section className="scene-overlay scene-overlay-split" key="ch-0">
          <div className="copy-band copy-band-top">
            <span className="hero-name-signature" aria-hidden="true">
              {EXPERIENCE_CONFIG.chapter1.nameDisplay}
            </span>
            <h1 className="editorial-heading anim-reveal-1">
              {EXPERIENCE_CONFIG.chapter1.greeting}
            </h1>
            <p className="editorial-subtext anim-reveal-2">
              {EXPERIENCE_CONFIG.chapter1.subtitle}
            </p>
          </div>

          <div className="copy-band copy-band-bottom">
            <button
              type="button"
              className={`editorial-btn editorial-btn-floral anim-reveal-3 ${budOpening ? 'is-blooming' : ''}`}
              onClick={onStartJourney}
              disabled={budOpening}
            >
              <svg className="btn-floral-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path
                  className="petal-center"
                  d="M12 4 C14.6 7.4, 15 11.4, 12 14.4 C9 11.4, 9.4 7.4, 12 4 Z"
                  fill="currentColor"
                  fillOpacity="0.32"
                  stroke="currentColor"
                  strokeWidth="1.2"
                />
                <path
                  className="petal-left"
                  d="M12 14.4 C8 13, 6 9.5, 7.2 6.5 C9.4 7.8, 11 10.6, 12 14.4 Z"
                  stroke="currentColor"
                  strokeWidth="1.1"
                />
                <path
                  className="petal-right"
                  d="M12 14.4 C16 13, 18 9.5, 16.8 6.5 C14.6 7.8, 13 10.6, 12 14.4 Z"
                  stroke="currentColor"
                  strokeWidth="1.1"
                />
                <line x1="12" y1="14.5" x2="12" y2="21" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
              </svg>
              <span>{EXPERIENCE_CONFIG.chapter1.cta}</span>
            </button>
          </div>
        </section>
      )}

      {/* CHAPTER 02 — The Secret Garden */}
      {chapter === 1 && (
        <section className="scene-overlay scene-overlay-split" key="ch-1">
          <div className="copy-band copy-band-top">
            <h2 className="editorial-heading anim-reveal-1">
              {EXPERIENCE_CONFIG.chapter2.line1}
            </h2>
            <p className="editorial-subtext anim-reveal-2">
              {EXPERIENCE_CONFIG.chapter2.line2}
            </p>
          </div>

          <div className="copy-band copy-band-bottom">
            <button
              type="button"
              className="editorial-btn editorial-btn-primary anim-reveal-3"
              onClick={onNextChapter}
            >
              <span>{EXPERIENCE_CONFIG.chapter2.nextCta}</span>
            </button>
          </div>
        </section>
      )}

      {/* CHAPTER 03 — Make Something Bloom */}
      {chapter === 2 && (
        <section className="scene-overlay scene-overlay-split" key="ch-2">
          <div className="copy-band copy-band-top">
            <h2 className="editorial-heading anim-reveal-1">
              {EXPERIENCE_CONFIG.chapter3.prompt}
            </h2>

            {/* Accessible interactive bloom dots & wish readouts */}
            <div className="bloom-progress-bar anim-reveal-2" role="group" aria-label="گل‌های شکفتنی">
              {EXPERIENCE_CONFIG.chapter3.blooms.map((bloom, idx) => {
                const isOpen = !!openedBlooms[bloom.id];
                return (
                  <button
                    key={bloom.id}
                    type="button"
                    className={`bloom-pip-btn ${isOpen ? 'is-open' : ''}`}
                    onClick={() => onBloomTriggerById(bloom.id, idx)}
                    aria-pressed={isOpen}
                    aria-label={isOpen ? bloom.message : `باز کردن گل ${idx + 1}`}
                  >
                    <span className="bloom-pip-dot" />
                    {isOpen && <span className="bloom-pip-text">{bloom.message}</span>}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="copy-band copy-band-bottom">
            <div className="action-row">
              {allBloomsOpen && (
                <button
                  type="button"
                  className="editorial-btn editorial-btn-primary anim-reveal-1"
                  onClick={onNextChapter}
                >
                  <span>{EXPERIENCE_CONFIG.chapter3.completionCta}</span>
                </button>
              )}
              {!allBloomsOpen && (
                <button
                  type="button"
                  className="editorial-link-btn"
                  onClick={onNextChapter}
                >
                  <span>{EXPERIENCE_CONFIG.chapter3.skipCta}</span>
                </button>
              )}
            </div>
          </div>
        </section>
      )}

      {/* CHAPTER 04 — A Bouquet Made for Atena */}
      {chapter === 3 && (
        <section className="scene-overlay scene-overlay-split" key="ch-3">
          <div className="copy-band copy-band-top">
            <h2 className="editorial-heading anim-reveal-1">
              {EXPERIENCE_CONFIG.chapter4.line1}
            </h2>
            <p className="editorial-subtext anim-reveal-2">
              {EXPERIENCE_CONFIG.chapter4.line2}
            </p>
          </div>

          <div className="copy-band copy-band-bottom">
            <div className="bouquet-controls-row anim-reveal-3">
              <span className="subtle-hint">{EXPERIENCE_CONFIG.chapter4.dragHint}</span>
              <div className="zoom-controls" dir="ltr">
                <button
                  type="button"
                  className="zoom-btn"
                  onClick={onZoomOut}
                  aria-label="دورنمایی دسته‌گل"
                >
                  <ZoomOut size={15} strokeWidth={1.6} />
                </button>
                <button
                  type="button"
                  className="zoom-btn"
                  onClick={onZoomIn}
                  aria-label="بزرگنمایی دسته‌گل"
                >
                  <ZoomIn size={15} strokeWidth={1.6} />
                </button>
              </div>
            </div>

            <button
              type="button"
              className="editorial-btn editorial-btn-primary anim-reveal-3"
              onClick={onNextChapter}
            >
              <span>{EXPERIENCE_CONFIG.chapter4.nextCta}</span>
            </button>
          </div>
        </section>
      )}

      {/* CHAPTER 05 — A Little Butterfly Surprise */}
      {chapter === 4 && (
        <section className="scene-overlay scene-overlay-split" key="ch-4">
          <div className="copy-band copy-band-top">
            <h2 className="editorial-heading anim-reveal-1">
              {EXPERIENCE_CONFIG.chapter5.line1}
            </h2>
            <p className="editorial-subtext anim-reveal-2">
              {EXPERIENCE_CONFIG.chapter5.line2}
            </p>
          </div>

          <div className="copy-band copy-band-bottom">
            <div className="action-row anim-reveal-3">
              <button
                type="button"
                className="editorial-btn"
                onClick={onButterflyMagic}
              >
                <Sparkles size={15} strokeWidth={1.6} aria-hidden="true" />
                <span>{EXPERIENCE_CONFIG.chapter5.tapHint}</span>
              </button>

              <button
                type="button"
                className={`editorial-btn ${butterflyTriggered ? 'editorial-btn-primary' : ''}`}
                onClick={onNextChapter}
              >
                <span>{EXPERIENCE_CONFIG.chapter5.nextCta}</span>
              </button>
            </div>
          </div>
        </section>
      )}

      {/* CHAPTER 06 — A Letter in the Garden */}
      {chapter === 5 && (
        <section className="scene-overlay scene-overlay-split" key="ch-5">
          <div className="copy-band copy-band-top">
            <h2 className="editorial-heading anim-reveal-1">
              {EXPERIENCE_CONFIG.chapter6.prompt}
            </h2>
          </div>

          <div className="copy-band copy-band-bottom">
            <div className="action-row anim-reveal-2">
              <button
                type="button"
                className="editorial-btn editorial-btn-primary"
                onClick={onOpenEnvelope}
              >
                <span>{EXPERIENCE_CONFIG.chapter6.openCta}</span>
              </button>
              {envelopeOpened && (
                <button
                  type="button"
                  className="editorial-link-btn"
                  onClick={onNextChapter}
                >
                  <span>{EXPERIENCE_CONFIG.chapter6.nextCta}</span>
                </button>
              )}
            </div>
          </div>
        </section>
      )}

      {/* CHAPTER 07 — A Beautiful Ending */}
      {chapter === 6 && (
        <section className="scene-overlay scene-overlay-split" key="ch-6">
          <div className="copy-band copy-band-top">
            <h2 className="editorial-heading anim-reveal-1">
              {EXPERIENCE_CONFIG.chapter7.line1}
            </h2>
            <p className="editorial-subtext anim-reveal-2">
              {EXPERIENCE_CONFIG.chapter7.line2}
            </p>
            <p className="closing-signature anim-reveal-3" dir="ltr">
              {EXPERIENCE_CONFIG.chapter7.signature}
            </p>
          </div>

          <div className="copy-band copy-band-bottom">
            <div className="action-row anim-reveal-3">
              <button
                type="button"
                className="editorial-btn editorial-btn-primary"
                onClick={onDownloadPostcard}
              >
                <Download size={15} strokeWidth={1.6} aria-hidden="true" />
                <span>{EXPERIENCE_CONFIG.chapter7.souvenirCta}</span>
              </button>
              <button
                type="button"
                className="editorial-btn"
                onClick={onReplay}
              >
                <RotateCcw size={15} strokeWidth={1.6} aria-hidden="true" />
                <span>{EXPERIENCE_CONFIG.chapter7.replayCta}</span>
              </button>
            </div>
          </div>
        </section>
      )}
    </div>
  );
};
