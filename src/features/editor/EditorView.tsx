import { Fragment } from 'react';
import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import type { Announcements, DragEndEvent, UniqueIdentifier } from '@dnd-kit/core';
import {
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import A4Page from '../../shared/ui/A4Page';
import SceneCard from './SceneCard';
import EditorWorkspace from './EditorWorkspace';
import { useStoryboardStore } from '../../shared/store/useStoryboardStore';
import { MAX_SCENES } from '../../domain/projectCodec';
import FieldConfigDialog from './FieldConfigDialog';
import SceneNavigator from './SceneNavigator';
import WizardSteps from '../wizard/WizardSteps';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { useShallow } from 'zustand/react/shallow';
import {
  ChevronDown,
  ChevronUp,
  LayoutTemplate,
  Film,
  Camera,
  MonitorPlay,
  Headphones,
  Mic,
  Scissors,
  PenTool,
  Smartphone,
  Users,
  Sparkles,
} from 'lucide-react';
import type { ProductType } from '../../domain/types';

const EMPTY_STATE_ICONS: Record<ProductType, React.ElementType> = {
  shortFilm: Film,
  explainerVideo: MonitorPlay,
  fotostory: Camera,
  audioPlay: Headphones,
  podcast: Mic,
  stopMotion: Scissors,
  comic: PenTool,
  socialMediaClip: Smartphone,
  roleplay: Users,
  custom: Sparkles,
};
import PrePlanningSection from './PrePlanningSection';

export default function EditorView() {
  const { t } = useTranslation();
  const [fieldDialogOpen, setFieldDialogOpen] = useState(false);
  const fieldConfigButtonRef = useRef<HTMLButtonElement | null>(null);
  const closeFieldDialog = useCallback(() => {
    setFieldDialogOpen(false);
    window.setTimeout(() => fieldConfigButtonRef.current?.focus(), 0);
  }, []);

  const sceneIds = useStoryboardStore(useShallow((s) => s.scenes.map((x) => x.id)));
  const numScenes = sceneIds.length;

  const productType = useStoryboardStore((state) => state.metaData.productType);
  const metaData = useStoryboardStore((state) => state.metaData);
  const collapseAllScenes = useStoryboardStore((state) => state.collapseAllScenes);
  const isAllCollapsed = useStoryboardStore((state) => {
    if (state.scenes.length === 0) return false;
    return state.scenes.every((s) => state.collapsedScenes[s.id] === true);
  });

  const addScene = useStoryboardStore((s) => s.addScene);
  const moveScene = useStoryboardStore((s) => s.moveScene);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      moveScene(String(active.id), String(over.id));
    }
  }

  // Übersetzte Screenreader-Ansagen (dnd-kit-Defaults sind Englisch).
  const position = (id: UniqueIdentifier) => sceneIds.indexOf(String(id)) + 1;
  const announcements: Announcements = {
    onDragStart: ({ active }) => t('dnd.pickedUp', { pos: position(active.id) }),
    onDragOver: ({ over }) =>
      over ? t('dnd.movedOver', { pos: position(over.id) }) : t('dnd.noTarget'),
    onDragEnd: ({ over }) =>
      over ? t('dnd.dropped', { pos: position(over.id) }) : t('dnd.cancelled'),
    onDragCancel: () => t('dnd.cancelled'),
  };
  const screenReaderInstructions = { draggable: t('dnd.instructions') };

  useEffect(() => {
    const handleBeforePrint = () => {
      document.querySelectorAll('details').forEach((d) => {
        d.setAttribute('data-print-open', d.open ? 'true' : 'false');
        d.setAttribute('open', '');
      });
    };
    const handleAfterPrint = () => {
      document.querySelectorAll('details').forEach((d) => {
        if (d.getAttribute('data-print-open') === 'false') {
          d.removeAttribute('open');
        }
        d.removeAttribute('data-print-open');
      });
    };
    window.addEventListener('beforeprint', handleBeforePrint);
    window.addEventListener('afterprint', handleAfterPrint);
    return () => {
      window.removeEventListener('beforeprint', handleBeforePrint);
      window.removeEventListener('afterprint', handleAfterPrint);
    };
  }, []);

  // Recovery artifact retains the previous single-editor flow with the current codec.
  const Workspace = import.meta.env.MODE === 'recovery' ? Fragment : EditorWorkspace;
  return (
    <Workspace>
      <A4Page>
        <WizardSteps />
        {/* Wizard Navigation */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-2 print:hidden">
          <button
            type="button"
            onClick={() => useStoryboardStore.getState().setWizardStep('setup')}
            className="flex min-h-11 min-w-0 max-w-full items-center rounded-lg px-2 text-left text-sm font-medium text-slate-500 transition-[color,background-color,transform] motion-safe:active:scale-[0.96] hover:bg-slate-100 hover:text-blue-600"
          >
            {t('wizard.backToSetup')}
          </button>

          <button
            type="button"
            onClick={() => useStoryboardStore.getState().setWizardStep('review')}
            className="min-h-11 min-w-0 max-w-full rounded-lg bg-blue-600 px-6 text-sm font-semibold text-white shadow-sm transition-[background-color,box-shadow,transform] motion-safe:active:scale-[0.96] hover:bg-blue-500"
          >
            {t('wizard.review')}
          </button>
        </div>
        {/* Dokument-Kopf: Projektkontext auf Bildschirm, Druck und PDF */}
        <header className="mb-8 border-b border-slate-200 pb-5">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
            <h1 className="min-w-0 text-balance text-2xl font-bold tracking-tight text-slate-900 [overflow-wrap:anywhere] print:text-xl">
              {metaData.projectName.trim() || t('editor.docUntitled')}
            </h1>
            <span className="inline-flex items-center rounded-md bg-blue-50 px-2 py-0.5 text-sm font-medium text-blue-700 print:bg-transparent print:px-0 print:text-slate-600">
              {t(`format.${metaData.productType}`)}
            </span>
          </div>
          {(metaData.topic.trim() ||
            metaData.subject.trim() ||
            metaData.groupMembers.length > 0) && (
            <dl className="mt-2.5 flex flex-wrap gap-x-6 gap-y-1 text-sm text-slate-600">
              {metaData.topic.trim() && (
                <div className="flex min-w-0 gap-1.5">
                  <dt className="font-medium text-slate-500">{t('editor.docTopic')}:</dt>
                  <dd className="min-w-0 [overflow-wrap:anywhere]">{metaData.topic}</dd>
                </div>
              )}
              {metaData.subject.trim() && (
                <div className="flex min-w-0 gap-1.5">
                  <dt className="font-medium text-slate-500">{t('editor.docSubject')}:</dt>
                  <dd className="min-w-0 [overflow-wrap:anywhere]">{metaData.subject}</dd>
                </div>
              )}
              {metaData.groupMembers.length > 0 && (
                <div className="flex min-w-0 gap-1.5">
                  <dt className="font-medium text-slate-500">{t('editor.docGroup')}:</dt>
                  <dd className="min-w-0 [overflow-wrap:anywhere]">
                    {metaData.groupMembers.join(', ')}
                  </dd>
                </div>
              )}
            </dl>
          )}
        </header>
        {/* Pre-Planning */}
        <PrePlanningSection />

        {/* Szenen */}
        <section className="mt-8">
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="text-base font-semibold text-slate-700">{t('editor.storyboard')}</h2>
            <span className="hidden h-px min-w-0 flex-1 bg-slate-200 sm:block" aria-hidden="true" />
            <button
              type="button"
              ref={fieldConfigButtonRef}
              onClick={() => setFieldDialogOpen(true)}
              className="min-h-11 min-w-0 max-w-full rounded-lg px-3 text-sm font-semibold text-blue-700 transition-colors hover:bg-blue-50 print:hidden"
            >
              {t('editor.configureFields')}
            </button>
          </div>
          <SceneNavigator />
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={handleDragEnd}
            accessibility={{ announcements, screenReaderInstructions }}
          >
            <SortableContext items={sceneIds} strategy={verticalListSortingStrategy}>
              <div className="mt-4 space-y-3">
                {numScenes > 1 && (
                  <div className="flex justify-end print:hidden">
                    <button
                      type="button"
                      onClick={() => collapseAllScenes(!isAllCollapsed)}
                      className="inline-flex min-h-11 items-center gap-1.5 rounded-lg px-2 text-xs font-semibold text-slate-500 transition-[color,background-color,transform] motion-safe:active:scale-[0.96] hover:bg-slate-100 hover:text-slate-700"
                    >
                      {isAllCollapsed ? (
                        <>
                          <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
                          {t('editor.expandAll', 'Alle ausklappen')}
                        </>
                      ) : (
                        <>
                          <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
                          {t('editor.collapseAll', 'Alle einklappen')}
                        </>
                      )}
                    </button>
                  </div>
                )}
                {numScenes === 0 && (
                  <>
                    <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-12 text-center text-slate-500 print:hidden">
                      {(() => {
                        const Icon = EMPTY_STATE_ICONS[productType] ?? LayoutTemplate;
                        return <Icon className="h-8 w-8 text-slate-400" strokeWidth={1.5} />;
                      })()}
                      <p className="text-sm">
                        {t(
                          // eslint-disable-next-line @typescript-eslint/no-explicit-any
                          `editor.emptyState${productType.charAt(0).toUpperCase() + productType.slice(1)}` as any,
                          t('editor.emptyStateCustom'),
                        )}
                      </p>
                    </div>
                  </>
                )}
                {sceneIds.map((id) => (
                  <SceneCard key={id} sceneId={id} />
                ))}
              </div>
            </SortableContext>
          </DndContext>

          <button
            type="button"
            onClick={addScene}
            disabled={numScenes >= MAX_SCENES}
            className="mt-4 min-h-12 w-full rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 text-sm font-semibold text-slate-600 transition-colors hover:border-blue-400 hover:bg-blue-50 hover:text-blue-700 focus-visible:border-blue-500 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:border-slate-300 disabled:hover:bg-slate-50 disabled:hover:text-slate-600 print:hidden"
          >
            {numScenes >= MAX_SCENES
              ? t('editor.maxScenes', { max: MAX_SCENES })
              : t('editor.addScene')}
          </button>
        </section>
      </A4Page>
      <FieldConfigDialog open={fieldDialogOpen} onClose={closeFieldDialog} />
    </Workspace>
  );
}
