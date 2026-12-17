import React, { useState } from 'react';
import { Droplets, Plus, Sparkles, Sprout, Trash2 } from 'lucide-react';
import { UNIVERSE_ASSETS } from '../config/assets';
import { GARDEN_DECORATIONS, SEED_CATALOG } from '../config/universe';
import { useUniverse } from '../state/useUniverseStore';
import { RealmBackdrop } from '../universe/RealmBackdrop';

interface MagicGreenhouseRealmProps {
  onWaterSound?: () => void;
  onBloomSound?: (idx: number) => void;
}

export const MagicGreenhouseRealm: React.FC<MagicGreenhouseRealmProps> = ({
  onWaterSound,
  onBloomSound,
}) => {
  const {
    state,
    plantSeed,
    waterPlot,
    clearPlot,
    placeDecoration,
    removePlacedDecoration,
  } = useUniverse();

  const [selectedSeedId, setSelectedSeedId] = useState<string>(
    state.ownedSeeds[0] ?? SEED_CATALOG[0].id
  );
  const [wateringPlot, setWateringPlot] = useState<number | null>(null);

  const availableSeeds = SEED_CATALOG.filter(
    (s) => state.ownedSeeds.includes(s.id) || !s.rare
  );
  const bloomingCount = state.greenhousePlots.filter((p) => p.stage === 3).length;

  const handleWater = (idx: number) => {
    setWateringPlot(idx);
    onWaterSound?.();
    const res = waterPlot(idx);
    if (res.bloomed) onBloomSound?.(idx);
    window.setTimeout(() => setWateringPlot(null), 620);
  };

  return (
    <div className="realm-shell realm-greenhouse" dir="rtl">
      <RealmBackdrop asset={UNIVERSE_ASSETS.flowerShopConservatory} variant="warm" />
      <div className="realm-header-band">
        <div>
          <h1 className="realm-title">گلخانه جادویی</h1>
          <p className="realm-subtitle">
            بذر بکار، آب بده و منتظر شکفتن گل‌ها و کشف گونه‌های کمیاب باش — هیچ گلی اینجا هرگز پژمرده نمی‌شه
          </p>
        </div>

        <div className="greenhouse-butterfly-badge">
          <Sparkles size={15} />
          <span>{Math.max(1, bloomingCount)} پروانه جذب گلخانه شده</span>
        </div>
      </div>

      {/* Placed Decorative Garden Items Strip */}
      <div className="greenhouse-deco-bar">
        <span className="deco-bar-label">تزیینات فعال باغ:</span>
        <div className="deco-active-list">
          {state.placedDecorations.map((pl) => {
            const spec = GARDEN_DECORATIONS.find((d) => d.id === pl.decoId || d.nameFa === pl.decoId);
            return (
              <button
                key={pl.id}
                type="button"
                className="stem-pill"
                onClick={() => removePlacedDecoration(pl.id)}
                title="برداشتن تزیین"
              >
                <span className="variety-dot" style={{ background: spec?.color ?? '#D9C49A' }} />
                <span>{spec?.nameFa ?? pl.decoId}</span>
                <Trash2 size={11} />
              </button>
            );
          })}
        </div>
        <div className="deco-add-list">
          {state.unlockedDecorations.map((dec) => {
            const spec = GARDEN_DECORATIONS.find((d) => d.id === dec || d.nameFa === dec);
            const id = spec?.id ?? dec;
            const label = spec?.nameFa ?? dec;
            return (
              <button
                key={dec}
                type="button"
                className="mini-option-chip"
                onClick={() => placeDecoration(id, 20 + Math.random() * 60, 65)}
              >
                <Plus size={12} />
                <span>{label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Seed Tray Selector */}
      <div className="seed-tray" role="radiogroup" aria-label="انتخاب بذر برای کاشت">
        {availableSeeds.map((seed) => {
          const active = selectedSeedId === seed.id;
          return (
            <button
              key={seed.id}
              type="button"
              className={`variety-chip ${active ? 'is-selected' : ''} ${seed.rare ? 'is-rare' : ''}`}
              onClick={() => setSelectedSeedId(seed.id)}
            >
              <span className="variety-dot" style={{ background: seed.petalColor }} />
              <span>{seed.nameFa}</span>
              {seed.rare && <Sparkles size={11} />}
            </button>
          );
        })}
      </div>

      {/* 8 Interactive Planter Beds */}
      <div className="greenhouse-beds-grid">
        {state.greenhousePlots.map((plot) => {
          const seed = SEED_CATALOG.find((s) => s.id === plot.seedId);
          const isWatering = wateringPlot === plot.plotIndex;

          return (
            <article key={plot.plotIndex} className={`planter-bed stage-${plot.stage}`}>
              <div className="planter-visual">
                {isWatering && (
                  <div className="water-droplets-anim" aria-hidden="true">
                    💧 💧
                  </div>
                )}

                {!plot.seedId ? (
                  <div className="planter-empty-soil">
                    <span>خاک آماده کاشت</span>
                  </div>
                ) : (
                  <svg viewBox="0 0 120 120" className="planter-plant-svg">
                    {/* Terracotta soil mound */}
                    <ellipse cx="60" cy="102" rx="38" ry="10" fill="#7D6352" />

                    {/* Stage 0: Planted seed */}
                    {plot.stage === 0 && (
                      <ellipse cx="60" cy="96" rx="6" ry="4" fill="#D9C49A" />
                    )}

                    {/* Stage 1: Tender green sprout */}
                    {plot.stage >= 1 && (
                      <path
                        d={plot.stage === 1 ? 'M60 98 L60 72' : 'M60 98 Q56 70 60 44'}
                        stroke="#597A5C"
                        strokeWidth="3.2"
                        strokeLinecap="round"
                        fill="none"
                      />
                    )}
                    {plot.stage >= 1 && (
                      <>
                        <ellipse cx="51" cy="78" rx="9" ry="4.5" transform="rotate(-25 51 78)" fill="#8CA889" />
                        <ellipse cx="69" cy="75" rx="9" ry="4.5" transform="rotate(25 69 75)" fill="#8CA889" />
                      </>
                    )}

                    {/* Stage 2: Rising bud */}
                    {plot.stage === 2 && (
                      <ellipse cx="60" cy="42" rx="9" ry="13" fill={seed?.petalColor ?? '#E8B7C5'} />
                    )}

                    {/* Stage 3: Full luminous bloom */}
                    {plot.stage === 3 && (
                      <g transform="translate(60 40)">
                        {[0, 60, 120, 180, 240, 300].map((deg) => (
                          <ellipse
                            key={deg}
                            cx="0"
                            cy="-12"
                            rx="10"
                            ry="15"
                            fill={seed?.petalColor ?? '#E8B7C5'}
                            fillOpacity="0.92"
                            stroke="rgba(255,255,255,0.5)"
                            strokeWidth="1"
                            transform={`rotate(${deg})`}
                          />
                        ))}
                        <circle cx="0" cy="0" r="6" fill={seed?.centerColor ?? '#DFB658'} />
                        {plot.rareDiscovered && (
                          <circle cx="0" cy="0" r="26" fill="none" stroke="#ECDAB6" strokeDasharray="3 4" />
                        )}
                      </g>
                    )}
                  </svg>
                )}
              </div>

              <div className="planter-info">
                <strong>
                  {!plot.seedId
                    ? `گلدان ${plot.plotIndex + 1}`
                    : plot.stage === 3
                      ? plot.bloomName || seed?.nameFa.replace('بذر ', '')
                      : seed?.nameFa.replace('بذر ', '')}
                </strong>
                <span className="planter-stage-label">
                  {!plot.seedId
                    ? 'خالی'
                    : plot.stage === 0
                      ? 'بذر کاشته شد'
                      : plot.stage === 1
                        ? 'جوانه زده'
                        : plot.stage === 2
                          ? 'غنچه آماده شکفتن'
                          : plot.rareDiscovered
                            ? '✨ شکوفه کمیاب'
                            : 'کاملاً شکفته'}
                </span>
              </div>

              <div className="planter-actions">
                {!plot.seedId ? (
                  <button
                    type="button"
                    className="universe-gold-btn"
                    onClick={() => plantSeed(plot.plotIndex, selectedSeedId)}
                  >
                    <Sprout size={14} />
                    <span>کاشت بذر</span>
                  </button>
                ) : plot.stage < 3 ? (
                  <button
                    type="button"
                    className="universe-gold-btn"
                    onClick={() => handleWater(plot.plotIndex)}
                  >
                    <Droplets size={14} />
                    <span>آبیاری ({plot.waterCount}/۳)</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    className="universe-soft-btn"
                    onClick={() => clearPlot(plot.plotIndex)}
                  >
                    <span>کاشت بذر جدید</span>
                  </button>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
};
export default MagicGreenhouseRealm;
