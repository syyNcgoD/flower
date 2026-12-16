import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import * as THREE from 'three';
import {
  AtmosphereMode,
  ChapterId,
  EXPERIENCE_CONFIG,
} from './config/experience';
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
  const quality = useAdaptiveQuality();
  const reducedMotion = useReducedMotion();
  const audio = useAudio();

  const [webglAvailable, setWebglAvailable] = useState<boolean>(() => checkWebGLSupport());
  const [sceneReady, setSceneReady] = useState(false);
  const [tabHidden, setTabHidden] = useState(false);

  const [chapter, setChapter] = useState<ChapterId>(0);
  const [transitionKey, setTransitionKey] = useState(0);
  const [atmosphere, setAtmosphere] = useState<AtmosphereMode>('day');
  const [endingTwilight, setEndingTwilight] = useState(0);

  // Interactive chapter states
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

  useEffect(() => {
    const onVisibility = () => setTabHidden(document.hidden);
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => setSceneReady(true), 800);
    return () => window.clearTimeout(timer);
  }, []);

  // Graceful Golden Hour -> Starry Twilight evolution in Chapter 07
  useEffect(() => {
    if (chapter !== 6) {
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
      // Smooth ease into twilight starry glow while keeping blooms visible
      setEndingTwilight(p * p * (3 - 2 * p) * 0.92);
      if (p < 1) raf = window.requestAnimationFrame(tick);
    };
    raf = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(raf);
  }, [chapter, reducedMotion]);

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
      if (letterModalOpen || postcardModalOpen) return;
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
  }, [letterModalOpen, postcardModalOpen]);

  const handleWheel = useCallback(
    (e: React.WheelEvent) => {
      if (letterModalOpen || postcardModalOpen) return;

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
    [chapter, letterModalOpen, postcardModalOpen, budOpening, handleStartJourney, goToChapter]
  );

  const handleStagePointerDown = useCallback(
    (e: React.PointerEvent) => {
      if (chapter !== 3) return;
      dragRef.current = { active: true, x: e.clientX, y: e.clientY, lastSwish: Date.now() };
      setIsDraggingBouquet(true);
    },
    [chapter]
  );

  const handleStagePointerMove = useCallback(
    (e: React.PointerEvent) => {
      if (chapter !== 3 || !dragRef.current.active) return;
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
    [chapter, audio]
  );

  const handleStagePointerUp = useCallback(() => {
    if (!dragRef.current.active) return;
    dragRef.current.active = false;
    setIsDraggingBouquet(false);
  }, []);

  // Automatically switch UI ink to luminous ivory-gold on deep botanical Chapter 05 gallery & Chapter 07 twilight
  const uiTheme: AtmosphereMode =
    atmosphere === 'evening' || chapter === 4 || (chapter === 6 && endingTwilight > 0.36)
      ? 'evening'
      : 'day';

  if (!webglAvailable) {
    return (
      <FallbackGarden
        chapter={chapter}
        setChapter={goToChapter}
        atmosphere={atmosphere}
        onToggleAtmosphere={() => setAtmosphere((a) => (a === 'day' ? 'evening' : 'day'))}
        audioEnabled={audio.enabled}
        onToggleAudio={audio.toggle}
        onReplay={handleReplay}
      />
    );
  }

  return (
    <div
      className={`garden-app theme-${uiTheme}`}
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
          frameloop={tabHidden ? 'never' : 'always'}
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

          {/* Chapter 01 — A Quiet Beginning */}
          <IntroScene
            active={chapter === 0}
            budOpening={budOpening}
            onBudClick={handleStartJourney}
            reducedMotion={reducedMotion}
          />

          {/* Chapter 02 — The Secret Garden */}
          <GardenScene
            active={chapter === 1}
            grassCount={quality.grassCount}
            onLadybugFound={handleLadybugFound}
            onHiddenFlowerFound={handleHiddenFlowerFound}
            onAmbientFlowerTap={handleLocalizedFlowerTouch}
            ladybugFound={ladybugFound}
            hiddenFlowerFound={hiddenFlowerFound}
            reducedMotion={reducedMotion}
          />

          {/* Chapter 03 — Make Something Bloom */}
          <BloomScene
            active={chapter === 2}
            openedBlooms={openedBlooms}
            onBloomTap={handleBloomTap}
            atmosphere={uiTheme}
            reducedMotion={reducedMotion}
          />

          {/* Chapter 04 — A Bouquet Made for Atena */}
          <BouquetScene
            active={chapter === 3}
            userRotationY={bouquetRotY}
            userTiltX={bouquetTiltX}
            onFlowerTouch={handleLocalizedFlowerTouch}
            reducedMotion={reducedMotion}
          />

          {/* Chapter 05 — 3D Floral ATENA Name Sculpture */}
          <ButterflyScene
            active={chapter === 4}
            magicTriggerCount={butterflyCount}
            onButterflyTap={handleButterflyMagic}
            reducedMotion={reducedMotion}
          />

          {/* Chapter 06 — A Letter in the Garden */}
          <Envelope3D
            active={chapter === 5}
            opened={envelopeOpened}
            onEnvelopeTap={handleOpenEnvelope}
            reducedMotion={reducedMotion}
          />

          {/* Chapter 07 — Golden Hour to Starry Twilight Ending */}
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
        onToggleAtmosphere={() => setAtmosphere((a) => (a === 'day' ? 'evening' : 'day'))}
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
};

export default App;
