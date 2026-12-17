import React, { useMemo, useState } from 'react';
import { Check, Download, KeyRound, Plus, RotateCcw, Save, Sparkles, Trash2 } from 'lucide-react';
import { UNIVERSE_ASSETS } from '../config/assets';
import {
  FLOWER_SHOP_CATALOG,
  SHOP_ACCESSORIES,
  SHOP_RIBBONS,
  SHOP_WRAPS,
  ShopFlowerVariety,
} from '../config/universe';
import { useUniverse } from '../state/useUniverseStore';
import { RealmBackdrop } from '../universe/RealmBackdrop';

interface FlowerShopRealmProps {
  onFlowerAddSound?: (idx: number) => void;
  onSparkleSound?: () => void;
}

interface BouquetSlot {
  uid: string;
  varietyId: string;
  color: string;
}

function renderCustomBouquetPng(
  flowers: BouquetSlot[],
  wrapId: string,
  ribbonId: string,
  accessories: string[],
  message: string
) {
  const canvas = document.createElement('canvas');
  canvas.width = 1200;
  canvas.height = 1600;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const wrap = SHOP_WRAPS.find((w) => w.id === wrapId) ?? SHOP_WRAPS[0];
  const ribbon = SHOP_RIBBONS.find((r) => r.id === ribbonId) ?? SHOP_RIBBONS[0];

  // Warm ivory atelier backdrop
  const bg = ctx.createLinearGradient(0, 0, 1200, 1600);
  bg.addColorStop(0, '#FFFDF9');
  bg.addColorStop(0.55, '#FAF2E6');
  bg.addColorStop(1, '#EFE2D0');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1200, 1600);

  ctx.strokeStyle = '#D9C49A';
  ctx.lineWidth = 2.4;
  ctx.strokeRect(54, 54, 1092, 1492);

  const cx = 600;
  const cy = 690;

  // Back wrap triangle
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(cx - 230, cy - 40);
  ctx.lineTo(cx, cy - 290);
  ctx.lineTo(cx + 230, cy - 40);
  ctx.lineTo(cx + 42, cy + 340);
  ctx.lineTo(cx - 42, cy + 340);
  ctx.closePath();
  ctx.fillStyle = wrap.color;
  ctx.fill();
  ctx.strokeStyle = wrap.border;
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.restore();

  // Eucalyptus accessory sprigs
  if (accessories.includes('eucalyptus-sprig')) {
    [-1, 1].forEach((side) => {
      ctx.save();
      ctx.strokeStyle = '#6B886C';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(cx, cy + 120);
      ctx.quadraticCurveTo(cx + side * 160, cy - 80, cx + side * 260, cy - 240);
      ctx.stroke();
      for (let i = 1; i <= 6; i++) {
        const t = i / 7;
        const lx = cx + side * t * 240;
        const ly = cy + 120 - t * 340;
        ctx.fillStyle = 'rgba(168, 185, 160, 0.85)';
        ctx.beginPath();
        ctx.ellipse(lx + side * 18, ly, 20, 13, side * 0.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    });
  }

  // Draw stems & flowers in curated dome positions
  const count = Math.max(1, flowers.length);
  flowers.forEach((slot, idx) => {
    const angle = count === 1 ? 0 : ((idx / (count - 1)) - 0.5) * 1.45;
    const tier = idx % 3;
    const fx = cx + Math.sin(angle) * (135 + tier * 38);
    const fy = cy - 95 - Math.cos(angle) * (95 - tier * 24) + (idx % 2) * 28;

    ctx.strokeStyle = '#567259';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(cx, cy + 130);
    ctx.quadraticCurveTo((cx + fx) * 0.5, cy + 10, fx, fy);
    ctx.stroke();

    // Painterly multi-petal blossom
    ctx.save();
    ctx.translate(fx, fy);
    const petalCount = 7;
    for (let p = 0; p < petalCount; p++) {
      ctx.save();
      ctx.rotate((p / petalCount) * Math.PI * 2);
      ctx.fillStyle = slot.color;
      ctx.globalAlpha = 0.88;
      ctx.beginPath();
      ctx.ellipse(0, -24, 22, 32, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.42)';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.restore();
    }
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#E6C267';
    ctx.beginPath();
    ctx.arc(0, 0, 11, 0, Math.PI * 2);
    ctx.fill();

    if (accessories.includes('pearls')) {
      ctx.fillStyle = '#FFFDF9';
      ctx.beginPath();
      ctx.arc(22, -16, 5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  });

  // Front wrap fold
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(cx - 175, cy + 35);
  ctx.lineTo(cx, cy + 95);
  ctx.lineTo(cx + 175, cy + 35);
  ctx.lineTo(cx + 42, cy + 340);
  ctx.lineTo(cx - 42, cy + 340);
  ctx.closePath();
  ctx.fillStyle = wrap.color;
  ctx.fill();
  ctx.strokeStyle = wrap.border;
  ctx.lineWidth = 3;
  ctx.stroke();

  // Silk ribbon band & bow
  ctx.fillStyle = ribbon.color;
  ctx.fillRect(cx - 64, cy + 195, 128, 22);
  ctx.beginPath();
  ctx.ellipse(cx - 40, cy + 206, 40, 17, -0.22, 0, Math.PI * 2);
  ctx.ellipse(cx + 40, cy + 206, 40, 17, 0.22, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  if (accessories.includes('gold-butterfly')) {
    ctx.save();
    ctx.translate(cx + 175, cy - 210);
    ctx.fillStyle = 'rgba(217, 196, 154, 0.9)';
    ctx.beginPath();
    ctx.ellipse(-15, -6, 18, 11, -0.35, 0, Math.PI * 2);
    ctx.ellipse(15, -6, 18, 11, 0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Personal message card at bottom
  ctx.direction = 'rtl';
  ctx.textAlign = 'center';
  ctx.fillStyle = '#34483C';
  ctx.font = '400 44px "Vazirmatn", Tahoma, sans-serif';
  ctx.fillText('دسته‌گل اختصاصی آتنا', cx, 1190);

  if (message.trim()) {
    ctx.font = '300 32px "Vazirmatn", Tahoma, sans-serif';
    ctx.fillStyle = '#53685A';
    ctx.fillText(message.trim().slice(0, 68), cx, 1275);
  }

  ctx.direction = 'ltr';
  ctx.font = 'italic 24px Georgia, serif';
  ctx.fillStyle = 'rgba(52, 72, 60, 0.55)';
  ctx.fillText("Atena's Universe 2.0 — Boutique Florist", cx, 1445);

  const a = document.createElement('a');
  a.href = canvas.toDataURL('image/png');
  a.download = 'atena-custom-bouquet.png';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}

export const FlowerShopRealm: React.FC<FlowerShopRealmProps> = ({
  onFlowerAddSound,
  onSparkleSound,
}) => {
  const { state, saveBouquet, collectKey } = useUniverse();

  const [selectedVariety, setSelectedVariety] = useState<ShopFlowerVariety>(FLOWER_SHOP_CATALOG[0]);
  const [selectedSwatch, setSelectedSwatch] = useState<string>(FLOWER_SHOP_CATALOG[0].defaultColor);
  const [bouquetFlowers, setBouquetFlowers] = useState<BouquetSlot[]>([
    { uid: 'init-1', varietyId: 'english-rose', color: '#E8A5B8' },
    { uid: 'init-2', varietyId: 'blush-peony', color: '#F1C1D1' },
    { uid: 'init-3', varietyId: 'dutch-tulip', color: '#FFF7EE' },
    { uid: 'init-4', varietyId: 'french-lavender', color: '#B8A6DF' },
    { uid: 'init-5', varietyId: 'golden-daisy', color: '#FFFDF8' },
  ]);
  const [wrapId, setWrapId] = useState<string>(SHOP_WRAPS[0].id);
  const [ribbonId, setRibbonId] = useState<string>(SHOP_RIBBONS[0].id);
  const [accessories, setAccessories] = useState<string[]>(['eucalyptus-sprig', 'hand-card']);
  const [personalMessage, setPersonalMessage] = useState('یک دسته‌گل برای حالِ خوب امروزت');

  const keyFound = state.collectedKeys.includes('key-flower-shop');
  const currentWrap = useMemo(() => SHOP_WRAPS.find((w) => w.id === wrapId) ?? SHOP_WRAPS[0], [wrapId]);
  const currentRibbon = useMemo(
    () => SHOP_RIBBONS.find((r) => r.id === ribbonId) ?? SHOP_RIBBONS[0],
    [ribbonId]
  );

  const handleSelectVariety = (v: ShopFlowerVariety) => {
    setSelectedVariety(v);
    setSelectedSwatch(v.defaultColor);
  };

  const handleAddFlower = () => {
    if (bouquetFlowers.length >= 15) return;
    setBouquetFlowers((prev) => [
      ...prev,
      {
        uid: `fl-${Date.now()}-${Math.random()}`,
        varietyId: selectedVariety.id,
        color: selectedSwatch,
      },
    ]);
    onFlowerAddSound?.(bouquetFlowers.length);
  };

  const toggleAccessory = (id: string) => {
    setAccessories((prev) => (prev.includes(id) ? prev.filter((a) => a !== id) : [...prev, id]));
  };

  return (
    <div className="realm-shell realm-flower-shop" dir="rtl">
      <RealmBackdrop asset={UNIVERSE_ASSETS.flowerShopConservatory} variant="warm" eager />
      <div className="realm-header-band">
        <div>
          <h1 className="realm-title">گل‌فروشی آتنا</h1>
          <p className="realm-subtitle">
            از بین ۱۶ نوع گل انتخاب کن، رنگ‌ها و کاغذ پیچیدن رو بچین و دسته‌گل اختصاصیت رو بساز
          </p>
        </div>

        {!keyFound && (
          <button
            type="button"
            className="hidden-key-btn"
            onClick={() => {
              onSparkleSound?.();
              collectKey('key-flower-shop');
            }}
            title="کلید طلایی روی قفسه گل‌فروشی"
            aria-label="برداشتن کلید طلایی گل‌فروشی"
          >
            <KeyRound size={15} />
            <span>کلید پنهان</span>
          </button>
        )}
      </div>

      <div className="florist-workspace">
        {/* Live Interactive SVG Bouquet Preview */}
        <section className="florist-preview-stage" aria-label="پیش‌نمایش دسته‌گل">
          <svg viewBox="0 0 360 400" className="florist-bouquet-svg" role="img" aria-label="دسته‌گل سفارشی">
            <defs>
              <radialGradient id="boutiqueHalo" cx="50%" cy="40%" r="52%">
                <stop offset="0%" stopColor="rgba(232,183,197,0.28)" />
                <stop offset="100%" stopColor="rgba(255,249,241,0)" />
              </radialGradient>
            </defs>

            <circle cx="180" cy="170" r="155" fill="url(#boutiqueHalo)" />

            {/* Back wrapping sheet */}
            <path
              d="M84 185 L180 76 L276 185 L202 346 L158 346 Z"
              fill={currentWrap.color}
              stroke={currentWrap.border}
              strokeWidth="2"
            />

            {/* Lace trim accessory */}
            {accessories.includes('lace-trim') && (
              <path
                d="M90 180 Q180 86 270 180"
                fill="none"
                stroke="#FFFDF9"
                strokeWidth="4"
                strokeDasharray="4 5"
              />
            )}

            {/* Eucalyptus accessory sprigs */}
            {accessories.includes('eucalyptus-sprig') && (
              <g opacity="0.88">
                <path d="M180 265 Q115 170 84 96" stroke="#6E8A6E" strokeWidth="2.5" fill="none" />
                <path d="M180 265 Q245 170 276 96" stroke="#6E8A6E" strokeWidth="2.5" fill="none" />
                {[0.3, 0.52, 0.75, 0.92].map((t, i) => (
                  <React.Fragment key={i}>
                    <ellipse cx={180 - t * 92} cy={265 - t * 160} rx="12" ry="7" transform={`rotate(-35 ${180 - t * 92} ${265 - t * 160})`} fill="#A8B9A0" />
                    <ellipse cx={180 + t * 92} cy={265 - t * 160} rx="12" ry="7" transform={`rotate(35 ${180 + t * 92} ${265 - t * 160})`} fill="#A8B9A0" />
                  </React.Fragment>
                ))}
              </g>
            )}

            {/* Animated arranged flowers */}
            {bouquetFlowers.map((slot, idx) => {
              const total = Math.max(1, bouquetFlowers.length);
              const spread = total === 1 ? 0 : (idx / (total - 1) - 0.5) * 1.45;
              const ring = idx % 3;
              const fx = 180 + Math.sin(spread) * (60 + ring * 20);
              const fy = 166 - Math.cos(spread) * (46 - ring * 12) + (idx % 2) * 14;
              const variety = FLOWER_SHOP_CATALOG.find((v) => v.id === slot.varietyId);

              return (
                <g key={slot.uid} className="bouquet-bloom-node" style={{ transformOrigin: `${fx}px ${fy}px` }}>
                  <path
                    d={`M180 280 Q${(180 + fx) * 0.5} 215 ${fx} ${fy}`}
                    stroke={variety?.stemTint ?? '#5B765E'}
                    strokeWidth="2.6"
                    fill="none"
                  />
                  <g transform={`translate(${fx}, ${fy})`}>
                    {variety?.petalShape === 'lavender' ? (
                      <>
                        {[-16, -8, 0, 8, 16].map((ly) => (
                          <g key={ly}>
                            <ellipse cx="-5" cy={ly} rx="5" ry="3.5" fill={slot.color} />
                            <ellipse cx="5" cy={ly} rx="5" ry="3.5" fill={slot.color} />
                          </g>
                        ))}
                      </>
                    ) : variety?.petalShape === 'daisy' || variety?.petalShape === 'sunflower' ? (
                      <>
                        {Array.from({ length: 10 }, (_, pi) => (
                          <ellipse
                            key={pi}
                            cx="0"
                            cy="-13"
                            rx="4.2"
                            ry="10"
                            fill={slot.color}
                            transform={`rotate(${pi * 36})`}
                          />
                        ))}
                        <circle
                          cx="0"
                          cy="0"
                          r="7"
                          fill={variety.petalShape === 'sunflower' ? '#6D4A2A' : '#DFB247'}
                        />
                      </>
                    ) : (
                      <>
                        {[0, 60, 120, 180, 240, 300].map((deg) => (
                          <ellipse
                            key={deg}
                            cx="0"
                            cy="-10"
                            rx="10"
                            ry="14"
                            fill={slot.color}
                            fillOpacity="0.9"
                            stroke="rgba(255,255,255,0.45)"
                            strokeWidth="0.9"
                            transform={`rotate(${deg})`}
                          />
                        ))}
                        <circle cx="0" cy="0" r="5" fill="#E6C267" />
                      </>
                    )}
                    {accessories.includes('pearls') && (
                      <circle cx="10" cy="-8" r="2.6" fill="#FFFDF9" stroke="#D9C49A" strokeWidth="0.6" />
                    )}
                  </g>
                </g>
              );
            })}

            {/* Front wrap collar */}
            <path
              d="M96 205 L180 238 L264 205 L202 346 L158 346 Z"
              fill={currentWrap.color}
              stroke={currentWrap.border}
              strokeWidth="2"
            />

            {/* Silk ribbon waist & bow */}
            <rect x="150" y="286" width="60" height="12" rx="3" fill={currentRibbon.color} />
            <ellipse cx="163" cy="292" rx="18" ry="8" transform="rotate(-16 163 292)" fill={currentRibbon.color} />
            <ellipse cx="197" cy="292" rx="18" ry="8" transform="rotate(16 197 292)" fill={currentRibbon.color} />
            <circle cx="180" cy="292" r="5.5" fill={currentRibbon.color} />

            {/* Accessories: Gold Butterfly / Moonstone / Handwritten Card */}
            {accessories.includes('gold-butterfly') && (
              <g transform="translate(245 110) rotate(-18)">
                <ellipse cx="-8" cy="-4" rx="9" ry="6" fill="#D9C49A" />
                <ellipse cx="8" cy="-4" rx="9" ry="6" fill="#D9C49A" />
                <rect x="-1" y="-8" width="2" height="16" fill="#5E4D36" />
              </g>
            )}
            {accessories.includes('moonstone') && (
              <circle cx="180" cy="306" r="5" fill="#DCE9F6" stroke="#D9C49A" strokeWidth="1.2" />
            )}
            {accessories.includes('hand-card') && (
              <g transform="translate(198 308) rotate(12)">
                <rect x="0" y="0" width="52" height="28" rx="3" fill="#FFFDF8" stroke="#D9C49A" strokeWidth="1.2" />
                <text x="26" y="18" textAnchor="middle" fontSize="9.5" fill="#34483C" fontFamily="Vazirmatn, sans-serif">
                  برای آتنا
                </text>
              </g>
            )}
          </svg>

          {personalMessage.trim() && (
            <p className="florist-message-preview">«{personalMessage}»</p>
          )}

          <div className="florist-preview-actions">
            <button
              type="button"
              className="universe-gold-btn"
              onClick={() => {
                onSparkleSound?.();
                saveBouquet({
                  flowers: bouquetFlowers.map(({ varietyId, color }) => ({ varietyId, color })),
                  wrapId,
                  ribbonId,
                  accessories,
                  message: personalMessage,
                });
              }}
            >
              <Save size={15} />
              <span>ذخیره در کلکسیون</span>
            </button>

            <button
              type="button"
              className="universe-soft-btn"
              onClick={() => {
                onSparkleSound?.();
                renderCustomBouquetPng(bouquetFlowers, wrapId, ribbonId, accessories, personalMessage);
              }}
            >
              <Download size={15} />
              <span>دانلود تصویر</span>
            </button>

            <button
              type="button"
              className="universe-soft-btn"
              onClick={() => setBouquetFlowers([])}
              aria-label="خالی کردن دسته‌گل"
            >
              <RotateCcw size={15} />
            </button>
          </div>
        </section>

        {/* Boutique Customization Panel */}
        <section className="florist-controls-panel" aria-label="ابزار انتخاب گل و تزیین">
          {/* 1. 16 Flower Varieties */}
          <div className="florist-group">
            <h3>۱. انتخاب گل ({FLOWER_SHOP_CATALOG.length} گونه)</h3>
            <div className="florist-variety-grid">
              {FLOWER_SHOP_CATALOG.map((v) => {
                const active = selectedVariety.id === v.id;
                return (
                  <button
                    key={v.id}
                    type="button"
                    className={`variety-chip ${active ? 'is-selected' : ''}`}
                    onClick={() => handleSelectVariety(v)}
                  >
                    <span className="variety-dot" style={{ background: v.defaultColor }} />
                    <span>{v.nameFa}</span>
                  </button>
                );
              })}
            </div>

            <div className="swatch-add-row">
              <div className="swatch-list" role="radiogroup" aria-label="رنگ گل">
                {selectedVariety.swatches.map((hex) => (
                  <button
                    key={hex}
                    type="button"
                    className={`color-swatch-btn ${selectedSwatch === hex ? 'is-selected' : ''}`}
                    style={{ background: hex }}
                    onClick={() => setSelectedSwatch(hex)}
                    aria-label={`رنگ ${hex}`}
                  />
                ))}
              </div>

              <button
                type="button"
                className="universe-gold-btn"
                onClick={handleAddFlower}
                disabled={bouquetFlowers.length >= 15}
              >
                <Plus size={15} />
                <span>افزودن {selectedVariety.nameFa} ({bouquetFlowers.length}/۱۵)</span>
              </button>
            </div>

            {bouquetFlowers.length > 0 && (
              <div className="added-stems-strip">
                {bouquetFlowers.map((bf) => {
                  const v = FLOWER_SHOP_CATALOG.find((x) => x.id === bf.varietyId);
                  return (
                    <button
                      key={bf.uid}
                      type="button"
                      className="stem-pill"
                      onClick={() =>
                        setBouquetFlowers((prev) => prev.filter((item) => item.uid !== bf.uid))
                      }
                      title="حذف این شاخه"
                    >
                      <span className="variety-dot" style={{ background: bf.color }} />
                      <span>{v?.nameFa}</span>
                      <Trash2 size={11} />
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* 2. Wrapping Paper & Ribbon */}
          <div className="florist-group">
            <h3>۲. کاغذ کادو و روبان ابریشمی</h3>
            <div className="chip-wrap-row">
              {SHOP_WRAPS.map((w) => (
                <button
                  key={w.id}
                  type="button"
                  className={`mini-option-chip ${wrapId === w.id ? 'is-selected' : ''}`}
                  onClick={() => setWrapId(w.id)}
                >
                  <span className="variety-dot" style={{ background: w.color }} />
                  <span>{w.nameFa}</span>
                </button>
              ))}
            </div>
            <div className="chip-wrap-row">
              {SHOP_RIBBONS.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  className={`mini-option-chip ${ribbonId === r.id ? 'is-selected' : ''}`}
                  onClick={() => setRibbonId(r.id)}
                >
                  <span className="variety-dot" style={{ background: r.color }} />
                  <span>{r.nameFa}</span>
                </button>
              ))}
            </div>
          </div>

          {/* 3. Decorative Accessories & Personal Note */}
          <div className="florist-group">
            <h3>۳. جزییات تزیینی و یادداشت</h3>
            <div className="chip-wrap-row">
              {SHOP_ACCESSORIES.map((acc) => {
                const on = accessories.includes(acc.id);
                return (
                  <button
                    key={acc.id}
                    type="button"
                    className={`mini-option-chip ${on ? 'is-selected' : ''}`}
                    onClick={() => toggleAccessory(acc.id)}
                  >
                    {on ? <Check size={12} /> : <Sparkles size={12} />}
                    <span>{acc.nameFa}</span>
                  </button>
                );
              })}
            </div>

            <input
              type="text"
              className="universe-input"
              maxLength={80}
              value={personalMessage}
              onChange={(e) => setPersonalMessage(e.target.value)}
              placeholder="پیام کوتاه روی کارت دسته‌گل..."
              aria-label="پیام شخصی روی کارت دسته‌گل"
            />
          </div>
        </section>
      </div>
    </div>
  );
};
export default FlowerShopRealm;
