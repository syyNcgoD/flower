import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {
  DAILY_SURPRISES,
  DailySurpriseItem,
  DEFAULT_MEMORIES,
  GOLDEN_KEYS,
  MemoryItem,
  MOOD_OPTIONS,
  MoodId,
  PetSpecies,
  RealmId,
  SeasonId,
  SEED_CATALOG,
  SPECIAL_OCCASIONS_CONFIG,
  SpecialOccasion,
  TimeOfDayMode,
  WELCOME_MESSAGES,
} from '../config/universe';

export interface SavedBouquet {
  id: string;
  createdAt: string;
  flowers: { varietyId: string; color: string }[];
  wrapId: string;
  ribbonId: string;
  accessories: string[];
  message: string;
}

export interface GreenhousePlot {
  plotIndex: number;
  seedId: string | null;
  stage: 0 | 1 | 2 | 3; // 0 empty/seed, 1 sprout, 2 bud, 3 full bloom
  waterCount: number;
  rareDiscovered: boolean;
  bloomName: string | null;
  plantedAt: number | null;
}

export interface SavedWish {
  id: string;
  text: string;
  createdAt: string;
}

export interface CustomConstellation {
  id: string;
  name: string;
  starIds: string[];
}

export interface PetState {
  species: PetSpecies;
  name: string;
  accessory: string | null;
  mood: 'happy' | 'playful' | 'sleepy' | 'cuddled';
  treatsGiven: number;
}

export interface ToastNotice {
  id: number;
  title: string;
  subtitle?: string;
}

export interface PersistedUniverseState {
  version: number;
  introSeen: boolean;
  activeRealm: RealmId;
  season: SeasonId;
  timeMode: TimeOfDayMode;
  mood: MoodId | null;
  lastWelcomeIndices: { morning: number; afternoon: number; night: number };
  collectedKeys: string[];
  unlockedLetters: string[];
  collectedFlowers: string[];
  collectedButterflies: string[];
  collectedArtworks: string[];
  collectedWallpapers: string[];
  unlockedDecorations: string[];
  placedDecorations: { id: string; decoId: string; x: number; y: number }[];
  ownedSeeds: string[];
  savedBouquets: SavedBouquet[];
  greenhousePlots: GreenhousePlot[];
  wishes: SavedWish[];
  constellations: CustomConstellation[];
  pet: PetState;
  memories: MemoryItem[];
  claimedGiftDates: string[];
  claimedGiftIds: string[];
  achievements: string[];
}

const STORAGE_KEY = 'atena_universe_v2_state';

function createInitialPlots(): GreenhousePlot[] {
  return Array.from({ length: 8 }, (_, idx) => ({
    plotIndex: idx,
    seedId: idx === 0 ? 'seed-rose' : idx === 2 ? 'seed-lavender' : null,
    stage: idx === 0 ? 3 : idx === 2 ? 2 : 0,
    waterCount: idx === 0 ? 3 : idx === 2 ? 2 : 0,
    rareDiscovered: false,
    bloomName: idx === 0 ? 'رز باغی' : null,
    plantedAt: idx <= 2 ? Date.now() : null,
  }));
}

function getDefaultState(): PersistedUniverseState {
  return {
    version: 2,
    introSeen: false,
    activeRealm: 'main-garden',
    season: 'spring',
    timeMode: 'day',
    mood: null,
    lastWelcomeIndices: { morning: -1, afternoon: -1, night: -1 },
    collectedKeys: [],
    unlockedLetters: [],
    collectedFlowers: ['رز انگلیسی', 'پیونی صورتی', 'لاله هلندی'],
    collectedButterflies: ['پروانه حریر صورتی'],
    collectedArtworks: [],
    collectedWallpapers: ['والپیپر آسمان پرستاره آتنا'],
    unlockedDecorations: ['deco-lantern', 'deco-bench'],
    placedDecorations: [
      { id: 'placed-1', decoId: 'deco-lantern', x: 16, y: 66 },
      { id: 'placed-2', decoId: 'deco-bench', x: 82, y: 72 },
    ],
    ownedSeeds: ['seed-rose', 'seed-peony', 'seed-tulip', 'seed-lavender', 'seed-daisy', 'seed-sakura'],
    savedBouquets: [],
    greenhousePlots: createInitialPlots(),
    wishes: [],
    constellations: [],
    pet: {
      species: 'bunny',
      name: 'برفی',
      accessory: 'crown',
      mood: 'happy',
      treatsGiven: 0,
    },
    memories: DEFAULT_MEMORIES,
    claimedGiftDates: [],
    claimedGiftIds: [],
    achievements: [],
  };
}

