import React, { useState } from 'react';
import { Calendar, ImagePlus, KeyRound, Plus, Sparkles, X } from 'lucide-react';
import { UNIVERSE_ASSETS } from '../config/assets';
import { MemoryItem } from '../config/universe';
import { useUniverse } from '../state/useUniverseStore';
import { RealmBackdrop } from '../universe/RealmBackdrop';

interface MemoryTreeRealmProps {
  onSparkleSound?: () => void;
}

function resizePhotoToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxDim = 460;
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (!ctx) return reject(new Error('no ctx'));
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.72));
      };
      img.onerror = reject;
      img.src = String(reader.result);
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export const MemoryTreeRealm: React.FC<MemoryTreeRealmProps> = ({ onSparkleSound }) => {
  const { state, addMemory, collectKey } = useUniverse();

  const [selectedMemory, setSelectedMemory] = useState<MemoryItem | null>(null);
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [titleFa, setTitleFa] = useState('');
  const [dateFa, setDateFa] = useState('');
  const [captionFa, setCaptionFa] = useState('');
  const [noteFa, setNoteFa] = useState('');
  const [photoDataUrl, setPhotoDataUrl] = useState<string | undefined>(undefined);

  const keyFound = state.collectedKeys.includes('key-memory-tree');

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const url = await resizePhotoToDataUrl(file);
      setPhotoDataUrl(url);
    } catch {
      // Ignore invalid image file silently
    }
  };

  const handleCreateMemory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!titleFa.trim() || !noteFa.trim()) return;
    addMemory({
      titleFa: titleFa.trim().slice(0, 64),
      dateFa: dateFa.trim().slice(0, 32) || new Date().toLocaleDateString('fa-IR'),
      captionFa: captionFa.trim().slice(0, 80) || 'یک خاطره قشنگ در باغ آتنا',
      noteFa: noteFa.trim().slice(0, 420),
      petalColor: '#E8B7C5',
      photoDataUrl,
    });
    onSparkleSound?.();
    setTitleFa('');
    setDateFa('');
    setCaptionFa('');
    setNoteFa('');
    setPhotoDataUrl(undefined);
    setAddModalOpen(false);
  };

  return (
    <div className="realm-shell realm-memory-tree" dir="rtl">
      <RealmBackdrop asset={UNIVERSE_ASSETS.mainGardenFountain} variant="warm" />
      <div className="realm-header-band">
        <div>
          <h1 className="realm-title">درخت خاطرات</h1>
          <p className="realm-subtitle">
            هر شکوفه روی شاخه‌ها یک لحظه یا یادداشت ماندگاره — کلیک کن تا باز شود
          </p>
        </div>

        <div className="tree-toolbar">
          <button
            type="button"
            className="universe-gold-btn"
            onClick={() => setAddModalOpen(true)}
          >
            <Plus size={15} />
            <span>ثبت خاطره جدید</span>
          </button>

          {!keyFound && (
            <button
              type="button"
              className="hidden-key-btn"
              onClick={() => {
                onSparkleSound?.();
                collectKey('key-memory-tree');
              }}
              aria-label="برداشتن کلید شاخه‌های درخت"
            >
              <KeyRound size={15} />
              <span>کلید میان شاخه‌ها</span>
            </button>
          )}
        </div>
      </div>

      {/* Illustrated Magical Tree Stage */}
      <div className="memory-tree-stage">
        <svg viewBox="0 0 800 520" className="memory-tree-svg" role="img" aria-label="درخت خاطرات آتنا">
          <defs>
            <radialGradient id="treeCanopyGlow" cx="50%" cy="40%" r="50%">
              <stop offset="0%" stopColor="rgba(232,183,197,0.34)" />
              <stop offset="60%" stopColor="rgba(168,185,160,0.22)" />
              <stop offset="100%" stopColor="rgba(255,249,241,0)" />
            </radialGradient>
          </defs>

          <circle cx="400" cy="210" r="230" fill="url(#treeCanopyGlow)" />
          <ellipse cx="400" cy="472" rx="220" ry="26" fill="#C9D4BD" opacity="0.7" />

          {/* Graceful organic trunk & arching branches */}
          <path
            d="M365 470 Q382 355 372 260 Q360 190 250 135 M435 470 Q418 355 428 260 Q440 190 550 135 M396 290 Q398 180 400 95 M368 310 Q275 265 205 235 M432 300 Q525 255 595 225"
            stroke="#6C5B4D"
            strokeWidth="12"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d="M380 470 Q394 370 398 280 Q402 200 400 105"
            stroke="#7F6B5B"
            strokeWidth="20"
            strokeLinecap="round"
            fill="none"
          />

          {/* Soft leafy foliage canopy clouds */}
          {[
            [400, 130, 135, 76, '#A8B9A0'],
            [270, 185, 110, 68, '#95AA8D'],
            [530, 180, 112, 68, '#95AA8D'],
            [215, 240, 82, 52, '#B6C5AD'],
            [585, 232, 84, 54, '#B6C5AD'],
          ].map(([cx, cy, rx, ry, col], i) => (
            <ellipse
              key={i}
              cx={cx as number}
              cy={cy as number}
              rx={rx as number}
              ry={ry as number}
              fill={col as string}
              opacity="0.45"
            />
          ))}
        </svg>

        {/* Interactive Memory Blossoms positioned across the tree canopy */}
        {state.memories.map((mem) => (
          <button
            key={mem.id}
            type="button"
            className="tree-memory-blossom"
            style={{
              left: `${mem.x}%`,
              top: `${mem.y}%`,
              '--blossom-color': mem.petalColor,
            } as React.CSSProperties}
            onClick={() => {
              onSparkleSound?.();
              setSelectedMemory(mem);
            }}
            aria-label={`خاطره: ${mem.titleFa}`}
          >
            <span className="blossom-glow-ring" />
            <span className="blossom-core">✿</span>
            <span className="blossom-label">{mem.titleFa}</span>
          </button>
        ))}
      </div>

      {/* Cinematic Memory Modal */}
      {selectedMemory && (
        <div
          className="universe-modal-backdrop"
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelectedMemory(null);
          }}
        >
          <article className="universe-card-modal memory-detail-modal" dir="rtl">
            <button
              type="button"
              className="universe-icon-btn modal-close-corner"
              onClick={() => setSelectedMemory(null)}
              aria-label="بستن"
            >
              <X size={18} />
            </button>

            <span className="memory-date-chip">
              <Calendar size={13} />
              <span>{selectedMemory.dateFa}</span>
            </span>

            <h2 className="modal-editorial-title">{selectedMemory.titleFa}</h2>
            <p className="memory-caption">{selectedMemory.captionFa}</p>

            {selectedMemory.photoDataUrl && (
              <div className="memory-photo-frame">
                <img src={selectedMemory.photoDataUrl} alt={selectedMemory.titleFa} />
              </div>
            )}

            <p className="memory-note-body">{selectedMemory.noteFa}</p>
          </article>
        </div>
      )}

      {/* Add New Memory Modal */}
      {addModalOpen && (
        <div
          className="universe-modal-backdrop"
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget) setAddModalOpen(false);
          }}
        >
          <form className="universe-card-modal add-memory-form" dir="rtl" onSubmit={handleCreateMemory}>
            <button
              type="button"
              className="universe-icon-btn modal-close-corner"
              onClick={() => setAddModalOpen(false)}
              aria-label="بستن"
            >
              <X size={18} />
            </button>

            <h2 className="modal-editorial-title">ثبت خاطره جدید روی درخت</h2>

            <input
              type="text"
              className="universe-input"
              required
              maxLength={60}
              value={titleFa}
              onChange={(e) => setTitleFa(e.target.value)}
              placeholder="عنوان خاطره..."
            />
            <input
              type="text"
              className="universe-input"
              maxLength={30}
              value={dateFa}
              onChange={(e) => setDateFa(e.target.value)}
              placeholder="تاریخ (مثلاً پاییز ۱۴۰۵)"
            />
            <input
              type="text"
              className="universe-input"
              maxLength={80}
              value={captionFa}
              onChange={(e) => setCaptionFa(e.target.value)}
              placeholder="تیتر کوتاه خاطره..."
            />
            <textarea
              className="universe-textarea"
              rows={3}
              required
              maxLength={400}
              value={noteFa}
              onChange={(e) => setNoteFa(e.target.value)}
              placeholder="متن یادداشت..."
            />

            <label className="universe-soft-btn photo-upload-label">
              <ImagePlus size={15} />
              <span>{photoDataUrl ? 'عکس انتخاب شد ✓' : 'افزودن عکس (اختیاری)'}</span>
              <input type="file" accept="image/*" hidden onChange={handlePhotoUpload} />
            </label>

            <button type="submit" className="universe-gold-btn">
              <Sparkles size={15} />
              <span>افزودن شکوفه خاطره</span>
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
export default MemoryTreeRealm;
