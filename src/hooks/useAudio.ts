import { useCallback, useEffect, useRef, useState } from 'react';
import { MusicTrackId } from '../config/universe';

export interface GardenAudioApi {
  enabled: boolean;
  muted: boolean;
  track: MusicTrackId;
  volume: number;
  toggle: () => void;
  play: () => void;
  pause: () => void;
  toggleMute: () => void;
  setTrack: (track: MusicTrackId) => void;
  setVolume: (vol: number) => void;
  playBloomChime: (index?: number) => void;
  playSparkle: () => void;
  playPaperOpen: () => void;
  playRibbonSwish: () => void;
  playSoftTransition: () => void;
  playWaterDrop: () => void;
}

const PENTATONIC_D = [293.66, 329.63, 369.99, 440.0, 493.88, 587.33, 659.25, 739.99];
const NIGHT_CHORDS = [220.0, 261.63, 329.63, 392.0, 493.88, 587.33];

/**
 * 100% original Web Audio API procedural soundscape & Magical Music Box engine.
 * Muted/stopped by default; never autoplays without explicit user gesture.
 */
export function useAudio(): GardenAudioApi {
  const [enabled, setEnabled] = useState(false);
  const [muted, setMuted] = useState(false);
  const [track, setTrack] = useState<MusicTrackId>('piano');
  const [volume, setVolumeState] = useState(0.55);

  const ctxRef = useRef<AudioContext | null>(null);
  const masterGainRef = useRef<GainNode | null>(null);
  const ambientNoiseGainRef = useRef<GainNode | null>(null);
  const ambientFilterRef = useRef<BiquadFilterNode | null>(null);
  const windSourceRef = useRef<AudioBufferSourceNode | null>(null);
  const ambientTimerRef = useRef<number | null>(null);
  const stepRef = useRef(0);

  const ensureContext = useCallback(() => {
    if (ctxRef.current) return ctxRef.current;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;

    const ctx = new AudioCtx();
    const master = ctx.createGain();
    master.gain.setValueAtTime(0.0001, ctx.currentTime);
    master.connect(ctx.destination);

    ctxRef.current = ctx;
    masterGainRef.current = master;

    // Synthesize smooth stereo-like pink noise buffer for wind, rain, forest, and stream layers
    const bufferSize = ctx.sampleRate * 4;
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    let b0 = 0,
      b1 = 0,
      b2 = 0,
      b3 = 0,
      b4 = 0,
      b5 = 0,
      b6 = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.969 * b2 + white * 0.153852;
      b3 = 0.8665 * b3 + white * 0.3104856;
      b4 = 0.55 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.016898;
      data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.045;
      b6 = white * 0.115926;
    }

    const wind = ctx.createBufferSource();
    wind.buffer = noiseBuffer;
    wind.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(480, ctx.currentTime);
    filter.Q.setValueAtTime(0.75, ctx.currentTime);

    const lfo = ctx.createOscillator();
    lfo.frequency.setValueAtTime(0.11, ctx.currentTime);
    const lfoGain = ctx.createGain();
    lfoGain.gain.setValueAtTime(140, ctx.currentTime);
    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);
    lfo.start();

    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(0.14, ctx.currentTime);

    wind.connect(filter);
    filter.connect(noiseGain);
    noiseGain.connect(master);
    wind.start();

    windSourceRef.current = wind;
    ambientFilterRef.current = filter;
    ambientNoiseGainRef.current = noiseGain;

    return ctx;
  }, []);

  const scheduleTrackNote = useCallback((currentTrack: MusicTrackId) => {
    const ctx = ctxRef.current;
    const master = masterGainRef.current;
    if (!ctx || !master || ctx.state !== 'running') return;
    const now = ctx.currentTime;
    const idx = stepRef.current++;

    if (currentTrack === 'piano') {
      // Gentle felt-piano arpeggio motif
      const pattern = [0, 2, 4, 6, 4, 3, 5, 2];
      const freq = PENTATONIC_D[pattern[idx % pattern.length]];
      const osc = ctx.createOscillator();
      const overtone = ctx.createOscillator();
      const env = ctx.createGain();

      osc.type = 'triangle';
      overtone.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      overtone.frequency.setValueAtTime(freq * 2, now);

      const ovGain = ctx.createGain();
      ovGain.gain.setValueAtTime(0.12, now);

      env.gain.setValueAtTime(0.0001, now);
      env.gain.exponentialRampToValueAtTime(0.09, now + 0.045);
      env.gain.exponentialRampToValueAtTime(0.0001, now + 2.8);

      osc.connect(env);
      overtone.connect(ovGain);
      ovGain.connect(env);
      env.connect(master);
      osc.start(now);
      overtone.start(now);
      osc.stop(now + 2.95);
      overtone.stop(now + 2.95);
    } else if (currentTrack === 'rain') {
      // Occasional soft glassy raindrop plink over rain layer
      if (Math.random() > 0.3) {
        const freq = 740 + Math.random() * 680;
        const osc = ctx.createOscillator();
        const env = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now);
        osc.frequency.exponentialRampToValueAtTime(freq * 0.78, now + 0.14);
        env.gain.setValueAtTime(0.0001, now);
        env.gain.exponentialRampToValueAtTime(0.035, now + 0.015);
        env.gain.exponentialRampToValueAtTime(0.0001, now + 0.25);
        osc.connect(env);
        env.connect(master);
        osc.start(now);
        osc.stop(now + 0.28);
      }
    } else if (currentTrack === 'forest') {
      // Gentle airy woodwind / soft harmonic bird chirp
      if (idx % 2 === 0) {
        const base = 523.25 + (idx % 3) * 65;
        const osc = ctx.createOscillator();
        const env = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(base, now);
        osc.frequency.exponentialRampToValueAtTime(base * 1.18, now + 0.22);
        env.gain.setValueAtTime(0.0001, now);
        env.gain.exponentialRampToValueAtTime(0.04, now + 0.08);
        env.gain.exponentialRampToValueAtTime(0.0001, now + 0.9);
        osc.connect(env);
        env.connect(master);
        osc.start(now);
        osc.stop(now + 0.95);
      }
    } else if (currentTrack === 'night') {
      // Dreamy low harmonic pad + soft starlight bell
      const freq = NIGHT_CHORDS[idx % NIGHT_CHORDS.length];
      const osc = ctx.createOscillator();
      const bell = ctx.createOscillator();
      const env = ctx.createGain();
      const bellEnv = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq * 0.5, now);
      env.gain.setValueAtTime(0.0001, now);
      env.gain.exponentialRampToValueAtTime(0.06, now + 0.8);
      env.gain.exponentialRampToValueAtTime(0.0001, now + 4.4);

      bell.type = 'sine';
      bell.frequency.setValueAtTime(freq * 2, now + 0.15);
      bellEnv.gain.setValueAtTime(0.0001, now + 0.15);
      bellEnv.gain.exponentialRampToValueAtTime(0.032, now + 0.2);
      bellEnv.gain.exponentialRampToValueAtTime(0.0001, now + 2.2);

      osc.connect(env);
      bell.connect(bellEnv);
      env.connect(master);
      bellEnv.connect(master);
      osc.start(now);
      bell.start(now + 0.15);
      osc.stop(now + 4.5);
      bell.stop(now + 2.3);
    } else {
      // Nature stream + gentle bamboo wind chime
      const freq = PENTATONIC_D[(idx * 2) % PENTATONIC_D.length];
      const osc = ctx.createOscillator();
      const env = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      env.gain.setValueAtTime(0.0001, now);
      env.gain.exponentialRampToValueAtTime(0.048, now + 0.05);
      env.gain.exponentialRampToValueAtTime(0.0001, now + 1.9);
      osc.connect(env);
      env.connect(master);
      osc.start(now);
      osc.stop(now + 2.0);
    }
  }, []);

  // Update noise filter character & cadence per track
  useEffect(() => {
    const ctx = ctxRef.current;
    const filter = ambientFilterRef.current;
    const noiseGain = ambientNoiseGainRef.current;
    if (!ctx || !filter || !noiseGain) return;

    const now = ctx.currentTime;
    if (track === 'rain') {
      filter.type = 'lowpass';
      filter.frequency.setTargetAtTime(1650, now, 0.4);
      noiseGain.gain.setTargetAtTime(0.42, now, 0.4);
    } else if (track === 'forest') {
      filter.type = 'bandpass';
      filter.frequency.setTargetAtTime(560, now, 0.4);
      noiseGain.gain.setTargetAtTime(0.24, now, 0.4);
    } else if (track === 'nature') {
      filter.type = 'bandpass';
      filter.frequency.setTargetAtTime(860, now, 0.4);
      noiseGain.gain.setTargetAtTime(0.28, now, 0.4);
    } else if (track === 'night') {
      filter.type = 'lowpass';
      filter.frequency.setTargetAtTime(340, now, 0.4);
      noiseGain.gain.setTargetAtTime(0.09, now, 0.4);
    } else {
      filter.type = 'bandpass';
      filter.frequency.setTargetAtTime(420, now, 0.4);
      noiseGain.gain.setTargetAtTime(0.11, now, 0.4);
    }
  }, [track, enabled]);

  useEffect(() => {
    if (!enabled) {
      if (ambientTimerRef.current !== null) {
        window.clearInterval(ambientTimerRef.current);
        ambientTimerRef.current = null;
      }
      if (ctxRef.current && masterGainRef.current) {
        masterGainRef.current.gain.setTargetAtTime(0.0001, ctxRef.current.currentTime, 0.25);
      }
      return;
    }

    const ctx = ensureContext();
    if (!ctx || !masterGainRef.current) return;

    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    const targetGain = muted ? 0.0001 : Math.max(0.02, volume);
    masterGainRef.current.gain.setTargetAtTime(targetGain, ctx.currentTime, 0.35);

    const intervalMs =
      track === 'piano' ? 1650 : track === 'rain' ? 950 : track === 'night' ? 3200 : 2400;

    scheduleTrackNote(track);
    ambientTimerRef.current = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        scheduleTrackNote(track);
      }
    }, intervalMs);

    return () => {
      if (ambientTimerRef.current !== null) {
        window.clearInterval(ambientTimerRef.current);
        ambientTimerRef.current = null;
      }
    };
  }, [enabled, muted, volume, track, ensureContext, scheduleTrackNote]);

  useEffect(() => {
    const onVis = () => {
      const ctx = ctxRef.current;
      if (!ctx || !enabled) return;
      if (document.hidden) ctx.suspend().catch(() => {});
      else ctx.resume().catch(() => {});
    };
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, [enabled]);

  useEffect(() => {
    return () => {
      if (ambientTimerRef.current !== null) window.clearInterval(ambientTimerRef.current);
      try {
        windSourceRef.current?.stop();
        ctxRef.current?.close();
      } catch {
        // Ignore cleanup errors
      }
    };
  }, []);

  const toggle = useCallback(() => setEnabled((prev) => !prev), []);
  const play = useCallback(() => {
    setMuted(false);
    setEnabled(true);
  }, []);
  const pause = useCallback(() => setEnabled(false), []);
  const toggleMute = useCallback(() => setMuted((m) => !m), []);
  const setVolume = useCallback((v: number) => {
    const clamped = Math.max(0, Math.min(1, v));
    setVolumeState(clamped);
    if (clamped > 0 && muted) setMuted(false);
  }, [muted]);

  const playBloomChime = useCallback(
    (index = 0) => {
      if (!enabled || muted) return;
      const ctx = ctxRef.current;
      const master = masterGainRef.current;
      if (!ctx || !master) return;
      const now = ctx.currentTime;
      const baseFreq = PENTATONIC_D[index % PENTATONIC_D.length];
      [baseFreq, baseFreq * 1.25, baseFreq * 1.5].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const env = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + i * 0.085);
        env.gain.setValueAtTime(0.0001, now + i * 0.085);
        env.gain.exponentialRampToValueAtTime(0.095 / (i + 1), now + i * 0.085 + 0.04);
        env.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.085 + 1.65);
        osc.connect(env);
        env.connect(master);
        osc.start(now + i * 0.085);
        osc.stop(now + i * 0.085 + 1.75);
      });
    },
    [enabled, muted]
  );

  const playSparkle = useCallback(() => {
    if (!enabled || muted) return;
    const ctx = ctxRef.current;
    const master = masterGainRef.current;
    if (!ctx || !master) return;
    const now = ctx.currentTime;
    [587.33, 739.99, 880.0, 1174.66].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const env = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + i * 0.06);
      env.gain.setValueAtTime(0.0001, now + i * 0.06);
      env.gain.exponentialRampToValueAtTime(0.06, now + i * 0.06 + 0.03);
      env.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.06 + 0.9);
      osc.connect(env);
      env.connect(master);
      osc.start(now + i * 0.06);
      osc.stop(now + i * 0.06 + 0.95);
    });
  }, [enabled, muted]);

  const playPaperOpen = useCallback(() => {
    if (!enabled || muted) return;
    const ctx = ctxRef.current;
    const master = masterGainRef.current;
    if (!ctx || !master) return;
    const now = ctx.currentTime;
    const len = Math.floor(ctx.sampleRate * 0.55);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      const t = i / len;
      const env = Math.sin(t * Math.PI) * Math.pow(1 - t, 0.7);
      data[i] = (Math.random() * 2 - 1) * env * 0.35;
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1650, now);
    filter.frequency.exponentialRampToValueAtTime(980, now + 0.5);
    filter.Q.setValueAtTime(1.4, now);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.24, now);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(master);
    src.start(now);
  }, [enabled, muted]);

  const playRibbonSwish = useCallback(() => {
    if (!enabled || muted) return;
    const ctx = ctxRef.current;
    const master = masterGainRef.current;
    if (!ctx || !master) return;
    const now = ctx.currentTime;
    const len = Math.floor(ctx.sampleRate * 0.28);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      const t = i / len;
      data[i] = (Math.random() * 2 - 1) * Math.sin(t * Math.PI) * 0.18;
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const filter = ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.setValueAtTime(1800, now);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.14, now);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(master);
    src.start(now);
  }, [enabled, muted]);

  const playSoftTransition = useCallback(() => {
    if (!enabled || muted) return;
    const ctx = ctxRef.current;
    const master = masterGainRef.current;
    if (!ctx || !master) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const env = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(369.99, now);
    osc.frequency.exponentialRampToValueAtTime(440.0, now + 0.8);
    env.gain.setValueAtTime(0.0001, now);
    env.gain.exponentialRampToValueAtTime(0.055, now + 0.2);
    env.gain.exponentialRampToValueAtTime(0.0001, now + 1.3);
    osc.connect(env);
    env.connect(master);
    osc.start(now);
    osc.stop(now + 1.35);
  }, [enabled, muted]);

  const playWaterDrop = useCallback(() => {
    if (!enabled || muted) return;
    const ctx = ctxRef.current;
    const master = masterGainRef.current;
    if (!ctx || !master) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const env = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(980, now + 0.12);
    env.gain.setValueAtTime(0.0001, now);
    env.gain.exponentialRampToValueAtTime(0.08, now + 0.02);
    env.gain.exponentialRampToValueAtTime(0.0001, now + 0.28);
    osc.connect(env);
    env.connect(master);
    osc.start(now);
    osc.stop(now + 0.3);
  }, [enabled, muted]);

  return {
    enabled,
    muted,
    track,
    volume,
    toggle,
    play,
    pause,
    toggleMute,
    setTrack,
    setVolume,
    playBloomChime,
    playSparkle,
    playPaperOpen,
    playRibbonSwish,
    playSoftTransition,
    playWaterDrop,
  };
}