function loadState(): PersistedUniverseState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return getDefaultState();
    const parsed = JSON.parse(raw) as Partial<PersistedUniverseState>;
    const base = getDefaultState();
    return {
      ...base,
      ...parsed,
      lastWelcomeIndices: {
        ...base.lastWelcomeIndices,
        ...(parsed.lastWelcomeIndices || {}),
      },
      pet: {
        ...base.pet,
        ...(parsed.pet || {}),
      },
      greenhousePlots:
        Array.isArray(parsed.greenhousePlots) && parsed.greenhousePlots.length === 8
          ? parsed.greenhousePlots
          : base.greenhousePlots,
      memories:
        Array.isArray(parsed.memories) && parsed.memories.length > 0
          ? parsed.memories
          : base.memories,
    };
  } catch {
    return getDefaultState();
  }
}

export function getTodayKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getTimeSlot(): 'morning' | 'afternoon' | 'night' {
  const h = new Date().getHours();
  if (h >= 5 && h < 12) return 'morning';
  if (h >= 12 && h < 19) return 'afternoon';
  return 'night';
}

export function getActiveSpecialOccasion(): SpecialOccasion | null {
  const now = new Date();
  const month = now.getMonth() + 1;
  const day = now.getDate();

  if (
    SPECIAL_OCCASIONS_CONFIG.atenaBirthday &&
    SPECIAL_OCCASIONS_CONFIG.atenaBirthday.month === month &&
    SPECIAL_OCCASIONS_CONFIG.atenaBirthday.day === day
  ) {
    return {
      id: 'atena-birthday',
      nameFa: 'تولد آتنا',
      month,
      day,
      greetingFa: 'تولدت مبارک آتنا! تمام ستاره‌ها و گل‌های این دنیا امروز برای تو جشن گرفتن.',
      accentColor: '#E6CF9E',
      specialFlowerFa: 'رز طلایی تولد',
    };
  }

  const all = [
    ...SPECIAL_OCCASIONS_CONFIG.personalDates,
    ...SPECIAL_OCCASIONS_CONFIG.seasonalEvents,
  ];
  return all.find((ev) => ev.month === month && ev.day === day) ?? null;
}

interface UniverseContextValue {
  state: PersistedUniverseState;
  welcomeMessage: string;
  activeOccasion: SpecialOccasion | null;
  todayGiftClaimed: boolean;
  toasts: ToastNotice[];
  dismissToast: (id: number) => void;
  pushToast: (title: string, subtitle?: string) => void;

  // Navigation & Intro
  setActiveRealm: (realm: RealmId) => void;
  completeIntro: () => void;
  replayIntro: () => void;

  // Atmosphere & Mood
  setSeason: (season: SeasonId) => void;
  setTimeMode: (mode: TimeOfDayMode) => void;
  setMood: (mood: MoodId | null) => void;

  // Keys & Secret Room
  collectKey: (keyId: string) => void;
  unlockAchievement: (titleFa: string) => void;

  // Letters & Wishes
  markLetterUnlocked: (letterId: string) => void;
  addWish: (text: string) => void;
  deleteWish: (wishId: string) => void;

  // Flower Shop & Greenhouse
  saveBouquet: (bouquet: Omit<SavedBouquet, 'id' | 'createdAt'>) => void;
  plantSeed: (plotIndex: number, seedId: string) => void;
  waterPlot: (plotIndex: number) => { bloomed: boolean; rareName?: string };
  clearPlot: (plotIndex: number) => void;
  placeDecoration: (decoId: string, x: number, y: number) => void;
  removePlacedDecoration: (placedId: string) => void;

  // Sky & Memories & Pet
  saveConstellation: (name: string, starIds: string[]) => void;
  addMemory: (mem: Omit<MemoryItem, 'id' | 'x' | 'y'>) => void;
  updatePet: (patch: Partial<PetState>) => void;

