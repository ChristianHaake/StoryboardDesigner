import { useEffect, useId, useRef, useState } from 'react';
import type { ChangeEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { FileText, Play, Printer, Redo, Undo } from 'lucide-react';
import { redo as historyRedo, undo as historyUndo } from '../../domain/history';
import { useDocumentActions } from '../../features/document/useDocumentActions';
import { useStoryboardStore } from '../../shared/store/useStoryboardStore';
import { clearAutosave } from '../../shared/utils/persistence';
import { buttonPrimary, buttonSecondary } from '../../shared/ui/fieldStyles';
import { confirmAction } from '../../shared/ui/confirm';
import { useNavigate } from 'react-router-dom';
import FileMenu from './FileMenu';
import './ActionBar.css';

export default function ActionBar() {
  const { t } = useTranslation();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const exportMenuRef = useRef<HTMLDivElement>(null);
  const exportTriggerRef = useRef<HTMLButtonElement>(null);
  const [exportMenuOpen, setExportMenuOpen] = useState(false);
  const exportMenuId = useId();
  const navigate = useNavigate();
  const activeStep = useStoryboardStore((state) => state.activeStep);
  const hasScenes = useStoryboardStore((state) => state.scenes.length > 0);
  const canUndo = useStoryboardStore((state) => state.canUndo);
  const canRedo = useStoryboardStore((state) => state.canRedo);
  const { saveBusy, pdfBusy, saveProject, exportPdf, print } = useDocumentActions();

  useEffect(() => {
    if (!exportMenuOpen) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!exportMenuRef.current?.contains(event.target as Node)) setExportMenuOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      setExportMenuOpen(false);
      exportTriggerRef.current?.focus();
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [exportMenuOpen]);

  function chooseExport(action: () => void) {
    setExportMenuOpen(false);
    exportTriggerRef.current?.focus();
    action();
  }

  async function handleReset() {
    const state = useStoryboardStore.getState();
    if (state.hasContent && !(await confirmAction(t('topbar.confirmReset'), t('topbar.reset')))) {
      return;
    }
    state.resetProject();
    void clearAutosave();
    state.setSuccessMessage(t('topbar.resetSuccess'));
  }

  async function handleImportFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    const state = useStoryboardStore.getState();
    if (
      state.hasContent &&
      !(await confirmAction(t('topbar.confirmReplace'), t('confirm.replace')))
    ) {
      return;
    }
    const zipHandler = await import('../../shared/utils/zipHandler');
    try {
      const { project, images } = await zipHandler.importProject(file);
      useStoryboardStore.getState().loadProject(project, images, true);
      useStoryboardStore.getState().setSuccessMessage(t('topbar.loadSuccess'));
      state.clearErrorMessage();
    } catch (err: unknown) {
      state.setErrorMessage(
        err instanceof zipHandler.ImportError ? err.message : t('topbar.importFailed'),
      );
    }
  }

  return (
    <>
      <section className="project-action-bar print:hidden" aria-label={t('topbar.actions')}>
        <div className="project-action-bar__inner">
          <span id="project-action-bar-require-scene" className="sr-only">
            {t('topbar.needScenes')}
          </span>
          <div className="project-action-bar__group project-action-bar__group--file">
            <FileMenu
              onLoad={() => fileInputRef.current?.click()}
              onSave={() => void saveProject()}
              onReset={() => void handleReset()}
              saveBusy={saveBusy}
            />
          </div>
          {activeStep === 'editor' || activeStep === 'review' || activeStep === 'export' ? (
            <>
              <div className="project-action-bar__group project-action-bar__group--history">
                <button
                  type="button"
                  onClick={historyUndo}
                  disabled={!canUndo}
                  aria-label={t('topbar.undo')}
                  title={t('topbar.undo')}
                  className={`${buttonSecondary} min-h-11 px-3`}
                >
                  <Undo className="h-[18px] w-[18px]" strokeWidth={1.8} aria-hidden="true" />
                  <span className="project-action-bar__label">{t('topbar.undo')}</span>
                </button>
                <button
                  type="button"
                  onClick={historyRedo}
                  disabled={!canRedo}
                  aria-label={t('topbar.redo')}
                  title={t('topbar.redo')}
                  className={`${buttonSecondary} min-h-11 px-3`}
                >
                  <Redo className="h-[18px] w-[18px]" strokeWidth={1.8} aria-hidden="true" />
                  <span className="project-action-bar__label">{t('topbar.redo')}</span>
                </button>
              </div>
              {(activeStep === 'editor' || activeStep === 'review') && (
                <div className="project-action-bar__group project-action-bar__group--export">
                  <div className="project-action-bar__export-desktop">
                    {hasScenes ? (
                      <Link
                        to="/play"
                        aria-label={t('topbar.present')}
                        className={`${buttonSecondary} min-h-11 flex items-center justify-center`}
                        title={t('topbar.present')}
                      >
                        <Play className="h-[18px] w-[18px]" strokeWidth={1.8} aria-hidden="true" />
                        <span className="project-action-bar__label">{t('topbar.present')}</span>
                      </Link>
                    ) : (
                      <button
                        type="button"
                        disabled
                        aria-label={t('topbar.present')}
                        aria-describedby="project-action-bar-require-scene"
                        title={t('topbar.needScenes')}
                        className={`${buttonSecondary} min-h-11 flex cursor-not-allowed items-center justify-center opacity-50`}
                      >
                        <Play className="h-[18px] w-[18px]" strokeWidth={1.8} aria-hidden="true" />
                        <span className="project-action-bar__label">{t('topbar.present')}</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={print}
                      disabled={!hasScenes}
                      aria-label={t('topbar.print')}
                      aria-describedby={!hasScenes ? 'project-action-bar-require-scene' : undefined}
                      title={hasScenes ? t('topbar.print') : t('topbar.needScenes')}
                      className={`${buttonSecondary} min-h-11`}
                    >
                      <Printer className="h-[18px] w-[18px]" strokeWidth={1.8} aria-hidden="true" />
                      <span className="project-action-bar__label">{t('topbar.print')}</span>
                    </button>
                    <button
                      type="button"
                      onClick={exportPdf}
                      disabled={pdfBusy || !hasScenes}
                      aria-busy={pdfBusy}
                      aria-label={pdfBusy ? t('topbar.pdfBusy') : t('topbar.pdf')}
                      aria-describedby={!hasScenes ? 'project-action-bar-require-scene' : undefined}
                      title={hasScenes ? t('topbar.pdf') : t('topbar.needScenes')}
                      className={`${buttonPrimary} min-h-11`}
                    >
                      <FileText
                        className="h-[18px] w-[18px]"
                        strokeWidth={1.8}
                        aria-hidden="true"
                      />
                      <span className="project-action-bar__label">
                        {pdfBusy ? t('topbar.pdfBusy') : t('topbar.pdf')}
                      </span>
                    </button>
                  </div>
                  <div className="project-action-bar__export-mobile" ref={exportMenuRef}>
                    <button
                      ref={exportTriggerRef}
                      type="button"
                      aria-expanded={exportMenuOpen}
                      aria-controls={exportMenuOpen ? exportMenuId : undefined}
                      aria-label={t('wizard.stepExport')}
                      title={t('wizard.stepExport')}
                      onClick={() => setExportMenuOpen((open) => !open)}
                      className={`${buttonSecondary} min-h-11`}
                    >
                      <FileText
                        className="h-[18px] w-[18px]"
                        strokeWidth={1.8}
                        aria-hidden="true"
                      />
                      <span>{t('wizard.stepExport')}</span>
                    </button>
                    {exportMenuOpen && (
                      <div id={exportMenuId} className="project-action-bar__export-menu">
                        <button
                          type="button"
                          disabled={!hasScenes}
                          onClick={() => chooseExport(() => navigate('/play'))}
                          className="project-action-bar__menu-item"
                        >
                          <Play aria-hidden="true" />
                          {t('topbar.present')}
                        </button>
                        <button
                          type="button"
                          disabled={!hasScenes}
                          onClick={() => chooseExport(print)}
                          className="project-action-bar__menu-item"
                        >
                          <Printer aria-hidden="true" />
                          {t('topbar.print')}
                        </button>
                        <button
                          type="button"
                          disabled={!hasScenes || pdfBusy}
                          aria-busy={pdfBusy}
                          onClick={() => chooseExport(exportPdf)}
                          className="project-action-bar__menu-item"
                        >
                          <FileText aria-hidden="true" />
                          {pdfBusy ? t('topbar.pdfBusy') : t('topbar.pdf')}
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </>
          ) : null}
        </div>
      </section>
      <input
        ref={fileInputRef}
        type="file"
        accept=".storyboard,.zip"
        className="hidden"
        onChange={handleImportFile}
      />
    </>
  );
}
