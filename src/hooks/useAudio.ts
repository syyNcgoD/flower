import { useCallback, useEffect, useRef, useState } from 'react';

export interface GardenAudioApi {
  enabled: boolean;
  toggle: () => void;
  playBloomChime: (index?: number) => void;
  playSparkle: () => void;
  playPaperOpen: () => void;
  playRibbonSwish: () => void;
  playSoftTransition: () => void;
}

// D major pentatonic frequencies for peaceful, non-melodramatic botanical chimes
const PENTATONIC_HZ = [293.66, 329.63, 369.99, 440.0, 493.88, 587.33, 659.25, 739.99];

export function useAudio(): GardenAudioApi {
  const [enabled, setEnabled] = useState(false);
  const ctxRef = useRef<AudioContext | null>(null);
  const masterGainRef = useRef<GainNode | null>(null);
  const windSourceRef = useRef<AudioBufferSourceNode | null>(null);
  const ambientTimerRef = useRef<number | null>(null);

  const ensureContext = useCallback(() => {
    if (ctxRef.current) return ctxRef.current;
    const AudioCtx =
      window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;

    const ctx = new AudioCtx();
    const master = ctx.createGain();
    master.gain.setValueAtTime(0.0001, ctx.currentTime);
    master.connect(ctx.destination);

    ctxRef.current = ctx;
    masterGainRef.current = master;

    // Gentle synthesized breeze (softly low-pass filtered pink noise with slow LFO)
    const bufferSize = ctx.sampleRate * 4;
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.1538520;
      b3 = 0.86650 * b3 + white * 0.3104856;
      b4 = 0.55000 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.0168980;
      data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.035;
      b6 = white * 0.115926;
    }

    const wind = ctx.createBufferSource();
    wind.buffer = noiseBuffer;
    wind.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(420, ctx.currentTime);
    filter.Q.setValueAtTime(0.85, ctx.currentTime);

    const lfo = ctx.createOscillator();
    lfo.frequency.setValueAtTime(0.11, ctx.currentTime);
    const lfoGain = ctx.createGain();
    lfoGain.gain.setValueAtTime(160, ctx.currentTime);
    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);
    lfo.start();

    const windGain = ctx.createGain();
    windGain.gain.setValueAtTime(0.16, ctx.currentTime);

    wind.connect(filter);
    filter.connect(windGain);
    windGain.connect(master);
    wind.start();
    windSourceRef.current = wind;

    return ctx;
  }, []);

  const scheduleAmbientNote = useCallback(() => {
    const ctx = ctxRef.current;
    const master = masterGainRef.current;
    if (!ctx || !master || ctx.state !== 'running') return;

    const now = ctx.currentTime;
    const freq = PENTATONIC_HZ[Math.floor(Math.random() * PENTATONIC_HZ.length)];
    const osc = ctx.createOscillator();
    const sub = ctx.createOscillator();
    const env = ctx.createGain();

    osc.type = 'sine';
    sub.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now);
    sub.frequency.setValueAtTime(freq * 2, now);

    const subGain = ctx.createGain();
    subGain.gain.setValueAtTime(0.08, now);

    env.gain.setValueAtTime(0.0001, now);
    env.gain.exponentialRampToValueAtTime(0.065, now + 0.35);
    env.gain.exponentialRampToValueAtTime(0.0001, now + 3.6);

    osc.connect(env);
    sub.connect(subGain);
    subGain.connect(env);
    env.connect(master);

    osc.start(now);
    sub.start(now);
    osc.stop(now + 3.8);
    sub.stop(now + 3.8);
  }, []);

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
    masterGainRef.current.gain.setTargetAtTime(0.55, ctx.currentTime, 0.45);

    scheduleAmbientNote();
    ambientTimerRef.current = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        scheduleAmbientNote();
      }
    }, 4600);

    return () => {
      if (ambientTimerRef.current !== null) {
        window.clearInterval(ambientTimerRef.current);
        ambientTimerRef.current = null;
      }
    };
  }, [enabled, ensureContext, scheduleAmbientNote]);

  // Pause audio cleanly if tab is hidden
  useEffect(() => {
    const onVis = () => {
      const ctx = ctxRef.current;
      if (!ctx || !enabled) return;
      if (document.hidden) {
        ctx.suspend().catch(() => {});
      } else {
        ctx.resume().catch(() => {});
      }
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

  const toggle = useCallback(() => {
    setEnabled((prev) => !prev);
  }, []);

  const playBloomChime = useCallback(
    (index = 0) => {
      if (!enabled) return;
      const ctx = ctxRef.current;
      const master = masterGainRef.current;
      if (!ctx || !master) return;
      const now = ctx.currentTime;
      const baseFreq = PENTATONIC_HZ[index % PENTATONIC_HZ.length];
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
    [enabled]
  );

  const playSparkle = useCallback(() => {
    if (!enabled) return;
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
  }, [enabled]);

  const playPaperOpen = useCallback(() => {
    if (!enabled) return;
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
  }, [enabled]);

  const playRibbonSwish = useCallback(() => {
    if (!enabled) return;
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
  }, [enabled]);

  const playSoftTransition = useCallback(() => {
    if (!enabled) return;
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
  }, [enabled]);

  return {
    enabled,
    toggle,
    playBloomChime,
    playSparkle,
    playPaperOpen,
    playRibbonSwish,
    playSoftTransition,
  };
}
