import React, { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import * as THREE from 'three';
import {
  AtmosphereMode,
  ChapterId,
  EXPERIENCE_CONFIG,
} from './config/experience';
import { REALMS } from './config/universe';
import { useUniverse } from './state/useUniverseStore';
import { useAdaptiveQuality } from './hooks/useAdaptiveQuality';
import { useReducedMotion } from './hooks/useReducedMotion';
import { useAudio } from './hooks/useAudio';
import { Lighting } from './three/Lighting';
import { CameraController } from './three/CameraController';
import {
  FallingPetals,
  FloralBurstEvent,
  FloralBursts,
  PointerSparkleTrail,
  PollenParticles,
  TransitionPetalVeil,
} from './three/Particles';
import { IntroScene } from './scenes/IntroScene';
import { GardenScene } from './scenes/GardenScene';
import { BloomScene } from './scenes/BloomScene';
import { BouquetScene } from './scenes/BouquetScene';
import { ButterflyScene } from './scenes/ButterflyScene';
import { Envelope3D } from './scenes/Envelope3D';
import { EndingScene } from './scenes/EndingScene';
import { LoadingScreen } from './components/LoadingScreen';
import { AudioToggle } from './components/AudioToggle';
import { ChapterNavigation } from './components/ChapterNavigation';
import { ExperienceUI } from './components/ExperienceUI';
import { Letter } from './components/Letter';
import { PostcardModal } from './components/PostcardModal';
import { FallbackGarden } from './components/FallbackGarden';
import { CinematicIntro } from './universe/CinematicIntro';
import { SeasonalOverlay } from './universe/SeasonalOverlay';
import { UniverseHUD } from './universe/UniverseHUD';
import { WorldMapModal } from './universe/WorldMapModal';
import { MoodModal } from './universe/MoodModal';
import { DailyGiftModal } from './universe/DailyGiftModal';
import { MusicBoxModal } from './universe/MusicBoxModal';
import { CollectionModal } from './universe/CollectionModal';

// Lazy-loaded magical realms for crisp initial load & code splitting
const FlowerShopRealm = lazy(() => import('./realms/FlowerShopRealm'));
const LetterHouseRealm = lazy(() => import('./realms/LetterHouseRealm'));
const MagicGreenhouseRealm = lazy(() => import('./realms/MagicGreenhouseRealm'));
const AtenaSkyRealm = lazy(() => import('./realms/AtenaSkyRealm'));
const WishingFountainRealm = lazy(() => import('./realms/WishingFountainRealm'));
const MemoryTreeRealm = lazy(() => import('./realms/MemoryTreeRealm'));
const PetHouseRealm = lazy(() => import('./realms/PetHouseRealm'));
const MoonLakeGamesRealm = lazy(() => import('./realms/MoonLakeGamesRealm'));
const SecretRoomRealm = lazy(() => import('./realms/SecretRoomRealm'));

function checkWebGLSupport(): boolean {
  try {
    const canvas = document.createElement('canvas');
    return !!(
      window.WebGLRenderingContext &&
      (canvas.getContext('webgl2') || canvas.getContext('webgl'))
    );
  } catch {
    return false;
  }
}

export const App: React.FC = () => {
  const {
    state: universe,
    completeIntro,
    setTimeMode,
    collectKey,
  } = useUniverse();

  const quality = useAdaptiveQuality();
  const reducedMotion = useReducedMotion();
  const audio = useAudio();

  const [webglAvailable, setWebglAvailable] = useState<boolean>(() => checkWebGLSupport());
  const [sceneReady, setSceneReady] = useState(false);
  const [tabHidden, setTabHidden] = useState(false);

  // Global Universe Modal States
  const [mapOpen, setMapOpen] = useState(false);
  const [moodOpen, setMoodOpen] = useState(false);
  const [giftOpen, setGiftOpen] = useState(false);
  const [musicOpen, setMusicOpen] = useState(false);
  const [collectionOpen, setCollectionOpen] = useState(false);

  // Main Garden 7-Chapter 3D States (Preserved 100%)
  const [chapter, setChapter] = useState<ChapterId>(0);
  const [transitionKey, setTransitionKey] = useState(0);
  const [atmosphere, setAtmosphere] = useState<AtmosphereMode>('day');
  const [endingTwilight, setEndingTwilight] = useState(0);

  const [budOpening, setBudOpening] = useState(false);
  const [openedBlooms, setOpenedBlooms] = useState<Record<string, boolean>>({});
  const [lastOpenedWish, setLastOpenedWish] = useState<string | null>(null);
  const [bouquetRotY, setBouquetRotY] = useState(0);
  const [bouquetTiltX, setBouquetTiltX] = useState(0);
  const [bouquetZoom, setBouquetZoom] = useState(0);
  const [isDraggingBouquet, setIsDraggingBouquet] = useState(false);
  const [butterflyCount, setButterflyCount] = useState(0);
  const [envelopeOpened, setEnvelopeOpened] = useState(false);
  const [letterModalOpen, setLetterModalOpen] = useState(false);
  const [postcardModalOpen, setPostcardModalOpen] = useState(false);

  // Easter eggs & local floral bursts
  const [ladybugFound, setLadybugFound] = useState(false);
  const [hiddenFlowerFound, setHiddenFlowerFound] = useState(false);
  const [easterWhisper, setEasterWhisper] = useState<string | null>(null);
  const [bursts, setBursts] = useState<FloralBurstEvent[]>([]);

  const whisperTimerRef = useRef<number | null>(null);
  const burstIdRef = useRef(1);
  const dragRef = useRef<{ active: boolean; x: number; y: number; lastSwish: number }>({
    active: false,
    x: 0,
    y: 0,
    lastSwish: 0,
  });
  const wheelLockRef = useRef<number>(0);

  const isMainGarden = universe.activeRealm === 'main-garden';
  const anyGlobalModalOpen =
    mapOpen || moodOpen || giftOpen || musicOpen || collectionOpen || !universe.introSeen;

  // Keep atmosphere synced gently when user chooses Night/Day in Universe HUD
  useEffect(() => {
    setAtmosphere(universe.timeMode === 'night' ? 'evening' : 'day');
  }, [universe.timeMode]);

  useEffect(() => {
    const onVisibility = () => setTabHidden(document.hidden);
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => setSceneReady(true), 750);
    return () => window.clearTimeout(timer);
  }, []);

  // Suggest matching ambient soundscape when switching realms (only switches track choice; never autoplays!)
  useEffect(() => {
    const realmMeta = REALMS.find((r) => r.id === universe.activeRealm);
    if (realmMeta) {
      audio.setTrack(realmMeta.defaultTrack);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [universe.activeRealm]);

  // Graceful Golden Hour -> Starry Twilight evolution in Chapter 07
  useEffect(() => {
    if (!isMainGarden || chapter !== 6) {
      setEndingTwilight(0);
      return;
    }
    if (reducedMotion) {
      setEndingTwilight(0.65);
      return;
    }
    let raf = 0;
    const start = performance.now();
    const duration = 11500;
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / duration);
      setEndingTwilight(p * p * (3 - 2 * p) * 0.92);
      if (p < 1) raf = window.requestAnimationFrame(tick);
    };
    raf = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(raf);
  }, [chapter, isMainGarden, reducedMotion]);

  const showWhisper = useCallback((message: string) => {
    setEasterWhisper(message);
    if (whisperTimerRef.current !== null) {
      window.clearTimeout(whisperTimerRef.current);
    }
    whisperTimerRef.current = window.setTimeout(() => {
      setEasterWhisper(null);
    }, 5600);
  }, []);

  const spawnBurst = useCallback((pos: THREE.Vector3, color: string) => {
    const id = burstIdRef.current++;
    setBursts((prev) => [...prev.slice(-5), { id, position: [pos.x, pos.y, pos.z], color }]);
    window.setTimeout(() => {
      setBursts((prev) => prev.filter((b) => b.id !== id));
    }, 1600);
  }, []);

  const goToChapter = useCallback(
    (next: ChapterId) => {
      setChapter(next);
      setTransitionKey((k) => k + 1);
      if (next !== 5) setLetterModalOpen(false);
      if (next !== 6) setPostcardModalOpen(false);
      audio.playSoftTransition();
    },
    [audio]
  );

  const handleStartJourney = useCallback(() => {
    if (budOpening) return;
    setBudOpening(true);
    audio.playBloomChime(2);
    spawnBurst(new THREE.Vector3(0, 0.35, 0.1), '#ECDAB6');
    window.setTimeout(() => {
      goToChapter(1);
    }, reducedMotion ? 160 : 880);
  }, [budOpening, audio, spawnBurst, goToChapter, reducedMotion]);

  const handleBloomTap = useCallback(
    (id: string, index: number, worldPos: THREE.Vector3, color: string) => {
      const bloomSpec = EXPERIENCE_CONFIG.chapter3.blooms[index];
      setOpenedBlooms((prev) => {
        if (prev[id]) return prev;
        return { ...prev, [id]: true };
      });
      if (bloomSpec) setLastOpenedWish(bloomSpec.message);
      audio.playBloomChime(index);
      spawnBurst(worldPos, color);
    },
    [audio, spawnBurst]
  );

  const handleBloomTriggerById = useCallback(
    (id: string, index: number) => {
      const spec = EXPERIENCE_CONFIG.chapter3.blooms[index];
      if (!spec) return;
      handleBloomTap(
        id,
        index,
        new THREE.Vector3(spec.position[0], spec.position[1] + 0.5, spec.position[2]),
        spec.accentColor
      );
    },
    [handleBloomTap]
  );

  const handleLocalizedFlowerTouch = useCallback(
    (worldPos: THREE.Vector3, color: string) => {
      audio.playBloomChime(Math.floor(Math.random() * 6));
      spawnBurst(worldPos, color);
    },
    [audio, spawnBurst]
  );

  const handleButterflyMagic = useCallback(() => {
    setButterflyCount((c) => c + 1);
    audio.playSparkle();
    spawnBurst(new THREE.Vector3(0, 0.95, 0.25), '#F3DC9F');
  }, [audio, spawnBurst]);

  const handleOpenEnvelope = useCallback(() => {
    setEnvelopeOpened(true);
    audio.playPaperOpen();
    window.setTimeout(() => {
      setLetterModalOpen(true);
    }, reducedMotion ? 100 : 540);
  }, [audio, reducedMotion]);

  const handleReplay = useCallback(() => {
    setBudOpening(false);
    setOpenedBlooms({});
    setLastOpenedWish(null);
    setBouquetRotY(0);
    setBouquetTiltX(0);
    setBouquetZoom(0);
    setButterflyCount(0);
    setEnvelopeOpened(false);
    setLetterModalOpen(false);
    setPostcardModalOpen(false);
    setLadybugFound(false);
    setHiddenFlowerFound(false);
    setEasterWhisper(null);
    setEndingTwilight(0);
    goToChapter(0);
  }, [goToChapter]);

  const handleLadybugFound = useCallback(() => {
    setLadybugFound(true);
    audio.playSparkle();
    showWhisper(EXPERIENCE_CONFIG.easterEggs.ladybug);
  }, [audio, showWhisper]);

  const handleHiddenFlowerFound = useCallback(
    (worldPos: THREE.Vector3) => {
      setHiddenFlowerFound(true);
      audio.playBloomChime(4);
      spawnBurst(worldPos, '#F2D79A');
      showWhisper(EXPERIENCE_CONFIG.easterEggs.hiddenFlower);
    },
    [audio, spawnBurst, showWhisper]
  );

  const handlePetalTap = useCallback(
    (worldPos: THREE.Vector3) => {
      audio.playSparkle();
      spawnBurst(worldPos, '#E8B7C5');
    },
    [audio, spawnBurst]
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (!isMainGarden || letterModalOpen || postcardModalOpen || anyGlobalModalOpen) return;
      if (e.key === 'ArrowDown' || e.key === 'PageDown') {
        setChapter((c) => (c < 6 ? ((c + 1) as ChapterId) : c));
        setTransitionKey((k) => k + 1);
      } else if (e.key === 'ArrowUp' || e.key === 'PageUp') {
        setChapter((c) => (c > 0 ? ((c - 1) as ChapterId) : c));
        setTransitionKey((k) => k + 1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isMainGarden, letterModalOpen, postcardModalOpen, anyGlobalModalOpen]);

  const handleWheel = useCallback(
    (e: React.WheelEvent) => {
      if (!isMainGarden || letterModalOpen || postcardModalOpen || anyGlobalModalOpen) return;

      if (chapter === 3 && Math.abs(e.deltaY) > 4) {
        setBouquetZoom((z) => THREE.MathUtils.clamp(z + e.deltaY * 0.0022, -1.1, 1.2));
        return;
      }

      const now = Date.now();
      if (now - wheelLockRef.current < 950) return;
      if (Math.abs(e.deltaY) < 42) return;

      wheelLockRef.current = now;
      if (e.deltaY > 0 && chapter < 6) {
        if (chapter === 0 && !budOpening) handleStartJourney();
        else goToChapter((chapter + 1) as ChapterId);
      } else if (e.deltaY < 0 && chapter > 0) {
        goToChapter((chapter - 1) as ChapterId);
      }
    },
    [
      isMainGarden,
      chapter,
      letterModalOpen,
      postcardModalOpen,
      anyGlobalModalOpen,
      budOpening,
      handleStartJourney,
      goToChapter,
    ]
  );

  const handleStagePointerDown = useCallback(
    (e: React.PointerEvent) => {
      if (!isMainGarden || chapter !== 3) return;
      dragRef.current = { active: true, x: e.clientX, y: e.clientY, lastSwish: Date.now() };
      setIsDraggingBouquet(true);
    },
    [isMainGarden, chapter]
  );

  const handleStagePointerMove = useCallback(
    (e: React.PointerEvent) => {
      if (!isMainGarden || chapter !== 3 || !dragRef.current.active) return;
      const dx = e.clientX - dragRef.current.x;
      const dy = e.clientY - dragRef.current.y;
      dragRef.current.x = e.clientX;
      dragRef.current.y = e.clientY;
      setBouquetRotY((r) => r + dx * 0.011);
      setBouquetTiltX((tx) => THREE.MathUtils.clamp(tx + dy * 0.005, -0.32, 0.32));

      const now = Date.now();
      if (Math.abs(dx) > 16 && now - dragRef.current.lastSwish > 420) {
        dragRef.current.lastSwish = now;
        audio.playRibbonSwish();
      }
    },
    [isMainGarden, chapter, audio]
  );

  const handleStagePointerUp = useCallback(() => {
    if (!dragRef.current.active) return;
    dragRef.current.active = false;
    setIsDraggingBouquet(false);
  }, []);

  const uiTheme: AtmosphereMode =
    atmosphere === 'evening' ||
    universe.timeMode === 'night' ||
    (isMainGarden && (chapter === 4 || (chapter === 6 && endingTwilight > 0.36)))
      ? 'evening'
      : 'day';

  const renderActiveRealm = () => {
    if (isMainGarden) {
      if (!webglAvailable) {
        return (
          <FallbackGarden
            chapter={chapter}
            setChapter={goToChapter}
            atmosphere={atmosphere}
            onToggleAtmosphere={() => {
              const next = atmosphere === 'day' ? 'evening' : 'day';
              setAtmosphere(next);
              setTimeMode(next === 'evening' ? 'night' : 'day');
            }}
            audioEnabled={audio.enabled}
            onToggleAudio={audio.toggle}
            onReplay={handleReplay}
          />
        );
      }

      return (
        <div
          className={`garden-app theme-${uiTheme} season-${universe.season}`}
          onWheel={handleWheel}
        >
          <LoadingScreen visible={!sceneReady} />

          <div
            className={`canvas-stage ${chapter === 3 ? 'is-draggable' : ''} ${isDraggingBouquet ? 'is-dragging' : ''}`}
            onPointerDown={handleStagePointerDown}
            onPointerMove={handleStagePointerMove}
            onPointerUp={handleStagePointerUp}
            onPointerCancel={handleStagePointerUp}
            onPointerLeave={handleStagePointerUp}
          >
            <Canvas
              shadows={quality.shadows}
              dpr={quality.dpr}
              frameloop={tabHidden || !universe.introSeen ? 'never' : 'always'}
              camera={{ position: [0, 0.88, 4.15], fov: 36, near: 0.1, far: 95 }}
              gl={{
                antialias: quality.antialias,
                powerPreference: 'high-performance',
                toneMapping: THREE.ACESFilmicToneMapping,
                toneMappingExposure: 0.96,
              }}
              onCreated={({ gl }) => {
                setSceneReady(true);
                gl.domElement.addEventListener(
                  'webglcontextlost',
                  (ev) => {
                    ev.preventDefault();
                    setWebglAvailable(false);
                  },
                  false
                );
              }}
            >
              <Lighting
                chapter={chapter}
                atmosphere={atmosphere}
                season={universe.season}
                timeMode={universe.timeMode}
                endingTwilight={endingTwilight}
                shadows={quality.shadows}
                reducedMotion={reducedMotion}
              />

              <CameraController
                chapter={chapter}
                bouquetZoom={bouquetZoom}
                reducedMotion={reducedMotion}
                isMobile={quality.isMobile}
                aspect={quality.aspect}
              />

              <PollenParticles
                count={quality.pollenCount}
                color={uiTheme === 'evening' ? '#F3DC9F' : chapter === 6 ? '#FFE2A8' : '#EED9B4'}
                goldenGlow={chapter === 6 || uiTheme === 'evening'}
                reducedMotion={reducedMotion}
              />
              <PointerSparkleTrail reducedMotion={reducedMotion} />
              <TransitionPetalVeil transitionKey={transitionKey} reducedMotion={reducedMotion} />
              <FallingPetals
                count={quality.petalCount}
                onPetalTap={handlePetalTap}
                reducedMotion={reducedMotion}
              />
              <FloralBursts bursts={bursts} />

              <IntroScene
                active={chapter === 0}
                budOpening={budOpening}
                onBudClick={handleStartJourney}
                reducedMotion={reducedMotion}
              />

              <GardenScene
                active={chapter === 1}
                grassCount={quality.grassCount}
                onLadybugFound={handleLadybugFound}
                onHiddenFlowerFound={handleHiddenFlowerFound}
                onAmbientFlowerTap={handleLocalizedFlowerTouch}
                onGoldenKeyFound={() => {
                  audio.playSparkle();
                  collectKey('key-main-garden');
                }}
                goldenKeyFound={universe.collectedKeys.includes('key-main-garden')}
                ladybugFound={ladybugFound}
                hiddenFlowerFound={hiddenFlowerFound}
                reducedMotion={reducedMotion}
              />

              <BloomScene
                active={chapter === 2}
                openedBlooms={openedBlooms}
                onBloomTap={handleBloomTap}
                atmosphere={uiTheme}
                reducedMotion={reducedMotion}
              />

              <BouquetScene
                active={chapter === 3}
                userRotationY={bouquetRotY}
                userTiltX={bouquetTiltX}
                onFlowerTouch={handleLocalizedFlowerTouch}
                reducedMotion={reducedMotion}
              />

              <ButterflyScene
                active={chapter === 4}
                magicTriggerCount={butterflyCount}
                onButterflyTap={handleButterflyMagic}
                reducedMotion={reducedMotion}
              />

              <Envelope3D
                active={chapter === 5}
                opened={envelopeOpened}
                onEnvelopeTap={handleOpenEnvelope}
                reducedMotion={reducedMotion}
              />

              <EndingScene
                active={chapter === 6}
                endingTwilight={endingTwilight}
                grassCount={quality.grassCount}
                reducedMotion={reducedMotion}
              />
            </Canvas>
          </div>

          <div className="film-grain-overlay" aria-hidden="true" />
          <div className="vignette-overlay" aria-hidden="true" />

          <AudioToggle
            audioEnabled={audio.enabled}
            onToggleAudio={audio.toggle}
            atmosphere={atmosphere}
            onToggleAtmosphere={() => {
              const next = atmosphere === 'day' ? 'evening' : 'day';
              setAtmosphere(next);
              setTimeMode(next === 'evening' ? 'night' : 'day');
            }}
          />

          <ChapterNavigation currentChapter={chapter} onSelectChapter={goToChapter} />

          <ExperienceUI
            chapter={chapter}
            atmosphere={uiTheme}
            budOpening={budOpening}
            openedBlooms={openedBlooms}
            lastOpenedWish={lastOpenedWish}
            butterflyTriggered={butterflyCount > 0}
            envelopeOpened={envelopeOpened}
            easterWhisper={easterWhisper}
            onDismissWhisper={() => setEasterWhisper(null)}
            onStartJourney={handleStartJourney}
            onNextChapter={() => {
              if (chapter < 6) goToChapter((chapter + 1) as ChapterId);
            }}
            onBloomTriggerById={handleBloomTriggerById}
            onZoomIn={() => setBouquetZoom((z) => THREE.MathUtils.clamp(z - 0.35, -1.1, 1.2))}
            onZoomOut={() => setBouquetZoom((z) => THREE.MathUtils.clamp(z + 0.35, -1.1, 1.2))}
            onButterflyMagic={handleButterflyMagic}
            onOpenEnvelope={handleOpenEnvelope}
            onDownloadPostcard={() => {
              audio.playSparkle();
              setPostcardModalOpen(true);
            }}
            onReplay={handleReplay}
          />

          <Letter
            open={letterModalOpen}
            onClose={() => setLetterModalOpen(false)}
            onContinue={() => goToChapter(6)}
          />

          <PostcardModal
            open={postcardModalOpen}
            onClose={() => setPostcardModalOpen(false)}
            onDownloaded={() => audio.playSparkle()}
          />
        </div>
      );
    }

    return (
      <Suspense
        fallback={
          <div className="realm-loading-veil" dir="rtl">
            <span>در حال ورود به بخش باغ...</span>
          </div>
        }
      >
        {universe.activeRealm === 'flower-shop' && (
          <FlowerShopRealm
            onFlowerAddSound={(idx) => audio.playBloomChime(idx)}
            onSparkleSound={() => audio.playSparkle()}
          />
        )}
        {universe.activeRealm === 'letter-house' && (
          <LetterHouseRealm onPaperOpenSound={() => audio.playPaperOpen()} />
        )}
        {universe.activeRealm === 'magic-greenhouse' && (
          <MagicGreenhouseRealm
            onWaterSound={() => audio.playWaterDrop()}
            onBloomSound={(idx) => audio.playBloomChime(idx)}
          />
        )}
        {universe.activeRealm === 'atena-sky' && (
          <AtenaSkyRealm
            onSparkleSound={() => audio.playSparkle()}
            reducedMotion={reducedMotion}
          />
        )}
        {universe.activeRealm === 'wishing-fountain' && (
          <WishingFountainRealm
            onSparkleSound={() => audio.playSparkle()}
            reducedMotion={reducedMotion}
          />
        )}
        {universe.activeRealm === 'memory-tree' && (
          <MemoryTreeRealm onSparkleSound={() => audio.playSparkle()} />
        )}
        {universe.activeRealm === 'pet-house' && (
          <PetHouseRealm onSparkleSound={() => audio.playSparkle()} />
        )}
        {universe.activeRealm === 'moon-lake' && (
          <MoonLakeGamesRealm
            onSparkleSound={() => audio.playSparkle()}
            onChimeSound={(idx) => audio.playBloomChime(idx)}
          />
        )}
        {universe.activeRealm === 'secret-room' && (
          <SecretRoomRealm reducedMotion={reducedMotion} />
        )}
      </Suspense>
    );
  };

  return (
    <div
      className={`universe-root season-${universe.season} time-${universe.timeMode} ${universe.mood ? `mood-${universe.mood}` : ''}`}
    >
      {/* Persistent Seasonal & Mood Ambient Atmosphere */}
      <SeasonalOverlay reducedMotion={reducedMotion} />

      {/* Active Realm (Main 3D Garden or any of the 9 Magical Locations) */}
      {renderActiveRealm()}

      {/* Persistent Minimal Luxury Universe Top Bar & Welcome Ribbon */}
      {universe.introSeen && (
        <UniverseHUD
          audioPlaying={audio.enabled && !audio.muted}
          onOpenMap={() => setMapOpen(true)}
          onOpenGift={() => setGiftOpen(true)}
          onOpenMusic={() => setMusicOpen(true)}
          onOpenMood={() => setMoodOpen(true)}
          onOpenCollection={() => setCollectionOpen(true)}
        />
      )}

      {/* Full-Screen Cinematic Introduction (first visit or replay) */}
      {!universe.introSeen && (
        <CinematicIntro
          onComplete={() => {
            completeIntro();
            audio.playSoftTransition();
          }}
          reducedMotion={reducedMotion}
        />
      )}

      {/* Global Interactive Modals */}
      <WorldMapModal open={mapOpen} onClose={() => setMapOpen(false)} />
      <MoodModal
        open={moodOpen}
        onClose={() => setMoodOpen(false)}
        onApplyMoodTrack={(tr) => {
          audio.setTrack(tr);
          audio.play();
        }}
      />
      <DailyGiftModal
        open={giftOpen}
        onClose={() => setGiftOpen(false)}
        onSparkle={() => audio.playSparkle()}
      />
      <MusicBoxModal
        open={musicOpen}
        onClose={() => setMusicOpen(false)}
        audio={audio}
      />
      <CollectionModal
        open={collectionOpen}
        onClose={() => setCollectionOpen(false)}
      />
    </div>
  );
};

export default App;
