import React from 'react';
import { ChapterId, EXPERIENCE_CONFIG } from '../config/experience';

interface ChapterNavigationProps {
  currentChapter: ChapterId;
  onSelectChapter: (chapter: ChapterId) => void;
}

export const ChapterNavigation: React.FC<ChapterNavigationProps> = ({
  currentChapter,
  onSelectChapter,
}) => {
  return (
    <nav className="chapter-nav" aria-label="فصل‌های باغ">
      <ol className="chapter-nav-list">
        {EXPERIENCE_CONFIG.chapters.map((ch) => {
          const isActive = ch.id === currentChapter;
          return (
            <li key={ch.id}>
              <button
                type="button"
                className={`chapter-dot-btn ${isActive ? 'is-active' : ''}`}
                onClick={() => onSelectChapter(ch.id)}
                aria-label={`${ch.code} — ${ch.titleFa}`}
                aria-current={isActive ? 'step' : undefined}
              >
                <span className="chapter-dot-tooltip">{ch.titleFa}</span>
                <span className="chapter-dot" />
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
};
