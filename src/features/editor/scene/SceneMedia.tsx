import './scene-media.css';
import type { ChangeEventHandler } from 'react';
import { useTranslation } from 'react-i18next';
import { X } from 'lucide-react';
import { useStoryboardStore } from '../../../shared/store/useStoryboardStore';
import type { Scene } from '../../../domain/types';
import AutoResizeTextarea from '../../../shared/ui/AutoResizeTextarea';
import { labelClass } from '../../../shared/ui/fieldStyles';

interface SceneMediaProps {
  scene: Scene;
  n: number;
  imageUrl: string | null;
  imageError: boolean;
  onFileChange: ChangeEventHandler<HTMLInputElement>;
}

export default function SceneMedia({
  scene,
  n,
  imageUrl,
  imageError,
  onFileChange,
}: SceneMediaProps) {
  const { t } = useTranslation();
  const updateScene = useStoryboardStore((state) => state.updateScene);
  const removeSceneImage = useStoryboardStore((state) => state.removeSceneImage);
  return (
    <div
      className={`scene-editor-media relative w-72 shrink-0 max-sm:w-full ${imageUrl ? '' : 'print:hidden'}`}
    >
      <div className="mb-1.5 flex items-center justify-between">
        <span className="text-sm font-medium text-slate-700 print:text-xs">
          {t('scene.imageLabel')}
        </span>
      </div>
      {imageUrl ? (
        <div className="relative group">
          <label
            htmlFor={`image-upload-${scene.id}`}
            aria-label={t('scene.imageReplace', { n })}
            className="block w-full cursor-pointer overflow-hidden rounded-lg"
          >
            <img
              src={imageUrl}
              alt={scene.altText?.trim() ? scene.altText : t('scene.imageAlt', { n })}
              className={`image-edge aspect-video w-full max-sm:aspect-video print:aspect-video print:rounded-none ${
                scene.imageFit === 'contain' ? 'object-contain bg-slate-900' : 'object-cover'
              }`}
            />
          </label>
          <div className="absolute bottom-2 left-2 flex gap-1 opacity-0 transition-opacity group-hover:opacity-100 focus-within:opacity-100 pointer-coarse:opacity-100 print:hidden">
            <button
              type="button"
              onClick={() =>
                updateScene(scene.id, {
                  imageFit: scene.imageFit === 'contain' ? 'cover' : 'contain',
                })
              }
              aria-label={
                scene.imageFit === 'contain'
                  ? t('scene.fitCover', 'Füllen')
                  : t('scene.fitContain', 'Einpassen')
              }
              title={
                scene.imageFit === 'contain'
                  ? t('scene.fitCover', 'Füllen')
                  : t('scene.fitContain', 'Einpassen')
              }
              className="inline-flex min-h-11 items-center justify-center rounded-lg bg-slate-900/75 px-3 text-xs font-medium text-white backdrop-blur-md transition-[background-color,transform] motion-safe:active:scale-[0.96] hover:bg-slate-900"
            >
              {scene.imageFit === 'contain'
                ? t('scene.fitCover', 'Füllen')
                : t('scene.fitContain', 'Einpassen')}
            </button>
          </div>
          <button
            type="button"
            onClick={() => removeSceneImage(scene.id)}
            aria-label={t('scene.imageRemove', { n })}
            title={t('scene.imageRemove', { n })}
            className="absolute top-2 right-2 inline-flex size-11 items-center justify-center rounded-lg bg-white/95 text-slate-700 shadow-md transition-colors hover:bg-red-50 hover:text-red-700 print:hidden"
          >
            <X className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
          </button>
        </div>
      ) : (
        <label
          htmlFor={`image-upload-${scene.id}`}
          className="flex flex-col aspect-video w-full cursor-pointer items-center justify-center rounded-lg border border-dashed border-slate-300 bg-slate-50 p-4 text-center text-sm font-medium text-slate-500 transition-colors hover:border-blue-400 hover:bg-blue-50 hover:text-blue-700 max-sm:aspect-video print:aspect-video print:border-slate-300"
        >
          <span className="print:hidden">
            <span className="mb-1 block font-semibold text-slate-700">{t('scene.imageAdd')}</span>
            <span className="text-xs font-normal text-slate-500">
              {t('scene.imageInstruction')}
            </span>
          </span>
        </label>
      )}
      <input
        id={`image-upload-${scene.id}`}
        type="file"
        accept="image/png,image/jpeg"
        aria-invalid={imageError || undefined}
        aria-describedby={imageError ? `image-error-${scene.id}` : undefined}
        className="sr-only"
        onChange={onFileChange}
      />
      {imageError && (
        <p
          id={`image-error-${scene.id}`}
          role="alert"
          className="mt-2 text-sm text-red-600 print:hidden"
        >
          {t('scene.imageError')}
        </p>
      )}
      {imageUrl && (
        <div className="mt-2 print:hidden">
          <label className={labelClass} htmlFor={`alt-${scene.id}`}>
            {t('scene.altLabel')}
          </label>
          <AutoResizeTextarea
            id={`alt-${scene.id}`}
            placeholder={t('scene.altPlaceholder')}
            value={scene.altText ?? ''}
            onChange={(e) => updateScene(scene.id, { altText: e.target.value })}
          />
        </div>
      )}
    </div>
  );
}
