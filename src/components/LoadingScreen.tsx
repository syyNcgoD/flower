import React from 'react';
import { EXPERIENCE_CONFIG } from '../config/experience';

interface LoadingScreenProps {
  visible: boolean;
}

export const LoadingScreen: React.FC<LoadingScreenProps> = ({ visible }) => {
  return (
    <div
      className={`loading-screen ${visible ? 'is-visible' : 'is-hidden'}`}
      aria-hidden={!visible}
      role="status"
    >
      <div className="loading-inner">
        <svg
          className="loading-bud-svg"
          width="44"
          height="44"
          viewBox="0 0 44 44"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M22 8 C27 13, 28 21, 22 27 C16 21, 17 13, 22 8 Z"
            stroke="#D9C49A"
            strokeWidth="1.2"
            fill="#E8B7C5"
            fillOpacity="0.45"
          />
          <path
            d="M22 10 C30 12, 33 20, 24 28"
            stroke="#A8B9A0"
            strokeWidth="1.1"
            strokeLinecap="round"
          />
          <path
            d="M22 10 C14 12, 11 20, 20 28"
            stroke="#A8B9A0"
            strokeWidth="1.1"
            strokeLinecap="round"
          />
          <line x1="22" y1="27" x2="22" y2="38" stroke="#34483C" strokeWidth="1.2" strokeLinecap="round" />
        </svg>
        <p className="loading-label">{EXPERIENCE_CONFIG.ui.loading}</p>
      </div>
    </div>
  );
};
