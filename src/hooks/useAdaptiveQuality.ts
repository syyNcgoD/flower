import { useEffect, useMemo, useState } from 'react';

export type QualityTier = 'high' | 'medium' | 'low';

export interface AdaptiveQualityConfig {
  tier: QualityTier;
  isMobile: boolean;
  dpr: [number, number];
  pollenCount: number;
  petalCount: number;
  grassCount: number;
  shadows: boolean;
  antialias: boolean;
  viewportWidth: number;
  viewportHeight: number;
  aspect: number;
}

export function useAdaptiveQuality(): AdaptiveQualityConfig {
  const [size, setSize] = useState(() => ({
    width: typeof window !== 'undefined' ? window.innerWidth : 1440,
    height: typeof window !== 'undefined' ? window.innerHeight : 900,
  }));

  useEffect(() => {
    const onResize = () => {
      setSize({
        width: window.innerWidth,
        height: window.innerHeight,
      });
    };
    window.addEventListener('resize', onResize, { passive: true });
    return () => window.removeEventListener('resize', onResize);
  }, []);

  return useMemo(() => {
    const isMobile = size.width < 820;
    const cores = typeof navigator !== 'undefined' ? navigator.hardwareConcurrency || 4 : 4;
    const mem =
      typeof navigator !== 'undefined' && 'deviceMemory' in navigator
        ? (navigator as Navigator & { deviceMemory?: number }).deviceMemory || 4
        : 4;

    let tier: QualityTier = 'high';
    if (isMobile) {
      tier = cores <= 4 || mem <= 3 ? 'low' : 'medium';
    } else if (cores <= 4 || mem <= 4) {
      tier = 'medium';
    }

    const dpr: [number, number] =
      tier === 'high' ? [1, 2] : tier === 'medium' ? [1, 1.5] : [1, 1.25];

    return {
      tier,
      isMobile,
      dpr,
      pollenCount: tier === 'high' ? 140 : tier === 'medium' ? 85 : 50,
      petalCount: tier === 'high' ? 32 : tier === 'medium' ? 20 : 14,
      grassCount: tier === 'high' ? 260 : tier === 'medium' ? 150 : 90,
      shadows: tier !== 'low',
      antialias: true,
      viewportWidth: size.width,
      viewportHeight: size.height,
      aspect: size.width / Math.max(1, size.height),
    };
  }, [size.width, size.height]);
}
