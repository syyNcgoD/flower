import React, { useEffect, useState } from 'react';
import { ResponsiveArtworkAsset } from '../config/assets';
import { useUniverse } from '../state/useUniverseStore';

interface RealmBackdropProps {
  asset: ResponsiveArtworkAsset;
  variant?: 'warm' | 'light' | 'dark' | 'sky';
  eager?: boolean;
  parallax?: boolean;
}

/**
 * Full-bleed responsive artwork backdrop shared across Universe 2.0 realms:
 * - Serves lightweight mobile WebP variants under 768px and desktop WebP above
 * - Applies gentle desktop mouse parallax (respecting prefers-reduced-motion)
 * - Responds subtly to active season & day/sunset/night atmosphere
 * - Gracefully hides the <img> element if an asset ever fails to load
 */
export const RealmBackdrop: React.FC<RealmBackdropProps> = ({
  asset,
  variant = 'warm',
  eager = false,
  parallax = true,
}) => {
  const { state } = useUniverse();
  const [hidden, setHidden] = useState(false);
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  useEffect(() => {
    if (!parallax) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (window.innerWidth < 768) return;

    const onMove = (e: PointerEvent) => {
      const nx = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * -14;
      const ny = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * -10;
      setOffset({ x: nx, y: ny });
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, [parallax]);

  return (
    <div
      className={`realm-artwork-backdrop is-${variant} season-${state.season} time-${state.timeMode}`}
      aria-hidden="true"
    >
      {!hidden && (
        <picture>
          <source media="(max-width: 768px)" srcSet={asset.mobile} type="image/webp" />
          <img
            src={asset.desktop}
            alt=""
            className="realm-artwork-img"
            loading={eager ? 'eager' : 'lazy'}
            decoding="async"
            onError={() => setHidden(true)}
            style={
              parallax
                ? { transform: `translate3d(${offset.x.toFixed(1)}px, ${offset.y.toFixed(1)}px, 0) scale(1.045)` }
                : undefined
            }
          />
        </picture>
      )}
      <div className="realm-artwork-scrim" />
    </div>
  );
};
