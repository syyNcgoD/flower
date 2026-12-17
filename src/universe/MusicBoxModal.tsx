import React from 'react';
import { Pause, Play, Volume2, VolumeX, X } from 'lucide-react';
import { MUSIC_TRACKS } from '../config/universe';
import { GardenAudioApi } from '../hooks/useAudio';

interface MusicBoxModalProps {
  open: boolean;
  onClose: () => void;
  audio: GardenAudioApi;
}

export const MusicBoxModal: React.FC<MusicBoxModalProps> = ({ open, onClose, audio }) => {
  if (!open) return null;

  return (
    <div
      className="universe-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="جعبه موسیقی جادویی آتنا"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="universe-card-modal music-box-modal" dir="rtl">
        <button
          type="button"
          className="universe-icon-btn modal-close-corner"
          onClick={onClose}
          aria-label="بستن"
        >
          <X size={18} />
        </button>

        <div className="music-box-emblem" aria-hidden="true">
          <svg viewBox="0 0 120 80" width="110" height="72" fill="none">
            <rect x="10" y="16" width="100" height="54" rx="8" fill="#FAF2E4" stroke="#D9C49A" strokeWidth="2" />
            <rect x="20" y="24" width="80" height="36" rx="4" fill="#EFE4D2" />
            {/* Golden musical drum */}
            <rect
              x="28"
              y="34"
              width="52"
              height="16"
              rx="4"
              fill="#D9C49A"
              className={audio.enabled && !audio.muted ? 'music-drum-active' : ''}
            />
            {[34, 42, 50, 58, 66, 74].map((x, idx) => (
              <circle
                key={x}
                cx={x}
                cy={idx % 2 === 0 ? 39 : 45}
                r="1.6"
                fill="#5E4D36"
              />
            ))}
            {/* Winding key */}
            <circle cx="94" cy="42" r="7" stroke="#BFA272" strokeWidth="2" />
            <line x1="80" y1="42" x2="87" y2="42" stroke="#BFA272" strokeWidth="2" />
          </svg>
        </div>

        <h2 className="modal-editorial-title">جعبه موسیقی جادویی</h2>
        <p className="modal-editorial-sub">
          موسیقی ملایم و صداهای طبیعی ساخته‌شده با سنتز زنده (بدون پخش خودکار)
        </p>

        {/* Playback Controls */}
        <div className="music-controls-bar" dir="ltr">
          <button
            type="button"
            className="universe-gold-btn"
            onClick={audio.enabled ? audio.pause : audio.play}
            aria-label={audio.enabled ? 'توقف موسیقی' : 'پخش موسیقی'}
          >
            {audio.enabled ? <Pause size={16} /> : <Play size={16} />}
            <span>{audio.enabled ? 'توقف' : 'پخش'}</span>
          </button>

          <button
            type="button"
            className="universe-icon-btn"
            onClick={audio.toggleMute}
            aria-label={audio.muted ? 'باز کردن صدا' : 'بی‌صدا کردن'}
          >
            {audio.muted ? <VolumeX size={17} /> : <Volume2 size={17} />}
          </button>

          <label className="music-volume-wrap" aria-label="میزان صدا">
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={audio.muted ? 0 : audio.volume}
              onChange={(e) => audio.setVolume(parseFloat(e.target.value))}
            />
          </label>
        </div>

        {/* Track Selection */}
        <div className="music-track-list">
          {MUSIC_TRACKS.map((tr) => {
            const active = audio.track === tr.id;
            return (
              <button
                key={tr.id}
                type="button"
                className={`music-track-item ${active ? 'is-selected' : ''}`}
                onClick={() => {
                  audio.setTrack(tr.id);
                  if (!audio.enabled) audio.play();
                }}
              >
                <div className="music-track-info">
                  <span className="music-track-title">{tr.titleFa}</span>
                  <span className="music-track-desc">{tr.descFa}</span>
                </div>
                <span className="music-track-indicator" />
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
