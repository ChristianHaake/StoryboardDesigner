import { memo, useState, useRef, useEffect } from 'react';
import type { ChangeEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import type { Scene } from '../../domain/types';
import { useStoryboardStore } from '../../shared/store/useStoryboardStore';
import { useShallow } from 'zustand/react/shallow';
import { resizeImage } from '../../shared/utils/imageResizer';
import AutoResizeTextarea from '../../shared/ui/AutoResizeTextarea';
import CommentThread from './CommentThread';
import {
  resolveFormatSpec,
  getSceneDetailVisibility,
  getEffectiveProductType,
} from '../../domain/formatConfig';
import { labelClass } from '../../shared/ui/fieldStyles';
import { MAX_SCENES } from '../../domain/projectCodec';
import SceneHeader from './scene/SceneHeader';
import SceneMedia from './scene/SceneMedia';
import SceneCustomFields from './scene/SceneCustomFields';
import { useCommaSeparatedDraft } from '../../shared/hooks/useCommaSeparatedDraft';

const EMPTY_FIELD_DEFINITIONS: NonNullable<
  ReturnType<typeof useStoryboardStore.getState>['fieldDefinitions']
> = [];
const EMPTY_COMMENTS: NonNullable<Scene['comments']> = [];

interface SceneCardProps {
  sceneId: string;
}

function SceneCardGate({ sceneId }: SceneCardProps) {
  const { scene, orderIndex, previousSceneId, nextSceneId } = useStoryboardStore(
    useShallow((state) => {
      const index = state.scenes.findIndex((item) => item.id === sceneId);
      return {
        scene: index >= 0 ? state.scenes[index] : undefined,
        orderIndex: index,
        previousSceneId: index > 0 ? (state.scenes[index - 1]?.id ?? null) : null,
        nextSceneId:
          index >= 0 && index < state.scenes.length - 1
            ? (state.scenes[index + 1]?.id ?? null)
            : null,
      };
    }),
  );
  if (!scene) return null;
  return (
    <SceneCardContent
      sceneId={sceneId}
      scene={scene}
      orderIndex={orderIndex}
      previousSceneId={previousSceneId}
      nextSceneId={nextSceneId}
    />
  );
}

interface SceneCardContentProps extends SceneCardProps {
  scene: Scene;
  orderIndex: number;
  previousSceneId: string | null;
  nextSceneId: string | null;
}

function SceneCardContent({
  sceneId,
  scene,
  orderIndex,
  previousSceneId,
  nextSceneId,
}: SceneCardContentProps) {
  const { t } = useTranslation();
  const n = orderIndex + 1;
  const productType = useStoryboardStore((s) => s.metaData.productType);
  const customMedium = useStoryboardStore((s) => s.metaData.customMedium);
  const features = resolveFormatSpec(productType, customMedium);
  const visual = features.hasImage; // false = reine Audioformate (kein Bild/Szene-Bezug)

  const imageUrl = useStoryboardStore((s) => s.imageUrls[sceneId] ?? null);
  const fieldDefinitions = useStoryboardStore(
    (state) => state.fieldDefinitions ?? EMPTY_FIELD_DEFINITIONS,
  );
  const isCollapsed = useStoryboardStore((state) => state.collapsedScenes[sceneId] ?? false);
  const updateScene = useStoryboardStore((state) => state.updateScene);
  const setSceneImage = useStoryboardStore((s) => s.setSceneImage);
  const sceneLimitReached = useStoryboardStore((s) => s.scenes.length >= MAX_SCENES);
  const feedbackMode = useStoryboardStore((s) => s.feedbackMode);
  const complexity = useStoryboardStore((s) => s.metaData.complexity);

  const [imageError, setImageError] = useState(false);
  const [isTooTall, setIsTooTall] = useState(false);
  const cardRef = useRef<HTMLElement | null>(null);

  const materials = useCommaSeparatedDraft(scene.materials, (values) =>
    updateScene(scene.id, { materials: values }),
  );

  useEffect(() => {
    if (!cardRef.current) return;
    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        setIsTooTall(entry.contentRect.height > 900);
      }
    });
    observer.observe(cardRef.current);
    return () => observer.disconnect();
  }, []);

  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: sceneId,
  });

  const {
    soundEffects: showSoundEffects,
    location: showLocation,
    materials: showMaterials,
  } = getSceneDetailVisibility(productType, complexity, customMedium);

  async function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    // Zurücksetzen, damit dieselbe Datei erneut wählbar ist.
    event.target.value = '';
    if (!file) return;
    try {
      setSceneImage(sceneId, await resizeImage(file));
      setImageError(false);
    } catch (error: unknown) {
      console.warn('Bild konnte nicht verarbeitet werden:', error);
      setImageError(true);
    }
  }

  return (
    <article
      ref={(node) => {
        setNodeRef(node);
        if (node) {
          // Sync with local ref for ResizeObserver
          cardRef.current = node;
        }
      }}
      id={`scene-${scene.id}`}
      tabIndex={-1}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={`group relative scroll-mt-24 break-inside-avoid rounded-xl border border-slate-200/80 bg-white p-5 shadow-sm transition-[border-color,box-shadow] hover:border-slate-300 hover:shadow-md focus-visible:border-blue-400 sm:p-6 print:rounded-none print:border-slate-300 print:p-3 print:shadow-none ${
        isDragging ? 'z-10 border-blue-300 bg-white opacity-95 shadow-xl' : ''
      }`}
    >
      <SceneHeader
        scene={scene}
        n={n}
        productType={getEffectiveProductType(productType, customMedium)}
        previousSceneId={previousSceneId}
        nextSceneId={nextSceneId}
        sceneLimitReached={sceneLimitReached}
        isCollapsed={isCollapsed}
        attributes={attributes}
        listeners={listeners}
      />

      {!isCollapsed && (
        <>
          <div className="scene-editor-layout flex gap-5 max-sm:flex-col max-sm:gap-4">
            {/* Medien-Feld */}
            {features.hasImage && (
              <SceneMedia
                scene={scene}
                n={n}
                imageUrl={imageUrl}
                imageError={imageError}
                onFileChange={handleFileChange}
              />
            )}

            <div className="min-w-0 flex-1 space-y-3.5">
              {/* === IMMER SICHTBAR (SIMPLE) === */}
              <div>
                <label className={labelClass} htmlFor={`action-${scene.id}`}>
                  {t(`scene.${features.actionLabel}`)}
                </label>
                <AutoResizeTextarea
                  id={`action-${scene.id}`}
                  placeholder={t(`scene.${features.actionPlaceholder}`)}
                  value={scene.action}
                  onChange={(e) => updateScene(scene.id, { action: e.target.value })}
                />
              </div>
              <div>
                <label className={labelClass} htmlFor={`text-${scene.id}`}>
                  {t(`scene.${features.textLabel}`)}
                </label>
                <AutoResizeTextarea
                  id={`text-${scene.id}`}
                  placeholder={t(`scene.${features.textPlaceholder}`)}
                  value={scene.text}
                  onChange={(e) => updateScene(scene.id, { text: e.target.value })}
                />
              </div>

              {(showSoundEffects || showLocation) && (
                <>
                  {showSoundEffects && (
                    <div>
                      <label className={labelClass} htmlFor={`soundEffects-${scene.id}`}>
                        {t('scene.soundLabel')}
                      </label>
                      <AutoResizeTextarea
                        id={`soundEffects-${scene.id}`}
                        placeholder={t('scene.soundPlaceholder')}
                        value={scene.audio?.soundEffects ?? ''}
                        onChange={(e) =>
                          updateScene(scene.id, {
                            audio: { ...scene.audio, soundEffects: e.target.value },
                          })
                        }
                      />
                    </div>
                  )}
                  {showLocation && (
                    <div>
                      <label className={labelClass} htmlFor={`location-${scene.id}`}>
                        {t('scene.locationLabel')}
                      </label>
                      <AutoResizeTextarea
                        id={`location-${scene.id}`}
                        placeholder={t('scene.locationPlaceholder')}
                        value={scene.location ?? ''}
                        onChange={(e) => updateScene(scene.id, { location: e.target.value })}
                      />
                    </div>
                  )}
                </>
              )}

              {showMaterials && (
                <div>
                  <label className={labelClass} htmlFor={`materials-${scene.id}`}>
                    {t(`scene.${features.materialsLabel ?? 'materialsLabel'}`)}
                  </label>
                  <AutoResizeTextarea
                    id={`materials-${scene.id}`}
                    placeholder={
                      visual
                        ? t('scene.materialsPlaceholderVisual')
                        : t('scene.materialsPlaceholder')
                    }
                    value={materials.draft}
                    onChange={(e) => materials.change(e.target.value)}
                    onBlur={materials.normalize}
                  />
                </div>
              )}

              <SceneCustomFields
                scene={scene}
                fieldDefinitions={fieldDefinitions}
                productType={productType}
                complexity={complexity}
                customMedium={customMedium}
              />
            </div>
          </div>

          {feedbackMode && (
            <CommentThread
              sceneId={scene.id}
              sceneNumber={n}
              comments={scene.comments ?? EMPTY_COMMENTS}
            />
          )}
        </>
      )}

      {isTooTall && !isCollapsed && (
        <div className="mt-4 rounded-md border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800 print:hidden">
          {t(
            'scene.heightWarning',
            'Hinweis: Diese Szene ist sehr lang und könnte beim PDF-Druck auf zwei Seiten aufgeteilt werden.',
          )}
        </div>
      )}
    </article>
  );
}

// updateScene erhält Referenzen unveränderter Szenen — memo verhindert,
// dass jeder Tastendruck alle Karten re-rendert.
export default memo(SceneCardGate);
