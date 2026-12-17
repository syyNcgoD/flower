import React, { useEffect, useRef, useState } from 'react';
import { KeyRound, RotateCcw, Sparkles, Trophy } from 'lucide-react';
import { UNIVERSE_ASSETS } from '../config/assets';
import { useUniverse } from '../state/useUniverseStore';
import { drawBotanicalPetal } from '../universe/drawBotanicalPetal';
import { RealmBackdrop } from '../universe/RealmBackdrop';

interface MoonLakeGamesRealmProps {
  onSparkleSound?: () => void;
  onChimeSound?: (idx: number) => void;
}

type MiniGameId = 'petals' | 'memory' | 'butterflies' | 'vase' | 'stars' | 'garden-deco';

const GAMES: { id: MiniGameId; titleFa: string; rewardName: string; rewardKind: 'flower' | 'butterfly' | 'decoration' }[] = [
  { id: 'petals', titleFa: 'گرفتن گلبرگ‌ها', rewardName: 'شکوفه نیلوفر ماه', rewardKind: 'flower' },
  { id: 'memory', titleFa: 'جفت‌کردن گل‌ها', rewardName: 'پیونی آینه‌ای', rewardKind: 'flower' },
  { id: 'butterflies', titleFa: 'پروانه‌های پنهان', rewardName: 'پروانه دریاچه نقره‌ای', rewardKind: 'butterfly' },
  { id: 'vase', titleFa: 'چیدمان گلدان', rewardName: 'دسته نرگس دریاچه', rewardKind: 'flower' },
  { id: 'stars', titleFa: 'ستاره‌های پنهان', rewardName: 'پروانه انعکاس ماه', rewardKind: 'butterfly' },
  { id: 'garden-deco', titleFa: 'تزیین باغ کوچک', rewardName: 'حوضچه مینیاتوری', rewardKind: 'decoration' },
];

export const MoonLakeGamesRealm: React.FC<MoonLakeGamesRealmProps> = ({
  onSparkleSound,
  onChimeSound,
}) => {
  const { state, awardCollectible, collectKey, unlockAchievement } = useUniverse();
  const [activeGame, setActiveGame] = useState<MiniGameId>('petals');
  const keyFound = state.collectedKeys.includes('key-moon-lake');

  const handleReward = (game: (typeof GAMES)[number]) => {
    onSparkleSound?.();
    awardCollectible(game.rewardKind, game.rewardName);
    unlockAchievement('بازیکن آرام دریاچه ماه');
  };

  return (
    <div className="realm-shell realm-moon-lake" dir="rtl">
      <RealmBackdrop asset={UNIVERSE_ASSETS.celestialSky} variant="dark" />
      <div className="realm-header-band">
        <div>
          <h1 className="realm-title">دریاچه ماه</h1>
          <p className="realm-subtitle">
            کنار آب‌های آرام، ۶ بازی لطیف و بدون استرس برای جمع‌آوری گل‌ها و پروانه‌های جدید
          </p>
        </div>

        {!keyFound && (
          <button
            type="button"
            className="hidden-key-btn"
            onClick={() => {
              onSparkleSound?.();
              collectKey('key-moon-lake');
            }}
            aria-label="برداشتن کلید کنار برگ نیلوفر"
          >
            <KeyRound size={15} />
            <span>کلید کنار نیلوفر</span>
          </button>
        )}
      </div>

      {/* 6 Mini-Game Selector Tabs */}
      <nav className="lake-games-tabs" aria-label="انتخاب بازی آرامش‌بخش">
        {GAMES.map((g) => (
          <button
            key={g.id}
            type="button"
            className={`variety-chip ${activeGame === g.id ? 'is-selected' : ''}`}
            onClick={() => setActiveGame(g.id)}
          >
            {g.titleFa}
          </button>
        ))}
      </nav>

      <div className="lake-game-stage">
        {activeGame === 'petals' && (
          <CatchPetalsGame onWin={() => handleReward(GAMES[0])} onTap={() => onChimeSound?.(1)} />
        )}
        {activeGame === 'memory' && (
          <FlowerMatchGame onWin={() => handleReward(GAMES[1])} onTap={(i) => onChimeSound?.(i)} />
        )}
        {activeGame === 'butterflies' && (
          <HiddenButterfliesGame onWin={() => handleReward(GAMES[2])} onTap={() => onChimeSound?.(3)} />
        )}
        {activeGame === 'vase' && (
          <VaseArrangeGame onWin={() => handleReward(GAMES[3])} onTap={() => onChimeSound?.(4)} />
        )}
        {activeGame === 'stars' && (
          <HiddenStarsGame onWin={() => handleReward(GAMES[4])} onTap={() => onChimeSound?.(5)} />
        )}
        {activeGame === 'garden-deco' && (
          <MiniGardenDecorateGame onWin={() => handleReward(GAMES[5])} onTap={() => onChimeSound?.(2)} />
        )}
      </div>
    </div>
  );
};

