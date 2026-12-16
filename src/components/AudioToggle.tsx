import React from 'react';
import { Moon, Sun, Volume2, VolumeX } from 'lucide-react';
import { AtmosphereMode, EXPERIENCE_CONFIG } from '../config/experience';

interface TopControlsProps {
  audioEnabled: boolean;
  onToggleAudio: () => void;
  atmosphere: AtmosphereMode;
  onToggleAtmosphere: () => void;
}

export const AudioToggle: React.FC<TopControlsProps> = ({
  audioEnabled,
  onToggleAudio,
  atmosphere,
  onToggleAtmosphere,
}) => {
  const isEvening = atmosphere === 'evening';

  return (
    <div className="top-controls" dir="ltr">
      <button
        type="button"
        className="icon-control-btn"
        onClick={onToggleAtmosphere}
        aria-label={isEvening ? EXPERIENCE_CONFIG.easterEggs.dayLabel : EXPERIENCE_CONFIG.easterEggs.eveningLabel}
        title={isEvening ? EXPERIENCE_CONFIG.easterEggs.dayLabel : EXPERIENCE_CONFIG.easterEggs.eveningLabel}
      >
        {isEvening ? <Sun size={17} strokeWidth={1.6} /> : <Moon size={17} strokeWidth={1.6} />}
      </button>

      <button
        type="button"
        className={`icon-control-btn ${audioEnabled ? 'is-active' : ''}`}
        onClick={onToggleAudio}
        aria-label={audioEnabled ? EXPERIENCE_CONFIG.ui.soundOn : EXPERIENCE_CONFIG.ui.soundOff}
        aria-pressed={audioEnabled}
        title={audioEnabled ? EXPERIENCE_CONFIG.ui.soundOn : EXPERIENCE_CONFIG.ui.soundOff}
      >
        {audioEnabled ? <Volume2 size={17} strokeWidth={1.6} /> : <VolumeX size={17} strokeWidth={1.6} />}
      </button>
    </div>
  );
};
