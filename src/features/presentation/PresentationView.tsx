import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useStoryboardStore } from '../../shared/store/useStoryboardStore';
import { resolveFormatSpec, getSceneDetailVisibility } from '../../domain/formatConfig';
import { isPresetVisible } from '../../domain/customFields';
import { PATH_BY_STEP } from '../wizard/wizardPaths';
import {
  ChevronLeft,
  ChevronRight,
  X,
  LayoutTemplate,
  Play,
  Pause,
  MessageSquare,
  Video,
  Maximize,
  Minimize,
  NotebookTabs,
} from 'lucide-react';

// Wählbare Anzeigedauer je Bild im Autoplay (ms).
const SLIDE_DURATIONS = [3000, 5000, 8000] as const;

export default function PresentationView() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const scenes = useStoryboardStore((s) => s.scenes);
  const imageUrls = useStoryboardStore((s) => s.imageUrls);
  const fieldDefinitions = useStoryboardStore((s) => s.fieldDefinitions);
  const productType = useStoryboardStore((s) => s.metaData.productType);
  const customMedium = useStoryboardStore((s) => s.metaData.customMedium);
  const complexity = useStoryboardStore((s) => s.metaData.complexity);
  const features = resolveFormatSpec(productType, customMedium);
  const {
    soundEffects: showSoundEffects,
    location: showLocation,
    materials: showMaterials,
  } = getSceneDetailVisibility(productType, complexity, customMedium);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [durationMs, setDurationMs] = useState<number>(SLIDE_DURATIONS[0]);
  const [showNotes, setShowNotes] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [fullscreenError, setFullscreenError] = useState(false);
  const presentationRef = useRef<HTMLElement>(null);
  const touchStart = useRef<{ x: number; y: number } | null>(null);

  const totalScenes = scenes.length;
  const currentScene = scenes[currentIndex];

  useEffect(() => {
    let timer: number;
    if (isPlaying && currentScene) {
      timer = window.setTimeout(() => {
        if (currentIndex < totalScenes - 1) {
          setCurrentIndex((prev) => prev + 1);
        } else {
          setIsPlaying(false);
        }
      }, durationMs);
    }
    return () => clearTimeout(timer);
  }, [isPlaying, currentIndex, currentScene, totalScenes, durationMs]);

  useEffect(() => {
    if (currentIndex >= totalScenes && totalScenes > 0) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setCurrentIndex(totalScenes - 1);
    }
  }, [totalScenes, currentIndex]);

  const handleNext = () => {
    setIsPlaying(false);
    if (currentIndex < totalScenes - 1) {
      setCurrentIndex((prev) => prev + 1);
    }
  };

  const handlePrev = () => {
    setIsPlaying(false);
    if (currentIndex > 0) {
      setCurrentIndex((prev) => prev - 1);
    }
  };

  useEffect(() => {
    const syncFullscreen = () =>
      setIsFullscreen(document.fullscreenElement === presentationRef.current);
    document.addEventListener('fullscreenchange', syncFullscreen);
    return () => document.removeEventListener('fullscreenchange', syncFullscreen);
  }, []);

  async function toggleFullscreen() {
    try {
      if (document.fullscreenElement === presentationRef.current) {
        await document.exitFullscreen();
      } else {
        await presentationRef.current?.requestFullscreen();
      }
      setFullscreenError(false);
    } catch {
      setFullscreenError(true);
    }
  }

  function handleTouchStart(event: React.TouchEvent<HTMLElement>) {
    const target = event.target;
    if (
      event.touches.length !== 1 ||
      (target instanceof Element && target.closest('button, a, input, textarea, select, summary'))
    ) {
      touchStart.current = null;
      return;
    }
    touchStart.current = { x: event.touches[0].clientX, y: event.touches[0].clientY };
  }

  function handleTouchEnd(event: React.TouchEvent<HTMLElement>) {
    const start = touchStart.current;
    touchStart.current = null;
    if (!start || event.changedTouches.length !== 1) return;
    const dx = start.x - event.changedTouches[0].clientX;
    const dy = start.y - event.changedTouches[0].clientY;
    if (Math.abs(dx) < 60 || Math.abs(dx) <= Math.abs(dy) * 1.5) return;
    if (dx > 0) handleNext();
    else handlePrev();
  }

  // Zurück dorthin, woher die Präsentation gestartet wurde; bei direktem Aufruf
  // (kein Verlauf) in den aktuellen Wizard-Schritt.
  const wizardPath = useStoryboardStore((s) => PATH_BY_STEP[s.activeStep]);
  const location = useLocation();
  const handleExit = () => {
    if (location.key !== 'default') navigate(-1);
    else navigate(wizardPath, { replace: true });
  };

  useLayoutEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (document.fullscreenElement === presentationRef.current) return;
        handleExit();
        return;
      }

      const target = e.target;
      const isInteractiveTarget =
        target instanceof HTMLElement &&
        (target.isContentEditable ||
          Boolean(
            target.closest(
              'button, a[href], input, textarea, select, summary, [role="button"], [role="link"], [role="textbox"], [role="checkbox"], [role="radio"], [role="switch"], [role="slider"], [role="spinbutton"], [role="combobox"], [role="listbox"], [role="menuitem"], [role="option"], [role="tab"]',
            ),
          ));

      if (isInteractiveTarget) return;

      if (e.key === 'ArrowRight' || e.key === ' ') {
        e.preventDefault();
        handleNext();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handlePrev();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentIndex, totalScenes]); // Re-bind on index change so handlers have fresh state

  if (totalScenes === 0) {
    return (
      <div className="flex min-h-screen w-full flex-col items-center justify-center bg-slate-900 text-slate-100">
        <LayoutTemplate className="mb-4 h-16 w-16 text-slate-600" strokeWidth={1} />
        <h2 className="mb-2 text-xl font-medium">{t('presentation.emptyTitle')}</h2>
        <p className="mb-8 text-slate-400">{t('presentation.emptyDesc')}</p>
        <button
          type="button"
          onClick={handleExit}
          className="min-h-11 rounded-lg bg-slate-800 px-6 font-medium transition-[background-color,transform] motion-safe:active:scale-[0.96] hover:bg-slate-700"
        >
          {t('presentation.exit')}
        </button>
      </div>
    );
  }

  if (!currentScene) return null;

  const imageUrl = imageUrls[currentScene.id];

  return (
    <main
      ref={presentationRef}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className="relative flex min-h-screen w-full flex-col bg-slate-950 text-slate-50"
    >
      {/* Top Bar Overlay */}
      <div className="absolute top-0 left-0 right-0 z-10 flex items-center justify-between gap-1 bg-gradient-to-b from-slate-950/80 to-transparent p-2 sm:p-4">
        <div className="rounded-full bg-slate-900/60 px-3 py-1 text-sm font-medium tabular-nums text-slate-300 backdrop-blur-sm">
          {currentIndex + 1} / {totalScenes}
        </div>

        <div className="flex gap-1 sm:gap-4">
          <button
            type="button"
            onClick={() =>
              setDurationMs((d) => {
                const list = SLIDE_DURATIONS as readonly number[];
                return list[(list.indexOf(d) + 1) % list.length];
              })
            }
            className="flex h-11 items-center justify-center rounded-full bg-slate-900/60 px-3 text-sm font-medium tabular-nums text-slate-300 backdrop-blur-sm transition-colors hover:bg-slate-800 hover:text-white"
            aria-label={t('presentation.speedLabel', { s: durationMs / 1000 })}
            title={t('presentation.speedLabel', { s: durationMs / 1000 })}
          >
            {durationMs / 1000}&nbsp;s
          </button>
          <button
            type="button"
            onClick={() => setIsPlaying(!isPlaying)}
            className="flex h-11 w-11 items-center justify-center rounded-full bg-slate-900/60 text-slate-300 backdrop-blur-sm transition-colors hover:bg-slate-800 hover:text-white"
            aria-label={isPlaying ? t('presentation.pause') : t('presentation.play')}
            title={isPlaying ? t('presentation.pause') : t('presentation.play')}
          >
            <span className="relative block h-5 w-5" aria-hidden="true">
              <Pause
                className={`absolute inset-0 h-5 w-5 transition-[opacity,transform,filter] duration-200 ease-[cubic-bezier(0.2,0,0,1)] motion-reduce:scale-100 motion-reduce:blur-0 motion-reduce:transition-none ${
                  isPlaying ? 'scale-100 opacity-100 blur-0' : 'scale-25 opacity-0 blur-[4px]'
                }`}
                strokeWidth={2}
              />
              <Play
                className={`absolute inset-0 ml-0.5 h-5 w-5 transition-[opacity,transform,filter] duration-200 ease-[cubic-bezier(0.2,0,0,1)] motion-reduce:scale-100 motion-reduce:blur-0 motion-reduce:transition-none ${
                  isPlaying ? 'scale-25 opacity-0 blur-[4px]' : 'scale-100 opacity-100 blur-0'
                }`}
                strokeWidth={2}
              />
            </span>
          </button>
          <button
            type="button"
            onClick={() => setShowNotes((value) => !value)}
            className="inline-flex size-11 items-center justify-center rounded-full bg-slate-900/60 text-slate-300 backdrop-blur-sm transition-colors hover:bg-slate-800 hover:text-white"
            aria-label={t('presentation.notes')}
            aria-pressed={showNotes}
            title={t('presentation.notes')}
          >
            <NotebookTabs className="h-5 w-5" aria-hidden="true" />
          </button>
          {'requestFullscreen' in document.documentElement && (
            <button
              type="button"
              onClick={toggleFullscreen}
              className="inline-flex size-11 items-center justify-center rounded-full bg-slate-900/60 text-slate-300 backdrop-blur-sm transition-colors hover:bg-slate-800 hover:text-white"
              aria-label={t(
                isFullscreen ? 'presentation.exitFullscreen' : 'presentation.fullscreen',
              )}
              title={t(isFullscreen ? 'presentation.exitFullscreen' : 'presentation.fullscreen')}
            >
              {isFullscreen ? (
                <Minimize className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Maximize className="h-5 w-5" aria-hidden="true" />
              )}
            </button>
          )}
          <button
            type="button"
            onClick={handleExit}
            className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-slate-900/60 text-slate-300 backdrop-blur-sm transition-colors hover:bg-slate-800 hover:text-white"
            title={t('presentation.exit')}
            aria-label={t('presentation.exit')}
          >
            <X className="h-5 w-5" />
          </button>
        </div>
      </div>
      {fullscreenError && (
        <p
          role="alert"
          className="absolute top-16 right-4 z-20 rounded bg-red-900 p-2 text-sm text-white"
        >
          {t('presentation.fullscreenError')}
        </p>
      )}

      {/* Main Content Area */}
      <div
        className={`flex flex-1 flex-col overflow-hidden ${features.hasImage ? '' : 'pt-20 sm:pt-24'}`}
      >
        {/* Image Section — hidden for audio-only formats */}
        {features.hasImage && (
          <div className="relative flex flex-1 items-center justify-center p-8 pb-4">
            {imageUrl ? (
              <img
                src={imageUrl}
                alt={currentScene.altText || ''}
                className="image-edge max-h-full max-w-full rounded-lg object-contain shadow-2xl"
              />
            ) : (
              <div className="flex aspect-video w-full max-w-3xl items-center justify-center rounded-lg border-2 border-dashed border-slate-800 bg-slate-900/50">
                <span className="text-white">{t('scene.noImage')}</span>
              </div>
            )}
          </div>
        )}

        {/* Text Section */}
        <div className="flex shrink-0 flex-col items-center p-8 pt-4">
          <div className="w-full max-w-4xl space-y-4">
            {currentScene.text && (
              <div className="flex items-start gap-3 rounded-lg bg-slate-800/50 p-4 border border-slate-700/50">
                <MessageSquare className="mt-1 h-5 w-5 shrink-0 text-slate-400" />
                <p className="min-w-0 text-xl leading-relaxed text-slate-100 [overflow-wrap:anywhere]">
                  {currentScene.text}
                </p>
              </div>
            )}
            {currentScene.action && (
              <div className="flex items-start gap-3 rounded-lg bg-slate-800/50 p-4 border border-slate-700/50">
                <Video className="mt-1 h-5 w-5 shrink-0 text-slate-400" />
                <div>
                  <h3 className="mb-1 text-xs font-semibold tracking-wider text-slate-500 uppercase">
                    {t(`scene.${features.actionLabel}`)}
                  </h3>
                  <p className="min-w-0 text-xl leading-relaxed text-slate-100 italic [overflow-wrap:anywhere]">
                    {currentScene.action}
                  </p>
                </div>
              </div>
            )}

            {showSoundEffects && currentScene.audio?.soundEffects && (
              <FieldBlock label={t('presentation.sound')} value={currentScene.audio.soundEffects} />
            )}
            {showLocation && currentScene.location && (
              <FieldBlock label={t('presentation.location')} value={currentScene.location} />
            )}
            {showMaterials && currentScene.materials?.length ? (
              <FieldBlock
                label={t(`scene.${features.materialsLabel ?? 'materialsLabel'}`)}
                value={currentScene.materials.join(', ')}
              />
            ) : null}

            {/* Custom Fields — nur Felder mit aktiver Definition, mit Label. */}
            {currentScene.customFields &&
              (fieldDefinitions ?? []).map((definition) => {
                if (!isPresetVisible(definition.key, productType, complexity, customMedium))
                  return null;
                const value = currentScene.customFields?.[definition.key];
                if (!value) return null;
                return (
                  <div key={definition.key}>
                    <h3 className="mb-1 text-xs font-semibold tracking-wider text-slate-500 uppercase">
                      {definition.label}
                    </h3>
                    <p className="text-lg leading-relaxed text-slate-300 [overflow-wrap:anywhere]">
                      {value}
                    </p>
                  </div>
                );
              })}
          </div>
        </div>
      </div>

      {showNotes && (
        <aside
          aria-label={t('presentation.notes')}
          className="max-h-[40vh] overflow-y-auto border-t border-slate-700 bg-slate-900 px-6 py-4"
        >
          <h2 className="mb-3 text-lg font-semibold">
            {currentScene.title || t('presentation.sceneNumber', { n: currentIndex + 1 })}
          </h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {currentScene.action && (
              <FieldBlock label={t(`scene.${features.actionLabel}`)} value={currentScene.action} />
            )}
            {currentScene.text && (
              <FieldBlock label={t('presentation.text')} value={currentScene.text} />
            )}
            {showSoundEffects && currentScene.audio?.soundEffects && (
              <FieldBlock label={t('presentation.sound')} value={currentScene.audio.soundEffects} />
            )}
            {showLocation && currentScene.location && (
              <FieldBlock label={t('presentation.location')} value={currentScene.location} />
            )}
            {showMaterials && currentScene.materials.length > 0 && (
              <FieldBlock
                label={t(`scene.${features.materialsLabel ?? 'materialsLabel'}`)}
                value={currentScene.materials.join(', ')}
              />
            )}
          </div>
        </aside>
      )}

      {/* Navigation Overlays */}
      <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center px-4">
        <button
          onClick={handlePrev}
          disabled={currentIndex === 0}
          className="pointer-events-auto inline-flex h-12 w-12 items-center justify-center rounded-full bg-slate-900/80 text-white backdrop-blur-sm transition-[color,background-color,opacity] hover:bg-slate-800 disabled:opacity-0"
          aria-label={t('presentation.prev')}
        >
          <ChevronLeft className="h-8 w-8" />
        </button>
      </div>
      <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4">
        <button
          onClick={handleNext}
          disabled={currentIndex === totalScenes - 1}
          className="pointer-events-auto inline-flex h-12 w-12 items-center justify-center rounded-full bg-slate-900/80 text-white backdrop-blur-sm transition-[color,background-color,opacity] hover:bg-slate-800 disabled:opacity-0"
          aria-label={t('presentation.next')}
        >
          <ChevronRight className="h-8 w-8" />
        </button>
      </div>
    </main>
  );
}

function FieldBlock({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <h3 className="mb-1 text-xs font-semibold tracking-wider text-slate-500 uppercase">
        {label}
      </h3>
      <p className="text-lg leading-relaxed text-slate-300 [overflow-wrap:anywhere]">{value}</p>
    </div>
  );
}