// 1. Catch Falling Petals (Interactive Canvas)
const CatchPetalsGame: React.FC<{ onWin: () => void; onTap: () => void }> = ({ onWin, onTap }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [score, setScore] = useState(0);
  const [won, setWon] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let raf = 0;
    const w = 480;
    const h = 300;
    canvas.width = w;
    canvas.height = h;

    const petals = Array.from({ length: 8 }, (_, i) => ({
      x: 40 + (i / 8) * (w - 80),
      y: -Math.random() * h,
      vy: 1.0 + Math.random() * 0.9,
      r: 13,
      color: i % 2 === 0 ? '#E8B7C5' : '#D9C49A',
      phase: i * 1.1,
    }));

    const onPointerDown = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      const px = ((e.clientX - rect.left) / rect.width) * w;
      const py = ((e.clientY - rect.top) / rect.height) * h;

      for (const p of petals) {
        if (Math.hypot(p.x - px, p.y - py) < 34) {
          onTap();
          p.y = -20;
          p.x = 40 + Math.random() * (w - 80);
          setScore((s) => {
            const next = s + 1;
            if (next === 10) {
              setWon(true);
              onWin();
            }
            return next;
          });
          break;
        }
      }
    };
    canvas.addEventListener('pointerdown', onPointerDown);

    const render = (time: number) => {
      ctx.clearRect(0, 0, w, h);
      const t = time * 0.002;
      for (const p of petals) {
        p.y += p.vy;
        p.x += Math.sin(t + p.phase) * 0.7;
        if (p.y > h + 20) {
          p.y = -20;
          p.x = 40 + Math.random() * (w - 80);
        }
        drawBotanicalPetal(
          ctx,
          p.x,
          p.y,
          p.r * 1.15,
          Math.sin(t + p.phase) * 0.55,
          t * 1.2 + p.phase,
          p.color,
          p.color === '#E8B7C5' ? '#C87B94' : '#B99864',
          0.92
        );
      }
      raf = window.requestAnimationFrame(render);
    };

    raf = window.requestAnimationFrame(render);
    return () => {
      window.cancelAnimationFrame(raf);
      canvas.removeEventListener('pointerdown', onPointerDown);
    };
  }, [onTap, onWin]);

  return (
    <div className="mini-game-box">
      <div className="mini-game-bar">
        <span>روی ۱۰ گلبرگ در حال سقوط بزن ({score} از ۱۰)</span>
        {won && (
          <span className="game-won-pill">
            <Trophy size={13} /> جایزه اضافه شد!
          </span>
        )}
      </div>
      <canvas ref={canvasRef} className="petals-catch-canvas" />
    </div>
  );
};

// 2. Match Beautiful Flowers
const MATCH_SYMBOLS = ['🌹', '🌷', '🌸', '🌼', '🪻', '🪷'];

const FlowerMatchGame: React.FC<{ onWin: () => void; onTap: (i: number) => void }> = ({
  onWin,
  onTap,
}) => {
  const [cards, setCards] = useState<{ id: number; sym: string; flipped: boolean; matched: boolean }[]>(
    () =>
      [...MATCH_SYMBOLS, ...MATCH_SYMBOLS]
        .sort(() => Math.random() - 0.5)
        .map((sym, id) => ({ id, sym, flipped: false, matched: false }))
  );
  const [pick, setPick] = useState<number[]>([]);
  const [won, setWon] = useState(false);

  const reset = () => {
    setCards(
      [...MATCH_SYMBOLS, ...MATCH_SYMBOLS]
        .sort(() => Math.random() - 0.5)
        .map((sym, id) => ({ id, sym, flipped: false, matched: false }))
    );
    setPick([]);
    setWon(false);
  };

  const handleFlip = (idx: number) => {
    if (pick.length >= 2 || cards[idx].flipped || cards[idx].matched) return;
    onTap(idx);
    const nextCards = cards.map((c, i) => (i === idx ? { ...c, flipped: true } : c));
    const nextPick = [...pick, idx];
    setCards(nextCards);
    setPick(nextPick);

    if (nextPick.length === 2) {
      const [a, b] = nextPick;
      if (nextCards[a].sym === nextCards[b].sym) {
        window.setTimeout(() => {
          setCards((prev) => {
            const updated = prev.map((c, i) =>
              i === a || i === b ? { ...c, matched: true } : c
            );
            if (updated.every((c) => c.matched) && !won) {
              setWon(true);
              onWin();
            }
            return updated;
          });
          setPick([]);
        }, 320);
      } else {
        window.setTimeout(() => {
          setCards((prev) =>
            prev.map((c, i) => (i === a || i === b ? { ...c, flipped: false } : c))
          );
          setPick([]);
        }, 720);
      }
    }
  };

  return (
    <div className="mini-game-box">
      <div className="mini-game-bar">
        <span>جفت‌های هم‌شکل را پیدا کن</span>
        <button type="button" className="universe-soft-btn" onClick={reset}>
          <RotateCcw size={13} /> شروع دوباره
        </button>
      </div>
      <div className="match-cards-grid">
        {cards.map((c, idx) => (
          <button
            key={c.id}
            type="button"
            className={`match-card ${c.flipped || c.matched ? 'is-revealed' : ''}`}
            onClick={() => handleFlip(idx)}
          >
            <span>{c.flipped || c.matched ? c.sym : '✿'}</span>
          </button>
        ))}
      </div>
      {won && <p className="game-won-banner">آفرین! «پیونی آینه‌ای» به کلکسیونت اضافه شد.</p>}
    </div>
  );
};

