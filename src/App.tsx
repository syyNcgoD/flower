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
  PollenParticles,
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
import { downloadBotanicalPostcard } from './components/Postcard';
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
  const [atmosphere, setAtmosphere] = useState<AtmosphereMode>('day');

  // Interactive chapter states
  const [budOpening, setBudOpening] = useState(false);
  const [openedBlooms, setOpenedBlooms] = useState<Record<string, boolean>>({});
  const [bouquetRotY, setBouquetRotY] = useState(0);
  const [bouquetTiltX, setBouquetTiltX] = useState(0);
  const [bouquetZoom, setBouquetZoom] = useState(0);
  const [isDraggingBouquet, setIsDraggingBouquet] = useState(false);
  const [butterflyCount, setButterflyCount] = useState(0);
  const [envelopeOpened, setEnvelopeOpened] = useState(false);
  const [letterModalOpen, setLetterModalOpen] = useState(false);

  // Easter eggs & local floral bursts
  const [ladybugFound, setLadybugFound] = useState(false);
  const [hiddenFlowerFound, setHiddenFlowerFound] = useState(false);
  const [easterWhisper, setEasterWhisper] = useState<string | null>(null);
  const [bursts, setBursts] = useState<FloralBurstEvent[]>([]);

  const whisperTimerRef = useRef<number | null>(null);
  const burstIdRef = useRef(1);
  const dragRef = useRef<{ active: boolean; x: number; y: number }>({ active: false, x: 0, y: 0 });
  const wheelLockRef = useRef<number>(0);

  // Suspend GPU animation when browser tab is hidden
  useEffect(() => {
    const onVisibility = () => setTabHidden(document.hidden);
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  // Ensure loading veil dismisses promptly even on slower WebGL init
  useEffect(() => {
    const timer = window.setTimeout(() => setSceneReady(true), 950);
    return () => window.clearTimeout(timer);
  }, []);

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
      if (next !== 5) setLetterModalOpen(false);
      audio.playSoftTransition();
    },
    [audio]
  );

  // Chapter 01 CTA: Open flower bud, release pollen, glide smoothly into Secret Garden
  const handleStartJourney = useCallback(() => {
    if (budOpening) return;
    setBudOpening(true);
    audio.playBloomChime(2);
    spawnBurst(new THREE.Vector3(0, 0.55, 0), '#ECDAB6');
    window.setTimeout(() => {
      goToChapter(1);
    }, reducedMotion ? 160 : 880);
  }, [budOpening, audio, spawnBurst, goToChapter, reducedMotion]);

  // Chapter 03 flower bloom interaction
  const handleBloomTap = useCallback(
    (id: string, index: number, worldPos: THREE.Vector3, color: string) => {
      setOpenedBlooms((prev) => {
        if (prev[id]) return prev;
        return { ...prev, [id]: true };
      });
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

  // Chapter 05 butterfly tap -> luminous ATENA particle trail
  const handleButterflyMagic = useCallback(() => {
    setButterflyCount((c) => c + 1);
    audio.playSparkle();
    spawnBurst(new THREE.Vector3(0, 1.55, 0.35), '#F3DC9F');
  }, [audio, spawnBurst]);

  // Chapter 06 envelope opening animation + letter reveal
  const handleOpenEnvelope = useCallback(() => {
    setEnvelopeOpened(true);
    audio.playPaperOpen();
    window.setTimeout(() => {
      setLetterModalOpen(true);
    }, reducedMotion ? 100 : 560);
  }, [audio, reducedMotion]);

  // Chapter 07 full experience replay reset
  const handleReplay = useCallback(() => {
    setBudOpening(false);
    setOpenedBlooms({});
    setBouquetRotY(0);
    setBouquetTiltX(0);
    setBouquetZoom(0);
    setButterflyCount(0);
    setEnvelopeOpened(false);
    setLetterModalOpen(false);
    setLadybugFound(false);
    setHiddenFlowerFound(false);
    setEasterWhisper(null);
    goToChapter(0);
  }, [goToChapter]);

  // Easter Eggs A, B, D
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

  // Keyboard chapter navigation (non-intrusive, skips while letter modal is open)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (letterModalOpen) return;
      if (e.key === 'ArrowDown' || e.key === 'PageDown') {
        setChapter((c) => (c < 6 ? ((c + 1) as ChapterId) : c));
      } else if (e.key === 'ArrowUp' || e.key === 'PageUp') {
        setChapter((c) => (c > 0 ? ((c - 1) as ChapterId) : c));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [letterModalOpen]);

  // Gentle scroll-wheel transitions & Chapter 04 bouquet safe zoom
  const handleWheel = useCallback(
    (e: React.WheelEvent) => {
      if (letterModalOpen) return;

      // In Chapter 04, mouse wheel provides subtle safe zoom on the bouquet
      if (chapter === 3 && Math.abs(e.deltaY) > 4) {
        setBouquetZoom((z) => THREE.MathUtils.clamp(z + e.deltaY * 0.0022, -1.0, 1.1));
        return;
      }

      const now = Date.now();
      if (now - wheelLockRef.current < 950) return;
      if (Math.abs(e.deltaY) < 42) return;

      wheelLockRef.current = now;
      if (e.deltaY > 0 && chapter < 6) {
        if (chapter === 0 && !budOpening) {
          handleStartJourney();
        } else {
          goToChapter((chapter + 1) as ChapterId);
        }
      } else if (e.deltaY < 0 && chapter > 0) {
        goToChapter((chapter - 1) as ChapterId);
      }
    },
    [chapter, letterModalOpen, budOpening, handleStartJourney, goToChapter]
  );

  // Chapter 04 bouquet interactive pointer drag (desktop mouse + mobile finger)
  const handleStagePointerDown = useCallback(
    (e: React.PointerEvent) => {
      if (chapter !== 3) return;
      dragRef.current = { active: true, x: e.clientX, y: e.clientY };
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
      setBouquetTiltX((tx) => THREE.MathUtils.clamp(tx + dy * 0.005, -0.35, 0.35));
    },
    [chapter]
  );

  const handleStagePointerUp = useCallback(() => {
    if (!dragRef.current.active) return;
    dragRef.current.active = false;
    setIsDraggingBouquet(false);
  }, []);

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
      className={`garden-app theme-${atmosphere}`}
      onWheel={handleWheel}
    >
      <LoadingScreen visible={!sceneReady} />

      {/* Persistent Single WebGL Canvas */}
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
          camera={{ position: [0, 0.85, 3.45], fov: 36, near: 0.1, far: 90 }}
          gl={{
            antialias: quality.antialias,
            powerPreference: 'high-performance',
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.08,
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
            shadows={quality.shadows}
          />

          <CameraController
            chapter={chapter}
            bouquetZoom={bouquetZoom}
            reducedMotion={reducedMotion}
            isMobile={quality.isMobile}
            aspect={quality.aspect}
          />

          {/* Atmospheric drifting pollen & clickable falling petals (Easter Egg B) */}
          <PollenParticles
            count={quality.pollenCount}
            color={atmosphere === 'evening' ? '#F3DC9F' : chapter === 6 ? '#FFE2A8' : '#EED9B4'}
            goldenGlow={chapter === 6 || atmosphere === 'evening'}
            reducedMotion={reducedMotion}
          />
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

          {/* Chapter 02 — The Secret Garden (+ Easter Eggs A & D) */}
          <GardenScene
            active={chapter === 1}
            grassCount={quality.grassCount}
            onLadybugFound={handleLadybugFound}
            onHiddenFlowerFound={handleHiddenFlowerFound}
            ladybugFound={ladybugFound}
            hiddenFlowerFound={hiddenFlowerFound}
            reducedMotion={reducedMotion}
          />

          {/* Chapter 03 — Make Something Bloom */}
          <BloomScene
            active={chapter === 2}
            openedBlooms={openedBlooms}
            onBloomTap={handleBloomTap}
            atmosphere={atmosphere}
            reducedMotion={reducedMotion}
          />

          {/* Chapter 04 — A Bouquet Made for Atena (also gentle backdrop for Chapter 05) */}
          <BouquetScene
            active={chapter === 3}
            isButterflyBackdrop={chapter === 4}
            userRotationY={bouquetRotY}
            userTiltX={bouquetTiltX}
            reducedMotion={reducedMotion}
          />

          {/* Chapter 05 — A Little Butterfly Surprise */}
          <ButterflyScene
            active={chapter === 4}
            magicTriggerCount={butterflyCount}
            onButterflyTap={handleButterflyMagic}
            reducedMotion={reducedMotion}
          />

          {/* Chapter 06 — A Letter in the Garden (Floating 3D Envelope + Wax Seal) */}
          <Envelope3D
            active={chapter === 5}
            opened={envelopeOpened}
            onEnvelopeTap={handleOpenEnvelope}
            reducedMotion={reducedMotion}
          />

          {/* Chapter 07 — A Beautiful Ending (Golden Hour) */}
          <EndingScene
            active={chapter === 6}
            grassCount={quality.grassCount}
            reducedMotion={reducedMotion}
          />
        </Canvas>
      </div>

      {/* Subtle photographic film grain & warm vignette */}
      <div className="film-grain-overlay" aria-hidden="true" />
      <div className="vignette-overlay" aria-hidden="true" />

      {/* Top Controls: Day/Evening Easter Egg C + Optional Audio Toggle */}
      <AudioToggle
        audioEnabled={audio.enabled}
        onToggleAudio={audio.toggle}
        atmosphere={atmosphere}
        onToggleAtmosphere={() => setAtmosphere((a) => (a === 'day' ? 'evening' : 'day'))}
      />

      {/* Discreet Chapter Navigation */}
      <ChapterNavigation currentChapter={chapter} onSelectChapter={goToChapter} />

      {/* Editorial Persian Narrative UI */}
      <ExperienceUI
        chapter={chapter}
        atmosphere={atmosphere}
        budOpening={budOpening}
        openedBlooms={openedBlooms}
        butterflyTriggered={butterflyCount > 0}
        envelopeOpened={envelopeOpened}
        easterWhisper={easterWhisper}
        onDismissWhisper={() => setEasterWhisper(null)}
        onStartJourney={handleStartJourney}
        onNextChapter={() => {
          if (chapter < 6) goToChapter((chapter + 1) as ChapterId);
        }}
        onBloomTriggerById={handleBloomTriggerById}
        onZoomIn={() => setBouquetZoom((z) => THREE.MathUtils.clamp(z - 0.32, -1.0, 1.1))}
        onZoomOut={() => setBouquetZoom((z) => THREE.MathUtils.clamp(z + 0.32, -1.0, 1.1))}
        onButterflyMagic={handleButterflyMagic}
        onOpenEnvelope={handleOpenEnvelope}
        onDownloadPostcard={() => {
          audio.playSparkle();
          downloadBotanicalPostcard();
        }}
        onReplay={handleReplay}
      />

      {/* Chapter 06 Tactile Paper Letter Overlay */}
      <Letter
        open={letterModalOpen}
        onClose={() => setLetterModalOpen(false)}
        onContinue={() => goToChapter(6)}
      />
    </div>
  );
};

export default App;
