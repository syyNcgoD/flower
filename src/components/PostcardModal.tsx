import React, { useEffect, useRef, useState } from 'react';
import { Download, X } from 'lucide-react';
import { EXPERIENCE_CONFIG, PostcardStyleId } from '../config/experience';
import { downloadBotanicalPostcard, renderPostcardToCanvas } from './Postcard';

interface PostcardModalProps {
  open: boolean;
  onClose: () => void;
  onDownloaded?: () => void;
}

export const PostcardModal: React.FC<PostcardModalProps> = ({ open, onClose, onDownloaded }) => {
  const [selectedStyle, setSelectedStyle] = useState<PostcardStyleId>('bouquet');
  const [downloading, setDownloading] = useState(false);
  const previewCanvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  useEffect(() => {
    if (!open || !previewCanvasRef.current) return;
    renderPostcardToCanvas(previewCanvasRef.current, selectedStyle);
  }, [open, selectedStyle]);

  if (!open) return null;

  const handleDownload = async () => {
    setDownloading(true);
    try {
      await downloadBotanicalPostcard(selectedStyle);
      onDownloaded?.();
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div
      className="letter-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={EXPERIENCE_CONFIG.chapter7.postcardModalTitle}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="postcard-studio" dir="rtl">
        <button
          type="button"
          className="letter-close-btn"
          onClick={onClose}
          aria-label="بستن پیش‌نمایش کارت‌پستال"
        >
          <X size={18} strokeWidth={1.6} />
        </button>

        <header className="postcard-studio-header">
          <h3>{EXPERIENCE_CONFIG.chapter7.postcardModalTitle}</h3>
        </header>

        <div className="postcard-studio-body">
          <div className="postcard-preview-frame">
            <canvas
              ref={previewCanvasRef}
              className="postcard-preview-canvas"
              aria-label="پیش‌نمایش کارت‌پستال باغ آتنا"
            />
          </div>

          <div className="postcard-style-picker" role="radiogroup" aria-label="انتخاب طرح کارت‌پستال">
            {EXPERIENCE_CONFIG.chapter7.postcardStyles.map((st) => {
              const active = st.id === selectedStyle;
              return (
                <button
                  key={st.id}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  className={`postcard-style-tab ${active ? 'is-selected' : ''}`}
                  onClick={() => setSelectedStyle(st.id)}
                >
                  <span className="postcard-style-name">{st.titleFa}</span>
                  <span className="postcard-style-sub">{st.subtitleFa}</span>
                </button>
              );
            })}
          </div>
        </div>

        <footer className="postcard-studio-footer">
          <button
            type="button"
            className="editorial-btn editorial-btn-primary"
            onClick={handleDownload}
            disabled={downloading}
          >
            <Download size={15} strokeWidth={1.6} aria-hidden="true" />
            <span>{EXPERIENCE_CONFIG.chapter7.postcardDownloadBtn}</span>
          </button>
        </footer>
      </div>
    </div>
  );
};
