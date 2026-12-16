import React, { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import { EXPERIENCE_CONFIG } from '../config/experience';

interface LetterProps {
  open: boolean;
  onClose: () => void;
  onContinue: () => void;
}

export const Letter: React.FC<LetterProps> = ({ open, onClose, onContinue }) => {
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const timer = window.setTimeout(() => closeBtnRef.current?.focus(), 220);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="letter-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="نامه‌ای برای آتنا"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <article className="letter-paper" dir="rtl">
        {/* Subtle pressed botanical corner illustration */}
        <svg className="letter-botanical-corner" viewBox="0 0 120 120" fill="none" aria-hidden="true">
          <path
            d="M110 14 C86 24, 62 46, 40 84"
            stroke="#A8B9A0"
            strokeWidth="1.2"
            strokeOpacity="0.55"
          />
          <ellipse cx="86" cy="30" rx="11" ry="6" transform="rotate(-32 86 30)" fill="#A8B9A0" fillOpacity="0.28" />
          <ellipse cx="66" cy="52" rx="12" ry="6.5" transform="rotate(-40 66 52)" fill="#A8B9A0" fillOpacity="0.24" />
          <ellipse cx="96" cy="48" rx="10" ry="5.5" transform="rotate(14 96 48)" fill="#E8B7C5" fillOpacity="0.28" />
          <circle cx="42" cy="84" r="3" fill="#D9C49A" fillOpacity="0.55" />
        </svg>

        <button
          ref={closeBtnRef}
          type="button"
          className="letter-close-btn"
          onClick={onClose}
          aria-label={EXPERIENCE_CONFIG.chapter6.closeCta}
        >
          <X size={18} strokeWidth={1.6} />
        </button>

        {/* Embossed wax seal emblem header */}
        <div className="letter-seal-mark" aria-hidden="true">
          <svg width="34" height="34" viewBox="0 0 36 36" fill="none">
            <circle cx="18" cy="18" r="16" fill="#D9C49A" fillOpacity="0.24" stroke="#D9C49A" strokeWidth="1" />
            <circle cx="18" cy="18" r="12" stroke="#D9C49A" strokeWidth="0.7" strokeOpacity="0.6" />
            <path d="M18 10 C20.5 13, 21 17, 18 20 C15 17, 15.5 13, 18 10 Z" fill="#CFAF7A" />
            <path d="M18 20 L18 26" stroke="#8C744A" strokeWidth="1" strokeLinecap="round" />
          </svg>
        </div>

        <div className="letter-scroll-body">
          {EXPERIENCE_CONFIG.chapter6.letterParagraphs.map((paragraph, index) => (
            <p
              key={index}
              className={
                index === 0
                  ? 'letter-salutation'
                  : index === EXPERIENCE_CONFIG.chapter6.letterParagraphs.length - 1
                    ? 'letter-closing'
                    : 'letter-paragraph'
              }
            >
              {paragraph}
            </p>
          ))}
        </div>

        <div className="letter-footer">
          <button
            type="button"
            className="editorial-btn editorial-btn-primary"
            onClick={() => {
              onClose();
              onContinue();
            }}
          >
            <span>{EXPERIENCE_CONFIG.chapter6.nextCta}</span>
          </button>
        </div>
      </article>
    </div>
  );
};