  // Daily Gift & Mini-games
  claimDailyGift: () => DailySurpriseItem;
  awardCollectible: (
    kind: 'flower' | 'butterfly' | 'artwork' | 'wallpaper' | 'decoration',
    name: string
  ) => void;
}

const UniverseContext = createContext<UniverseContextValue | null>(null);

export const UniverseProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<PersistedUniverseState>(() => loadState());
  const [toasts, setToasts] = useState<ToastNotice[]>([]);

  // Pick a non-repeating welcome message once per session mount
  const [welcomeMessage] = useState<string>(() => {
    const slot = getTimeSlot();
    const list = WELCOME_MESSAGES[slot];
    const lastIdx = state.lastWelcomeIndices[slot];
    // On first visit (lastIdx === -1), show the iconic first greeting; otherwise rotate non-repeating
    const nextIdx = lastIdx === -1 ? 0 : (lastIdx + 1) % list.length;
    return list[nextIdx];
  });

  useEffect(() => {
    const slot = getTimeSlot();
    const list = WELCOME_MESSAGES[slot];
    setState((prev) => {
      const nextIdx = prev.lastWelcomeIndices[slot] === -1 ? 0 : (prev.lastWelcomeIndices[slot] + 1) % list.length;
      if (prev.lastWelcomeIndices[slot] === nextIdx) return prev;
      return {
        ...prev,
        lastWelcomeIndices: {
          ...prev.lastWelcomeIndices,
          [slot]: nextIdx,
        },
      };
    });
  }, []);

  // Persist to localStorage gracefully
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota exceeded without crashing UI
    }
  }, [state]);

  const activeOccasion = useMemo(() => getActiveSpecialOccasion(), []);
  const todayKey = getTodayKey();
  const todayGiftClaimed = state.claimedGiftDates.includes(todayKey);

  const dismissToast = useCallback((id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback((title: string, subtitle?: string) => {
    const id = Date.now() + Math.floor(Math.random() * 1000);
    setToasts((prev) => [...prev.slice(-2), { id, title, subtitle }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 5200);
  }, []);

  const setActiveRealm = useCallback((realm: RealmId) => {
    setState((prev) => ({ ...prev, activeRealm: realm }));
  }, []);

  const completeIntro = useCallback(() => {
    setState((prev) => ({ ...prev, introSeen: true }));
  }, []);

  const replayIntro = useCallback(() => {
    setState((prev) => ({ ...prev, introSeen: false }));
  }, []);

  const setSeason = useCallback((season: SeasonId) => {
    setState((prev) => ({ ...prev, season }));
  }, []);

  const setTimeMode = useCallback((timeMode: TimeOfDayMode) => {
    setState((prev) => ({ ...prev, timeMode }));
  }, []);

  const setMood = useCallback((mood: MoodId | null) => {
    setState((prev) => ({ ...prev, mood }));
  }, []);

  const unlockAchievement = useCallback(
    (titleFa: string) => {
      setState((prev) => {
        if (prev.achievements.includes(titleFa)) return prev;
        pushToast('دستاورد جدید در دفترچه باغ', titleFa);
        return { ...prev, achievements: [...prev.achievements, titleFa] };
      });
    },
    [pushToast]
  );

  const collectKey = useCallback(
    (keyId: string) => {
      const spec = GOLDEN_KEYS.find((k) => k.id === keyId);
      setState((prev) => {
        if (prev.collectedKeys.includes(keyId)) return prev;
        const nextKeys = [...prev.collectedKeys, keyId];
        pushToast(
          spec ? `${spec.titleFa} پیدا شد!` : 'یک کلید طلایی پیدا شد!',
          `${nextKeys.length} از ۵ کلید اتاق مخفی`
        );
        const nextAch = [...prev.achievements];
        if (nextKeys.length === 5 && !nextAch.includes('کاشف تمام کلیدهای طلایی')) {
          nextAch.push('کاشف تمام کلیدهای طلایی');
        }
        return { ...prev, collectedKeys: nextKeys, achievements: nextAch };
      });
    },
    [pushToast]
  );

  const markLetterUnlocked = useCallback((letterId: string) => {
    setState((prev) => {
      if (prev.unlockedLetters.includes(letterId)) return prev;
      const next = [...prev.unlockedLetters, letterId];
      const nextAch = [...prev.achievements];
      if (next.length >= 3 && !nextAch.includes('خواننده نامه‌های پنهان')) {
        nextAch.push('خواننده نامه‌های پنهان');
      }
      return { ...prev, unlockedLetters: next, achievements: nextAch };
    });
  }, []);

  const addWish = useCallback((text: string) => {
    const clean = text.trim().slice(0, 240);
    if (!clean) return;
    const wish: SavedWish = {
      id: `wish-${Date.now()}`,
      text: clean,
      createdAt: new Date().toLocaleDateString('fa-IR'),
    };
    setState((prev) => ({ ...prev, wishes: [wish, ...prev.wishes] }));
  }, []);

  const deleteWish = useCallback((wishId: string) => {
    setState((prev) => ({
      ...prev,
      wishes: prev.wishes.filter((w) => w.id !== wishId),
    }));
  }, []);

  const saveBouquet = useCallback(
    (bouquet: Omit<SavedBouquet, 'id' | 'createdAt'>) => {
      const item: SavedBouquet = {
        ...bouquet,
        id: `bouquet-${Date.now()}`,
        createdAt: new Date().toLocaleDateString('fa-IR'),
      };
      setState((prev) => {
        const nextAch = [...prev.achievements];
        if (!nextAch.includes('طراح دسته‌گل اختصاصی')) {
          nextAch.push('طراح دسته‌گل اختصاصی');
        }
        return {
          ...prev,
          savedBouquets: [item, ...prev.savedBouquets].slice(0, 18),
          achievements: nextAch,
        };
      });
      pushToast('دسته‌گل در کلکسیون آتنا ذخیره شد');
    },
    [pushToast]
  );

  const plantSeed = useCallback((plotIndex: number, seedId: string) => {
    setState((prev) => {
      const plots = prev.greenhousePlots.map((p) =>
        p.plotIndex === plotIndex
          ? {
              plotIndex,
              seedId,
              stage: 0 as const,
              waterCount: 0,
              rareDiscovered: false,
              bloomName: null,
              plantedAt: Date.now(),
            }
          : p
      );
      return { ...prev, greenhousePlots: plots };
    });
  }, []);

  const waterPlot = useCallback(
    (plotIndex: number): { bloomed: boolean; rareName?: string } => {
      let result: { bloomed: boolean; rareName?: string } = { bloomed: false };
      setState((prev) => {
        const target = prev.greenhousePlots[plotIndex];
        if (!target || !target.seedId || target.stage >= 3) return prev;
        const nextWater = target.waterCount + 1;
        const nextStage = Math.min(3, nextWater) as 0 | 1 | 2 | 3;
        const seedSpec = SEED_CATALOG.find((s) => s.id === target.seedId);

        let rareName: string | undefined;
        let bloomName = target.bloomName;
        const nextFlowers = [...prev.collectedFlowers];
        const nextAch = [...prev.achievements];

        if (nextStage === 3 && seedSpec) {
          const isGuaranteedRare = !!seedSpec.rare;
          const rolledRare = !!seedSpec.rareVariantName && Math.random() < 0.28;
          if (isGuaranteedRare || rolledRare) {
            rareName = seedSpec.rareVariantName || seedSpec.nameFa.replace('بذر ', '');
            bloomName = rareName;
            if (!nextAch.includes('کاشف گل‌های کمیاب گلخانه')) {
              nextAch.push('کاشف گل‌های کمیاب گلخانه');
            }
          } else {
            bloomName = seedSpec.nameFa.replace('بذر ', '');
          }
          if (bloomName && !nextFlowers.includes(bloomName)) {
            nextFlowers.push(bloomName);
          }
          result = { bloomed: true, rareName };
          pushToast(
            rareName ? `گل کمیاب «${rareName}» شکفت!` : `«${bloomName}» با موفقیت شکفت!`,
            'به کلکسیون گل‌های آتنا اضافه شد'
          );
        }

        const plots = prev.greenhousePlots.map((p) =>
          p.plotIndex === plotIndex
            ? {
                ...p,
                stage: nextStage,
                waterCount: nextWater,
                rareDiscovered: !!rareName,
                bloomName,
              }
            : p
        );
        return {
          ...prev,
          greenhousePlots: plots,
          collectedFlowers: nextFlowers,
          achievements: nextAch,
        };
      });
      return result;
    },
    [pushToast]
  );

  const clearPlot = useCallback((plotIndex: number) => {
    setState((prev) => ({
      ...prev,
      greenhousePlots: prev.greenhousePlots.map((p) =>
        p.plotIndex === plotIndex
          ? {
              plotIndex,
              seedId: null,
              stage: 0,
              waterCount: 0,
              rareDiscovered: false,
              bloomName: null,
              plantedAt: null,
            }
          : p
      ),
    }));
  }, []);

  const placeDecoration = useCallback((decoId: string, x: number, y: number) => {
    setState((prev) => ({
      ...prev,
      placedDecorations: [
        ...prev.placedDecorations.slice(-11),
        { id: `placed-${Date.now()}`, decoId, x, y },
      ],
    }));
  }, []);

  const removePlacedDecoration = useCallback((placedId: string) => {
    setState((prev) => ({
      ...prev,
      placedDecorations: prev.placedDecorations.filter((d) => d.id !== placedId),
    }));
  }, []);

  const saveConstellation = useCallback(
    (name: string, starIds: string[]) => {
      if (starIds.length < 2) return;
      const cleanName = name.trim().slice(0, 48) || 'صورت فلکی آتنا';
      setState((prev) => ({
        ...prev,
        constellations: [
          { id: `const-${Date.now()}`, name: cleanName, starIds },
          ...prev.constellations,
        ].slice(0, 12),
      }));
      pushToast('صورت فلکی جدید در آسمان ثبت شد', cleanName);
    },
    [pushToast]
  );

  const addMemory = useCallback(
    (mem: Omit<MemoryItem, 'id' | 'x' | 'y'>) => {
      const idx = state.memories.length;
      const newMem: MemoryItem = {
        ...mem,
        id: `mem-${Date.now()}`,
        x: 24 + ((idx * 19) % 54),
        y: 22 + ((idx * 13) % 30),
      };
      setState((prev) => ({
        ...prev,
        memories: [...prev.memories, newMem],
      }));
      pushToast('شکوفه خاطره جدید به درخت اضافه شد');
    },
    [state.memories.length, pushToast]
  );

  const updatePet = useCallback((patch: Partial<PetState>) => {
    setState((prev) => ({
      ...prev,
      pet: { ...prev.pet, ...patch },
    }));
  }, []);

  const awardCollectible = useCallback(
    (kind: 'flower' | 'butterfly' | 'artwork' | 'wallpaper' | 'decoration', name: string) => {
      setState((prev) => {
        if (kind === 'flower' && !prev.collectedFlowers.includes(name)) {
          pushToast('گل جدید به کلکسیون اضافه شد', name);
          return { ...prev, collectedFlowers: [...prev.collectedFlowers, name] };
        }
        if (kind === 'butterfly' && !prev.collectedButterflies.includes(name)) {
          pushToast('پروانه جدید کشف شد', name);
          return { ...prev, collectedButterflies: [...prev.collectedButterflies, name] };
        }
        if (kind === 'artwork' && !prev.collectedArtworks.includes(name)) {
          pushToast('اثر هنری جدید اضافه شد', name);
          return { ...prev, collectedArtworks: [...prev.collectedArtworks, name] };
        }
        if (kind === 'wallpaper' && !prev.collectedWallpapers.includes(name)) {
          pushToast('والپیپر جدید باز شد', name);
          return { ...prev, collectedWallpapers: [...prev.collectedWallpapers, name] };
        }
        if (kind === 'decoration' && !prev.unlockedDecorations.includes(name)) {
          pushToast('تزیین جدید برای گلخانه باز شد', name);
          return { ...prev, unlockedDecorations: [...prev.unlockedDecorations, name] };
        }
        return prev;
      });
    },
    [pushToast]
  );

  const claimDailyGift = useCallback((): DailySurpriseItem => {
    const unclaimed = DAILY_SURPRISES.filter((g) => !state.claimedGiftIds.includes(g.id));
    const pool = unclaimed.length > 0 ? unclaimed : DAILY_SURPRISES;
    const daySeed = Number(todayKey.replace(/-/g, '')) || Date.now();
    const chosen = pool[daySeed % pool.length];

    setState((prev) => {
      const nextDates = prev.claimedGiftDates.includes(todayKey)
        ? prev.claimedGiftDates
        : [...prev.claimedGiftDates, todayKey];
      const nextIds = prev.claimedGiftIds.includes(chosen.id)
        ? prev.claimedGiftIds
        : [...prev.claimedGiftIds, chosen.id];

      const nextFlowers = [...prev.collectedFlowers];
      const nextButterflies = [...prev.collectedButterflies];
      const nextArtworks = [...prev.collectedArtworks];
      const nextWallpapers = [...prev.collectedWallpapers];
      const nextSeeds = [...prev.ownedSeeds];
      const nextDecos = [...prev.unlockedDecorations];

      if (chosen.category === 'flower' && chosen.rewardKey && !nextFlowers.includes(chosen.rewardKey)) {
        nextFlowers.push(chosen.rewardKey);
      } else if (chosen.category === 'butterfly' && chosen.rewardKey && !nextButterflies.includes(chosen.rewardKey)) {
        nextButterflies.push(chosen.rewardKey);
      } else if (chosen.category === 'artwork' && chosen.rewardKey && !nextArtworks.includes(chosen.rewardKey)) {
        nextArtworks.push(chosen.rewardKey);
      } else if (chosen.category === 'wallpaper' && chosen.rewardKey && !nextWallpapers.includes(chosen.rewardKey)) {
        nextWallpapers.push(chosen.rewardKey);
      } else if (chosen.category === 'seed') {
        const seedMatch = SEED_CATALOG.find((s) => chosen.rewardKey?.includes(s.nameFa.replace('بذر ', '')));
        if (seedMatch && !nextSeeds.includes(seedMatch.id)) nextSeeds.push(seedMatch.id);
      } else if (chosen.category === 'decoration' && chosen.rewardKey) {
        if (!nextDecos.includes(chosen.rewardKey)) nextDecos.push(chosen.rewardKey);
      }

      return {
        ...prev,
        claimedGiftDates: nextDates,
        claimedGiftIds: nextIds,
        collectedFlowers: nextFlowers,
        collectedButterflies: nextButterflies,
        collectedArtworks: nextArtworks,
        collectedWallpapers: nextWallpapers,
        ownedSeeds: nextSeeds,
        unlockedDecorations: nextDecos,
      };
    });

    return chosen;
  }, [state.claimedGiftIds, todayKey]);

  const activeMoodMeta = useMemo(
    () => MOOD_OPTIONS.find((m) => m.id === state.mood) ?? null,
    [state.mood]
  );

  // Sync subtle CSS mood accent variables on document root
  useEffect(() => {
    const root = document.documentElement;
    if (activeMoodMeta) {
      root.style.setProperty('--universe-mood-accent', activeMoodMeta.accentColor);
      root.style.setProperty('--universe-mood-tint', activeMoodMeta.bgTint);
    } else {
      root.style.setProperty('--universe-mood-accent', '#D9C49A');
      root.style.setProperty('--universe-mood-tint', 'transparent');
    }
  }, [activeMoodMeta]);

  const value: UniverseContextValue = {
    state,
    welcomeMessage,
    activeOccasion,
    todayGiftClaimed,
    toasts,
    dismissToast,
    pushToast,
    setActiveRealm,
    completeIntro,
    replayIntro,
    setSeason,
    setTimeMode,
    setMood,
    collectKey,
    unlockAchievement,
    markLetterUnlocked,
    addWish,
    deleteWish,
    saveBouquet,
    plantSeed,
    waterPlot,
    clearPlot,
    placeDecoration,
    removePlacedDecoration,
    saveConstellation,
    addMemory,
    updatePet,
    claimDailyGift,
    awardCollectible,
  };

  return <UniverseContext.Provider value={value}>{children}</UniverseContext.Provider>;
};

export function useUniverse(): UniverseContextValue {
  const ctx = useContext(UniverseContext);
  if (!ctx) throw new Error('useUniverse must be used within UniverseProvider');
  return ctx;
}
