import { useTranslation } from 'react-i18next';
import { useStoryboardStore } from '../../../shared/store/useStoryboardStore';
import type { ProductType, Scene } from '../../../domain/types';
import type { useSortable } from '@dnd-kit/sortable';
import { GripVertical, Copy, Trash2, ChevronDown, ArrowUp, ArrowDown } from 'lucide-react';

type Sortable = ReturnType<typeof useSortable>;

interface SceneHeaderProps {
  scene: Scene;
  n: number;
  productType: ProductType;
  previousSceneId: string | null;
  nextSceneId: string | null;
  sceneLimitReached: boolean;
  isCollapsed: boolean;
  attributes: Sortable['attributes'];
  listeners: Sortable['listeners'];
}

export default function SceneHeader({
  scene,
  n,
  productType,
  previousSceneId,
  nextSceneId,
  sceneLimitReached,
  isCollapsed,
  attributes,
  listeners,
}: SceneHeaderProps) {
  const { t } = useTranslation();
  const updateScene = useStoryboardStore((state) => state.updateScene);
  const duplicateScene = useStoryboardStore((state) => state.duplicateScene);
  const deleteScene = useStoryboardStore((state) => state.deleteScene);
  const moveScene = useStoryboardStore((state) => state.moveScene);
  const toggleSceneCollapse = useStoryboardStore((state) => state.toggleSceneCollapse);
  return (
    <div className="mb-3 flex min-h-11 flex-wrap items-center justify-between gap-3 print:min-h-0">
      <h3 className="flex min-w-0 flex-1 basis-40 items-center gap-2.5 text-sm font-semibold text-slate-700">
        <span
          aria-hidden="true"
          className="inline-flex size-6 items-center justify-center rounded-md bg-blue-50 text-xs font-bold text-blue-700 tabular-nums print:bg-transparent print:text-slate-700"
        >
          {n}
        </span>
        <input
          type="text"
          value={scene.title}
          placeholder={t(productType === 'podcast' ? 'scene.titlePodcast' : 'scene.title', { n })}
          onChange={(e) => updateScene(scene.id, { title: e.target.value })}
          className="min-h-11 min-w-0 flex-1 border-none bg-transparent p-0 text-sm font-semibold text-slate-700 placeholder-slate-500 focus:ring-0 print:min-h-0"
          aria-label={t(productType === 'podcast' ? 'scene.titlePodcast' : 'scene.title', { n })}
        />
      </h3>
      <div className="flex shrink-0 items-center gap-1 print:hidden max-sm:w-full max-sm:justify-end">
        <button
          type="button"
          {...attributes}
          {...listeners}
          aria-label={t('scene.move', { n })}
          title={t('scene.move', { n })}
          className="inline-flex size-11 cursor-grab touch-none items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-800 active:cursor-grabbing"
        >
          <GripVertical className="w-[18px] h-[18px]" strokeWidth={1.5} aria-hidden="true" />
        </button>
        <div className="flex items-center gap-1 opacity-60 transition-opacity group-focus-within:opacity-100 group-hover:opacity-100 max-sm:opacity-100 pointer-coarse:opacity-100">
          <button
            type="button"
            onClick={() => previousSceneId && moveScene(scene.id, previousSceneId)}
            disabled={!previousSceneId}
            aria-label={t('scene.moveUp', { n })}
            title={t('scene.moveUp', { n })}
            className="inline-flex size-11 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-800 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ArrowUp className="w-[18px] h-[18px]" strokeWidth={1.5} aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => nextSceneId && moveScene(scene.id, nextSceneId)}
            disabled={!nextSceneId}
            aria-label={t('scene.moveDown', { n })}
            title={t('scene.moveDown', { n })}
            className="inline-flex size-11 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-800 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ArrowDown className="w-[18px] h-[18px]" strokeWidth={1.5} aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => duplicateScene(scene.id)}
            disabled={sceneLimitReached}
            aria-label={t('scene.duplicate', { n })}
            title={t('scene.duplicate', { n })}
            className="inline-flex size-11 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-800 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Copy className="w-[18px] h-[18px]" strokeWidth={1.5} aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => deleteScene(scene.id)}
            aria-label={t('scene.delete', { n })}
            title={t('scene.delete', { n })}
            className="inline-flex size-11 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-red-50 hover:text-red-700"
          >
            <Trash2 className="w-[18px] h-[18px]" strokeWidth={1.5} aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => toggleSceneCollapse(scene.id)}
            aria-expanded={!isCollapsed}
            aria-label={
              isCollapsed
                ? t('editor.expandAll', 'Ausklappen')
                : t('editor.collapseAll', 'Einklappen')
            }
            title={
              isCollapsed
                ? t('editor.expandAll', 'Ausklappen')
                : t('editor.collapseAll', 'Einklappen')
            }
            className="inline-flex size-11 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-800"
          >
            <ChevronDown
              className={`h-[18px] w-[18px] transition-transform ${isCollapsed ? '' : 'rotate-180'}`}
              strokeWidth={1.5}
              aria-hidden="true"
            />
          </button>
        </div>
      </div>
    </div>
  );
}
