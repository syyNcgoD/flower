import React from 'react';
import { Download, RotateCcw, Sparkles, ZoomIn, ZoomOut } from 'lucide-react';
import { AtmosphereMode, ChapterId, EXPERIENCE_CONFIG } from '../config/experience';

interface ExperienceUIProps {
  chapter: ChapterId;
  atmosphere: AtmosphereMode;
  budOpening: boolean;
  openedBlooms: Record<string, boolean>;
  lastOpenedWish: string | null;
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

/**
 * Delicate 5-petal botanical blossom progress indicator for Chapter 03.
 * Each petal illuminates in blush-gold as the visitor blooms each of the 5 flowers.
 */
const FivePetalProgress: React.FC<{
  openedBlooms: Record<string, boolean>;
  onSelect: (id: string, index: number) => void;
}> = ({ openedBlooms, onSelect }) => {
  const blooms = EXPERIENCE_CONFIG.chapter3.blooms;
  return (
    <div className="five-petal-cluster" role="group" aria-label="پیشرفت شکفتن پنج گل">
      <svg className="five-petal-svg" width="42" height="42" viewBox="0 0 64 64" fill="none" aria-hidden="true">
        {blooms.map((b, i) => {
          const isOpen = !!openedBlooms[b.id];
          const angle = i * 72 - 90;
          return (
            <g key={b.id} transform={`translate(32 32) rotate(${angle})`}>
              <ellipse
                cx="14"
                cy="0"
                rx="10"
                ry="5.6"
                fill={isOpen ? '#E5A8BC' : 'transparent'}
                fillOpacity={isOpen ? 0.85 : 0}
                stroke={isOpen ? '#D9C49A' : 'currentColor'}
                strokeOpacity={isOpen ? 1 : 0.35}
                strokeWidth="1.2"
              />
            </g>
          );
        })}
        <circle cx="32" cy="32" r="4" fill="#D9C49A" />
      </svg>

      <div className="bloom-editorial-list">
        {blooms.map((bloom, idx) => {
          const isOpen = !!openedBlooms[bloom.id];
          return (
            <button
              key={bloom.id}
              type="button"
              className={`bloom-pip-btn ${isOpen ? 'is-open' : ''}`}
              onClick={() => onSelect(bloom.id, idx)}
              aria-pressed={isOpen}
              aria-label={isOpen ? bloom.message : `باز کردن گل ${idx + 1}`}
            >
              <span className="bloom-pip-dot" />
              <span className="bloom-pip-text">{isOpen ? bloom.message : '···'}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export const ExperienceUI: React.FC<ExperienceUIProps> = ({
  chapter,
  atmosphere,
  budOpening,
  openedBlooms,
  lastOpenedWish,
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
      <header className="editorial-top-meta" aria-hidden="true">
        <span className="chapter-code">{EXPERIENCE_CONFIG.chapters[chapter].code}</span>
        <span className="chapter-hairline" />
        <span className="chapter-label">{EXPERIENCE_CONFIG.chapters[chapter].titleFa}</span>
      </header>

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
              <svg className="btn-floral-icon" width="19" height="19" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path
                  d="M12 4 C14.6 7.4, 15 11.4, 12 14.4 C9 11.4, 9.4 7.4, 12 4 Z"
                  fill="currentColor"
                  fillOpacity="0.28"
                  stroke="currentColor"
                  strokeWidth="1.2"
                />
                <path
                  d="M12 14.4 C8 13, 6 9.5, 7.2 6.5 C9.4 7.8, 11 10.6, 12 14.4 Z"
                  stroke="currentColor"
                  strokeWidth="1.1"
                />
                <path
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

            {/* Serene integrated Persian wish reveal (zero overlapping boxes over 3D blooms!) */}
            <div className="bloom-wish-spotlight" aria-live="polite">
              {lastOpenedWish && (
                <span key={lastOpenedWish} className="bloom-wish-callout">
                  {lastOpenedWish}
                </span>
              )}
            </div>

            <FivePetalProgress
              openedBlooms={openedBlooms}
              onSelect={onBloomTriggerById}
            />
          </div>

          <div className="copy-band copy-band-bottom">
            <div className="action-row">
              {allBloomsOpen ? (
                <button
                  type="button"
                  className="editorial-btn editorial-btn-primary anim-reveal-1"
                  onClick={onNextChapter}
                >
                  <span>{EXPERIENCE_CONFIG.chapter3.completionCta}</span>
                </button>
              ) : (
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

      {/* CHAPTER 05 — 3D Floral ATENA Sculpture */}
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
