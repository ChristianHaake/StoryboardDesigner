import { createElement, useState } from 'react';
import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import { useTranslation } from 'react-i18next';
import { selectProject, useStoryboardStore } from '../../shared/store/useStoryboardStore';
import { captureExportPosition } from './exportPosition';
import { exportElementToPdf } from '../../shared/utils/pdfExport';

/**
 * Gemeinsame Export-Aktionen für Top-Bar und Export-Schritt: `.storyboard`-Datei,
 * PDF und Druck. Die reine Dokumentansicht wird unabhängig vom Wizard-Schritt
 * vorübergehend gemountet; URL, Fokus und Editor-Zustand bleiben erhalten.
 */
export function useDocumentActions() {
  const { t } = useTranslation();
  const [saveBusy, setSaveBusy] = useState(false);
  const [pdfBusy, setPdfBusy] = useState(false);

  async function withDocument(
    run: (element: HTMLElement) => Promise<void> | void,
    includeComments = false,
  ) {
    const store = useStoryboardStore.getState();
    const { default: StoryboardDocument } = await import('./StoryboardDocument');
    const host = document.createElement('div');
    host.id = 'print-document-host';
    host.setAttribute('aria-hidden', 'true');
    host.inert = true;
    host.className = 'family-app';
    document.body.appendChild(host);
    const root = createRoot(host);
    try {
      flushSync(() =>
        root.render(
          createElement(StoryboardDocument, {
            project: selectProject(store),
            imageUrls: store.imageUrls,
            includeComments,
          }),
        ),
      );
      const element = host.querySelector<HTMLElement>('#storyboard-document');
      if (!element) {
        store.setErrorMessage(t('topbar.documentMissing'));
        return;
      }
      await Promise.race([
        Promise.all(Array.from(element.querySelectorAll('img')).map((image) => image.decode())),
        new Promise<never>((_, reject) =>
          window.setTimeout(() => reject(new Error('document-images-timeout')), 5000),
        ),
      ]);
      await run(element);
    } finally {
      root.unmount();
      host.remove();
    }
  }

  async function saveProject() {
    if (saveBusy) return;
    const state = useStoryboardStore.getState();
    setSaveBusy(true);
    try {
      const { exportProject } = await import('../../shared/utils/zipHandler');
      await exportProject(selectProject(state), state.images);
      state.setSuccessMessage(t('topbar.saveSuccess'));
      state.clearErrorMessage();
    } catch (err: unknown) {
      console.warn('Export fehlgeschlagen:', err);
      state.setErrorMessage(t('topbar.exportFailed'));
    } finally {
      setSaveBusy(false);
    }
  }

  async function runPdf(includeComments: boolean) {
    if (pdfBusy) return;
    const restorePosition = captureExportPosition();
    setPdfBusy(true);
    try {
      await withDocument(async (element) => {
        const state = useStoryboardStore.getState();
        const rawName = state.metaData.projectName.trim() || t('topbar.pdfFallbackName');
        // Unzulässige Dateinamen-Zeichen ersetzen, damit der Download-Name nicht bricht.
        const name = rawName.replace(/[/\\:*?"<>|]/g, '_');
        await exportElementToPdf(
          element,
          `${name}${includeComments ? '-feedback' : ''}.pdf`,
          'article, .print-planning-fields > div',
        );
        state.setSuccessMessage(t('topbar.pdfSuccess'));
        state.clearErrorMessage();
      }, includeComments);
    } catch (err: unknown) {
      console.warn('PDF-Export fehlgeschlagen:', err);
      useStoryboardStore.getState().setErrorMessage(t('topbar.pdfFailed'));
    } finally {
      await restorePosition(() => flushSync(() => setPdfBusy(false)));
    }
  }

  async function runPrint(includeComments: boolean) {
    try {
      await withDocument(() => {
        document.body.classList.add('printing-storyboard');
        try {
          window.print();
        } finally {
          document.body.classList.remove('printing-storyboard');
        }
      }, includeComments);
    } catch (err: unknown) {
      console.warn('Druck fehlgeschlagen:', err);
      useStoryboardStore.getState().setErrorMessage(t('topbar.documentMissing'));
    }
  }

  return {
    saveBusy,
    pdfBusy,
    saveProject,
    exportPdf: () => runPdf(false),
    exportFeedbackPdf: () => runPdf(true),
    print: () => runPrint(false),
    printFeedback: () => runPrint(true),
  };
}
