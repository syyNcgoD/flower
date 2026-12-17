import React, { useState } from 'react';
import { Download, Sparkles, Trophy, X } from 'lucide-react';
import { WALLPAPER_ASSETS } from '../config/assets';
import {
  DAILY_SURPRISES,
  FLOWER_SHOP_CATALOG,
  GARDEN_DECORATIONS,
  OPEN_WHEN_LETTERS,
  SHOP_WRAPS,
} from '../config/universe';
import { useUniverse } from '../state/useUniverseStore';

interface CollectionModalProps {
  open: boolean;
  onClose: () => void;
}

type CollectionTab =
  | 'flowers'
  | 'bouquets'
  | 'butterflies'
  | 'letters'
  | 'gifts'
  | 'decorations'
  | 'achievements'
  | 'wallpapers';

async function downloadGeneratedWallpaper(titleFa: string, artworkSrc?: string) {
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1920;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const isNight =
    titleFa.includes('شب') ||
    titleFa.includes('ستاره') ||
    titleFa.includes('ماه') ||
    titleFa.includes('کهکشان');

  if (artworkSrc) {
    try {
      const img = await new Promise<HTMLImageElement>((resolve, reject) => {
        const el = new Image();
        el.onload = () => resolve(el);
        el.onerror = reject;
        el.src = artworkSrc;
      });
      // Center-crop cover fit into 1080x1920 wallpaper
      const scale = Math.max(1080 / img.width, 1920 / img.height);
      const dw = img.width * scale;
      const dh = img.height * scale;
      ctx.drawImage(img, (1080 - dw) * 0.5, (1920 - dh) * 0.5, dw, dh);

      const overlay = ctx.createLinearGradient(0, 0, 0, 1920);
      overlay.addColorStop(0, 'rgba(18, 22, 34, 0.25)');
      overlay.addColorStop(0.6, 'rgba(18, 22, 34, 0.14)');
      overlay.addColorStop(1, 'rgba(18, 22, 34, 0.72)');
      ctx.fillStyle = overlay;
      ctx.fillRect(0, 0, 1080, 1920);

      ctx.strokeStyle = 'rgba(217, 196, 154, 0.65)';
      ctx.lineWidth = 2.4;
      ctx.strokeRect(48, 48, 984, 1824);

      ctx.textAlign = 'center';
      ctx.fillStyle = '#FAF0DC';
      ctx.font = '300 64px Georgia, serif';
      ctx.fillText('ATENA', 540, 1620);

      ctx.direction = 'rtl';
      ctx.font = '400 34px "Vazirmatn", Tahoma, sans-serif';
      ctx.fillStyle = 'rgba(255, 248, 236, 0.92)';
      ctx.fillText(titleFa, 540, 1695);
      ctx.font = '300 26px "Vazirmatn", Tahoma, sans-serif';
      ctx.fillStyle = '#E8D4AC';
      ctx.fillText('برای آتنا، به امید روزهای قشنگ.', 540, 1758);

      const link = document.createElement('a');
      link.href = canvas.toDataURL('image/png');
      link.download = 'atena-garden-wallpaper.png';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      return;
    } catch {
      // Fall back to procedural canvas artwork below
    }
  }

  const bg = ctx.createLinearGradient(0, 0, 0, 1920);
  if (isNight) {
    bg.addColorStop(0, '#141B29');
    bg.addColorStop(0.55, '#25233E');
    bg.addColorStop(1, '#1A242D');
  } else {
    bg.addColorStop(0, '#FFFDF9');
    bg.addColorStop(0.5, '#F8ECE4');
    bg.addColorStop(1, '#ECE2D4');
  }
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1080, 1920);

  // Subtle decorative border
  ctx.strokeStyle = 'rgba(217, 196, 154, 0.72)';
  ctx.lineWidth = 3;
  ctx.strokeRect(56, 56, 968, 1808);

  if (isNight) {
    for (let i = 0; i < 120; i++) {
      ctx.fillStyle = `rgba(255,244,214,${0.3 + (i % 5) * 0.14})`;
      ctx.beginPath();
      ctx.arc((i * 197) % 980 + 50, (i * 313) % 1400 + 80, 1.5 + (i % 3), 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Stylized botanical rosette cluster
  const cx = 540;
  const cy = 880;
  for (let r = 0; r < 3; r++) {
    const count = 8 - r * 2;
    const rad = 140 - r * 35;
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2 + r * 0.4;
      ctx.save();
      ctx.translate(cx + Math.cos(a) * rad * 0.4, cy + Math.sin(a) * rad * 0.4);
      ctx.rotate(a);
      ctx.fillStyle =
        r === 0 ? 'rgba(232,183,197,0.72)' : r === 1 ? 'rgba(200,188,232,0.78)' : 'rgba(255,246,240,0.88)';
      ctx.beginPath();
      ctx.ellipse(rad * 0.35, 0, rad * 0.45, rad * 0.3, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }
  ctx.fillStyle = '#D9C49A';
  ctx.beginPath();
  ctx.arc(cx, cy, 24, 0, Math.PI * 2);
  ctx.fill();

  ctx.textAlign = 'center';
  ctx.fillStyle = isNight ? '#F8ECD4' : '#34483C';
  ctx.font = '300 62px Georgia, serif';
  ctx.fillText('ATENA', cx, 1320);

  ctx.direction = 'rtl';
  ctx.font = '400 38px "Vazirmatn", Tahoma, sans-serif';
  ctx.fillStyle = isNight ? 'rgba(255,246,232,0.85)' : 'rgba(52,72,60,0.8)';
  ctx.fillText(titleFa, cx, 1410);

  const link = document.createElement('a');
  link.href = canvas.toDataURL('image/png');
  link.download = 'atena-garden-wallpaper.png';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export const CollectionModal: React.FC<CollectionModalProps> = ({ open, onClose }) => {
  const { state, setActiveRealm } = useUniverse();
  const [tab, setTab] = useState<CollectionTab>('flowers');

  if (!open) return null;

  const tabs: { id: CollectionTab; labelFa: string; count: number }[] = [
    { id: 'flowers', labelFa: 'گل‌ها', count: state.collectedFlowers.length },
    { id: 'bouquets', labelFa: 'دسته‌گل‌ها', count: state.savedBouquets.length },
    { id: 'butterflies', labelFa: 'پروانه‌ها', count: state.collectedButterflies.length },
    { id: 'letters', labelFa: 'نامه‌ها', count: state.unlockedLetters.length },
    { id: 'gifts', labelFa: 'هدایا', count: state.claimedGiftIds.length },
    { id: 'decorations', labelFa: 'تزیینات', count: state.unlockedDecorations.length },
    { id: 'achievements', labelFa: 'دستاوردها', count: state.achievements.length },
    { id: 'wallpapers', labelFa: 'والپیپرها', count: state.collectedWallpapers.length },
  ];

  return (
    <div
      className="universe-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="دفترچه کلکسیون شخصی آتنا"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="collection-scrapbook" dir="rtl">
        <button
          type="button"
          className="universe-icon-btn modal-close-corner"
          onClick={onClose}
          aria-label="بستن دفترچه"
        >
          <X size={18} />
        </button>

        <header className="scrapbook-header">
          <h2>دفترچه یادگاری‌های آتنا</h2>
          <p>تمام گل‌ها، دسته‌گل‌ها، نامه‌ها و کشفیات دنیای تو در اینجا نگهداری می‌شوند</p>
        </header>

        <nav className="scrapbook-tabs" aria-label="دسته‌بندی کلکسیون">
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              className={`scrapbook-tab ${tab === t.id ? 'is-active' : ''}`}
              onClick={() => setTab(t.id)}
            >
              <span>{t.labelFa}</span>
              <span className="scrapbook-tab-count">{t.count}</span>
            </button>
          ))}
        </nav>

        <div className="scrapbook-body">
          {tab === 'flowers' && (
            <div className="scrapbook-grid">
              {state.collectedFlowers.map((fl) => (
                <div key={fl} className="scrapbook-stamp">
                  <span className="stamp-badge">✿</span>
                  <strong>{fl}</strong>
                </div>
              ))}
            </div>
          )}

          {tab === 'bouquets' && (
            <>
              {state.savedBouquets.length === 0 ? (
                <div className="scrapbook-empty">
                  <p>هنوز دسته‌گلی در گل‌فروشی ذخیره نکردی.</p>
                  <button
                    type="button"
                    className="universe-gold-btn"
                    onClick={() => {
                      setActiveRealm('flower-shop');
                      onClose();
                    }}
                  >
                    ساخت اولین دسته‌گل
                  </button>
                </div>
              ) : (
                <div className="scrapbook-grid">
                  {state.savedBouquets.map((bq) => {
                    const wrap = SHOP_WRAPS.find((w) => w.id === bq.wrapId);
                    const flowerNames = bq.flowers
                      .slice(0, 3)
                      .map((f) => FLOWER_SHOP_CATALOG.find((c) => c.id === f.varietyId)?.nameFa || f.varietyId)
                      .join('، ');
                    return (
                      <div key={bq.id} className="scrapbook-stamp">
                        <span className="stamp-date">{bq.createdAt}</span>
                        <strong>دسته‌گل {bq.flowers.length} شاخه‌ای</strong>
                        <p>{flowerNames}</p>
                        <small>کاغذ: {wrap?.nameFa ?? bq.wrapId}</small>
                        {bq.message && <em>«{bq.message}»</em>}
                      </div>
                    );
                  })}
                </div>
              )}
            </>
          )}

          {tab === 'butterflies' && (
            <div className="scrapbook-grid">
              {state.collectedButterflies.map((bf) => (
                <div key={bf} className="scrapbook-stamp">
                  <Sparkles size={16} />
                  <strong>{bf}</strong>
                </div>
              ))}
            </div>
          )}

          {tab === 'letters' && (
            <>
              {state.unlockedLetters.length === 0 ? (
                <div className="scrapbook-empty">
                  <p>به خانه نامه‌ها سر بزن تا اولین پاکت موم‌مهر شده را باز کنی.</p>
                  <button
                    type="button"
                    className="universe-gold-btn"
                    onClick={() => {
                      setActiveRealm('letter-house');
                      onClose();
                    }}
                  >
                    رفتن به خانه نامه‌ها
                  </button>
                </div>
              ) : (
                <div className="scrapbook-grid">
                  {state.unlockedLetters.map((lid) => {
                    const letter = OPEN_WHEN_LETTERS.find((l) => l.id === lid);
                    return (
                      <div key={lid} className="scrapbook-stamp">
                        <span className="stamp-badge" style={{ color: letter?.sealColor }}>✉</span>
                        <strong>{letter?.titleFa ?? lid}</strong>
                      </div>
                    );
                  })}
                </div>
              )}
            </>
          )}

          {tab === 'gifts' && (
            <>
              {state.claimedGiftIds.length === 0 ? (
                <div className="scrapbook-empty">
                  <p>روی آیکون جعبه هدیه در بالا بزن تا اولین سورپرایز روزانه‌ات را دریافت کنی.</p>
                </div>
              ) : (
                <div className="scrapbook-grid">
                  {state.claimedGiftIds.map((gid) => {
                    const g = DAILY_SURPRISES.find((d) => d.id === gid);
                    if (!g) return null;
                    return (
                      <div key={gid} className="scrapbook-stamp">
                        <span className="stamp-date">{g.categoryLabelFa}</span>
                        <strong>{g.titleFa}</strong>
                        <p>{g.descriptionFa}</p>
                      </div>
                    );
                  })}
                </div>
              )}
            </>
          )}

          {tab === 'decorations' && (
            <div className="scrapbook-grid">
              {state.unlockedDecorations.map((dec) => {
                const match = GARDEN_DECORATIONS.find((d) => d.id === dec || d.nameFa === dec);
                return (
                  <div key={dec} className="scrapbook-stamp">
                    <strong>{match?.nameFa ?? dec}</strong>
                    <small>قابل چیدمان در گلخانه جادویی</small>
                  </div>
                );
              })}
            </div>
          )}

          {tab === 'achievements' && (
            <>
              {state.achievements.length === 0 ? (
                <div className="scrapbook-empty">
                  <p>با گشت‌وگذار در بخش‌های مختلف باغ، دستاوردهای مخفی اینجا ثبت می‌شوند.</p>
                </div>
              ) : (
                <div className="scrapbook-grid">
                  {state.achievements.map((ach) => (
                    <div key={ach} className="scrapbook-stamp">
                      <Trophy size={16} />
                      <strong>{ach}</strong>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}

          {tab === 'wallpapers' && (
            <div className="scrapbook-wallpapers-wrap">
              <div className="scrapbook-grid">
                {WALLPAPER_ASSETS.map((asset) => (
                  <div key={asset.id} className="scrapbook-stamp wallpaper-art-card">
                    <img
                      src={asset.thumbnail}
                      alt={asset.titleFa}
                      className="wallpaper-thumb-img"
                      loading="lazy"
                    />
                    <strong>{asset.titleFa}</strong>
                    <button
                      type="button"
                      className="universe-gold-btn"
                      onClick={() => void downloadGeneratedWallpaper(asset.titleFa, asset.src)}
                    >
                      <Download size={14} />
                      <span>دانلود PNG باکیفیت</span>
                    </button>
                  </div>
                ))}
                {state.collectedWallpapers.map((wp) => (
                  <div key={wp} className="scrapbook-stamp">
                    <strong>{wp}</strong>
                    <button
                      type="button"
                      className="universe-soft-btn"
                      onClick={() => void downloadGeneratedWallpaper(wp)}
                    >
                      <Download size={14} />
                      <span>دانلود PNG</span>
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