// 3. Discover Hidden Butterflies
const HIDDEN_BF_SPOTS = [
  { id: 'bf-1', x: 18, y: 26, color: '#E8B7C5' },
  { id: 'bf-2', x: 76, y: 22, color: '#C8BCE8' },
  { id: 'bf-3', x: 48, y: 38, color: '#D9C49A' },
  { id: 'bf-4', x: 25, y: 68, color: '#F3D2DC' },
  { id: 'bf-5', x: 64, y: 62, color: '#B4CAE8' },
  { id: 'bf-6', x: 84, y: 72, color: '#E5B29A' },
];

const HiddenButterfliesGame: React.FC<{ onWin: () => void; onTap: () => void }> = ({
  onWin,
  onTap,
}) => {
  const [foundIds, setFoundIds] = useState<string[]>([]);
  const won = foundIds.length === HIDDEN_BF_SPOTS.length;

  const spot = (id: string) => {
    if (foundIds.includes(id)) return;
    onTap();
    const next = [...foundIds, id];
    setFoundIds(next);
    if (next.length === HIDDEN_BF_SPOTS.length) onWin();
  };

  return (
    <div className="mini-game-box">
      <div className="mini-game-bar">
        <span>۶ پروانه پنهان در چمنزار را پیدا کن ({foundIds.length}/۶)</span>
      </div>
      <div className="hidden-meadow-board">
        {HIDDEN_BF_SPOTS.map((bf) => {
          const isFound = foundIds.includes(bf.id);
          return (
            <button
              key={bf.id}
              type="button"
              className={`hidden-bf-spot ${isFound ? 'is-found' : ''}`}
              style={{ left: `${bf.x}%`, top: `${bf.y}%`, color: bf.color }}
              onClick={() => spot(bf.id)}
              aria-label="پروانه پنهان"
            >
              <span>🦋</span>
            </button>
          );
        })}
      </div>
      {won && <p className="game-won-banner">همه پیدا شدن! پروانه دریاچه نقره‌ای به کلکسیونت اضافه شد.</p>}
    </div>
  );
};

// 4. Create a Flower Arrangement in a Porcelain Vase
const VASE_OPTIONS = [
  { id: 'v1', name: 'رز صورتی', color: '#E8A5B8' },
  { id: 'v2', name: 'اسطوخودوس', color: '#B8A6DF' },
  { id: 'v3', name: 'لاله سفید', color: '#FFF7EE' },
  { id: 'v4', name: 'بابونه طلایی', color: '#F2CF6B' },
  { id: 'v5', name: 'اکالیپتوس', color: '#9BB296' },
];

const VaseArrangeGame: React.FC<{ onWin: () => void; onTap: () => void }> = ({
  onWin,
  onTap,
}) => {
  const [arranged, setArranged] = useState<string[]>([]);
  const [rewarded, setRewarded] = useState(false);

  const toggleStem = (id: string) => {
    onTap();
    setArranged((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      if (next.length >= 4 && !rewarded) {
        setRewarded(true);
        onWin();
      }
      return next;
    });
  };

  return (
    <div className="mini-game-box">
      <div className="mini-game-bar">
        <span>گل‌ها را انتخاب کن تا داخل گلدان چینی چیده شوند ({arranged.length}/۵)</span>
      </div>
      <div className="vase-arrange-stage">
        <svg viewBox="0 0 220 200" className="porcelain-vase-svg">
          {arranged.map((id, idx) => {
            const item = VASE_OPTIONS.find((v) => v.id === id);
            const x = 70 + idx * 20;
            const y = 55 + (idx % 2) * 16;
            return (
              <g key={id}>
                <line x1="110" y1="125" x2={x} y2={y} stroke="#5B785E" strokeWidth="2.5" />
                <circle cx={x} cy={y} r="13" fill={item?.color ?? '#E8B7C5'} />
                <circle cx={x} cy={y} r="4.5" fill="#E6C267" />
              </g>
            );
          })}
          {/* Porcelain Vase */}
          <path d="M84 115 Q72 155 88 182 L132 182 Q148 155 136 115 Z" fill="#FAF4EA" stroke="#D9C49A" strokeWidth="2" />
        </svg>
        <div className="chip-wrap-row">
          {VASE_OPTIONS.map((v) => (
            <button
              key={v.id}
              type="button"
              className={`variety-chip ${arranged.includes(v.id) ? 'is-selected' : ''}`}
              onClick={() => toggleStem(v.id)}
            >
              <span className="variety-dot" style={{ background: v.color }} />
              <span>{v.name}</span>
            </button>
          ))}
        </div>
      </div>
      {rewarded && <p className="game-won-banner">چیدمان زیبایی شد! دسته نرگس دریاچه به کلکسیونت اضافه شد.</p>}
    </div>
  );
};

// 5. Find Hidden Stars Reflected in Moon Lake
const LAKE_STAR_SPOTS = [
  { id: 'ls1', x: 16, y: 30 },
  { id: 'ls2', x: 35, y: 55 },
  { id: 'ls3', x: 52, y: 24 },
  { id: 'ls4', x: 68, y: 48 },
  { id: 'ls5', x: 82, y: 32 },
  { id: 'ls6', x: 42, y: 74 },
  { id: 'ls7', x: 74, y: 72 },
];

const HiddenStarsGame: React.FC<{ onWin: () => void; onTap: () => void }> = ({
  onWin,
  onTap,
}) => {
  const [found, setFound] = useState<string[]>([]);
  const won = found.length === LAKE_STAR_SPOTS.length;

  const handleStar = (id: string) => {
    if (found.includes(id)) return;
    onTap();
    const next = [...found, id];
    setFound(next);
    if (next.length === LAKE_STAR_SPOTS.length) onWin();
  };

  return (
    <div className="mini-game-box">
      <div className="mini-game-bar">
        <span>۷ ستاره منعکس‌شده روی دریاچه را پیدا کن ({found.length}/۷)</span>
      </div>
      <div className="hidden-stars-board">
        {LAKE_STAR_SPOTS.map((s) => {
          const isFound = found.includes(s.id);
          return (
            <button
              key={s.id}
              type="button"
              className={`hidden-lake-star ${isFound ? 'is-found' : ''}`}
              style={{ left: `${s.x}%`, top: `${s.y}%` }}
              onClick={() => handleStar(s.id)}
              aria-label="ستاره پنهان"
            >
              ✦
            </button>
          );
        })}
      </div>
      {won && <p className="game-won-banner">پروانه انعکاس ماه به کلکسیونت اضافه شد!</p>}
    </div>
  );
};

// 6. Decorate a Magical Mini-Garden
const MINI_DECO_ITEMS = ['🌷', '🌸', '🏮', '🦋', '🪴', '🪨', '✨'];

const MiniGardenDecorateGame: React.FC<{ onWin: () => void; onTap: () => void }> = ({
  onWin,
  onTap,
}) => {
  const [selectedIcon, setSelectedIcon] = useState('🌷');
  const [items, setItems] = useState<{ id: number; icon: string; x: number; y: number }[]>([]);
  const [won, setWon] = useState(false);

  const handleBoardClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    onTap();
    setItems((prev) => {
      const next = [...prev.slice(-18), { id: Date.now(), icon: selectedIcon, x, y }];
      if (next.length >= 5 && !won) {
        setWon(true);
        onWin();
      }
      return next;
    });
  };

  return (
    <div className="mini-game-box">
      <div className="mini-game-bar">
        <span>یک آیتم انتخاب کن و روی چمنزار بزن تا باغچه‌ات را بچینی ({items.length})</span>
      </div>
      <div className="chip-wrap-row">
        {MINI_DECO_ITEMS.map((ic) => (
          <button
            key={ic}
            type="button"
            className={`variety-chip ${selectedIcon === ic ? 'is-selected' : ''}`}
            onClick={() => setSelectedIcon(ic)}
          >
            {ic}
          </button>
        ))}
      </div>
      <div className="decorate-meadow-board" onClick={handleBoardClick}>
        {items.map((it) => (
          <span
            key={it.id}
            className="placed-mini-emoji"
            style={{ left: `${it.x}%`, top: `${it.y}%` }}
          >
            {it.icon}
          </span>
        ))}
      </div>
      {won && (
        <p className="game-won-banner">
          <Sparkles size={13} /> حوضچه مینیاتوری برای گلخانه جادویی باز شد!
        </p>
      )}
    </div>
  );
};
export default MoonLakeGamesRealm;
