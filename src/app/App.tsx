import { Suspense, lazy, useEffect, useRef } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import type { ParseKeys } from 'i18next';
import TopBar from './layout/TopBar';
import Footer from './layout/Footer';
import Notifications from './layout/Notifications';
import WizardRouter from '../features/wizard/WizardRouter';
import WizardUrlSync from '../features/wizard/WizardUrlSync';
import { STEP_BY_PATH, WIZARD_PATHS } from '../features/wizard/wizardPaths';
import LoadingStatus from '../shared/ui/LoadingStatus';
import ConfirmDialog from '../shared/ui/ConfirmDialog';

// Lazy: react-markdown bleibt aus dem Editor-Bundle (Hilfe-Seiten selten besucht).
const MarkdownView = lazy(() => import('../features/markdown/MarkdownView'));
const PresentationView = lazy(() => import('../features/presentation/PresentationView'));
const SupportPage = lazy(() => import('../features/markdown/SupportPage'));
const ExamplesPage = lazy(() => import('../features/markdown/ExamplesPage'));
const ContactPage = lazy(() => import('../features/markdown/ContactPage'));
const NotFoundPage = lazy(() => import('../features/markdown/NotFoundPage'));
import { useStoryboardStore, selectProject } from '../shared/store/useStoryboardStore';
import {
  hasPendingAutosave,
  loadAutosave,
  scheduleAutosave,
  setAutosaveStatusListener,
} from '../shared/utils/persistence';
import {
  recordChange,
  redo as historyRedo,
  resetHistory,
  setHistoryHooks,
  undo as historyUndo,
  type ContentSnapshot,
} from '../domain/history';
import type { ContentLanguage } from '../features/markdown/MarkdownView';
import { SUPPORTED_LANGUAGES } from '../shared/i18n';
import ActionBar from './layout/ActionBar';
import hilfeDe from '../content/hilfe.md?raw';
import hilfeEn from '../content/hilfe.en.md?raw';
import hilfeEs from '../content/hilfe.es.md?raw';
import hilfeFr from '../content/hilfe.fr.md?raw';
import hilfeNl from '../content/hilfe.nl.md?raw';
import lehrkraefteDe from '../content/lehrkraefte.md?raw';
import lehrkraefteEn from '../content/lehrkraefte.en.md?raw';
import lehrkraefteEs from '../content/lehrkraefte.es.md?raw';
import lehrkraefteFr from '../content/lehrkraefte.fr.md?raw';
import lehrkraefteNl from '../content/lehrkraefte.nl.md?raw';
import ueberDe from '../content/ueber.md?raw';
import ueberEn from '../content/ueber.en.md?raw';
import ueberEs from '../content/ueber.es.md?raw';
import ueberFr from '../content/ueber.fr.md?raw';
import ueberNl from '../content/ueber.nl.md?raw';
import datenschutzGerman from '../content/datenschutz.md?raw';
import datenschutzEn from '../content/datenschutz.en.md?raw';
import datenschutzEs from '../content/datenschutz.es.md?raw';
import datenschutzFr from '../content/datenschutz.fr.md?raw';
import datenschutzNl from '../content/datenschutz.nl.md?raw';
import agbGerman from '../content/agb.md?raw';
import agbEn from '../content/agb.en.md?raw';
import agbEs from '../content/agb.es.md?raw';
import agbFr from '../content/agb.fr.md?raw';
import agbNl from '../content/agb.nl.md?raw';
import impressumGerman from '../content/impressum.md?raw';
import impressumEn from '../content/impressum.en.md?raw';
import impressumEs from '../content/impressum.es.md?raw';
import impressumFr from '../content/impressum.fr.md?raw';
import impressumNl from '../content/impressum.nl.md?raw';

const CONTENT: Record<'hilfe' | 'lehrkraefte' | 'ueber', Record<ContentLanguage, string>> = {
  hilfe: { de: hilfeDe, en: hilfeEn, es: hilfeEs, fr: hilfeFr, nl: hilfeNl },
  lehrkraefte: {
    de: lehrkraefteDe,
    en: lehrkraefteEn,
    es: lehrkraefteEs,
    fr: lehrkraefteFr,
    nl: lehrkraefteNl,
  },
  ueber: { de: ueberDe, en: ueberEn, es: ueberEs, fr: ueberFr, nl: ueberNl },
};

// Titel-Keys: Route hat Vorrang, auf "/" bestimmt der Wizard-Schritt den Titel.
const ROUTE_TITLE_KEYS: Partial<Record<string, ParseKeys>> = {
  '/play': 'topbar.present',
  '/hilfe': 'footer.help',
  '/lehrkraefte': 'brand.forEducators',
  '/ueber': 'footer.about',
  '/datenschutz': 'footer.privacy',
  '/agb': 'footer.terms',
  '/impressum': 'footer.imprint',
  '/unterstuetzung': 'footer.support',
  '/beispiele': 'footer.examples',
  '/kontakt': 'footer.contact',
};
const STEP_TITLE_KEYS = {
  start: 'wizard.stepFormat',
  setup: 'wizard.stepSetup',
  editor: 'wizard.stepEditor',
  review: 'wizard.stepReview',
  export: 'wizard.stepExport',
} as const;

export default function App() {
  const { i18n } = useTranslation();
  const language = i18n.resolvedLanguage ?? i18n.language;
  const contentLanguage: ContentLanguage =
    SUPPORTED_LANGUAGES.find((item) => item === language) ?? 'de';
  const hilfeText = CONTENT.hilfe[contentLanguage];
  const lehrkraefteText = CONTENT.lehrkraefte[contentLanguage];
  const ueberText = CONTENT.ueber[contentLanguage];
  const datenschutzTextByLanguage: Record<ContentLanguage, string> = {
    de: datenschutzGerman,
    en: datenschutzEn,
    es: datenschutzEs,
    fr: datenschutzFr,
    nl: datenschutzNl,
  };
  const agbTextByLanguage: Record<ContentLanguage, string> = {
    de: agbGerman,
    en: agbEn,
    es: agbEs,
    fr: agbFr,
    nl: agbNl,
  };
  const impressumTextByLanguage: Record<ContentLanguage, string> = {
    de: impressumGerman,
    en: impressumEn,
    es: impressumEs,
    fr: impressumFr,
    nl: impressumNl,
  };

  // Dokument-Sprache an die UI-Sprache koppeln (Seitentitel: AppShell, pro Route).
  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  useEffect(() => {
    let cancelled = false;

    // Undo/Redo-Verdrahtung (#6b): aktuellen Inhalt liefern, Schnappschuss
    // zurückspielen, Verfügbarkeits-Flags in den Store schreiben.
    const toSnapshot = (
      state: ReturnType<typeof useStoryboardStore.getState>,
    ): ContentSnapshot => ({
      metaData: state.metaData,
      prePlanning: state.prePlanning,
      fieldDefinitions: state.fieldDefinitions,
      scenes: state.scenes,
      images: state.images,
    });
    setHistoryHooks({
      getCurrent: () => toSnapshot(useStoryboardStore.getState()),
      restore: (snapshot) => useStoryboardStore.getState().restoreContent(snapshot),
      onFlags: (canUndo, canRedo) =>
        useStoryboardStore.getState().setHistoryFlags(canUndo, canRedo),
    });

    const initialMetaData = useStoryboardStore.getState().metaData;
    // Autosave nur wiederherstellen, solange noch nichts eingegeben wurde —
    // sonst würde frische Eingabe vom asynchron geladenen Stand überschrieben.
    void loadAutosave().then((payload) => {
      if (cancelled) return;
      const state = useStoryboardStore.getState();
      // Wenn die MetaData-Referenz sich geändert hat (z.B. durch resetProject),
      // hat der Nutzer bereits interagiert → Autosave verwerfen.
      if (payload && !state.touched && state.metaData === initialMetaData) {
        state.loadProject(payload.project, payload.images);
      }
      // Erst jetzt kennt der Wizard seinen Stand; die Wizard-URLs dürfen greifen.
      useStoryboardStore.setState({ isReady: true });
      // History-Stack nach dem initialen Laden leeren — der Restore selbst soll
      // nicht rückgängig gemacht werden.
      resetHistory();
    });

    // Speicherhinweis aus dem Autosave-Lifecycle speisen (#6a).
    setAutosaveStatusListener((status) => {
      useStoryboardStore.getState().setSaveStatus(status);
    });

    // Nur bei echten Inhaltsänderungen speichern. Reine UI-State-Updates
    // (saveStatus, feedbackMode, Notifications) dürfen keinen Autosave auslösen —
    // sonst entsteht über setSaveStatus eine Endlosschleife.
    const unsubscribe = useStoryboardStore.subscribe((state, prev) => {
      const contentChanged =
        state.metaData !== prev.metaData ||
        state.prePlanning !== prev.prePlanning ||
        state.fieldDefinitions !== prev.fieldDefinitions ||
        state.scenes !== prev.scenes ||
        state.images !== prev.images;
      if (!contentChanged) return;

      recordChange(toSnapshot(prev), toSnapshot(state));
      scheduleAutosave({ project: selectProject(state), images: state.images });
    });

    // Tastatur: Cmd/Ctrl+Z = Undo, Cmd/Ctrl+Shift+Z oder Ctrl+Y = Redo.
    // Beim Editieren von Textfeldern dem nativen Text-Undo den Vortritt lassen.
    const onKeyDown = (event: KeyboardEvent) => {
      if (!event.metaKey && !event.ctrlKey) return;
      const el = document.activeElement;
      const editing =
        !!el &&
        (el.tagName === 'INPUT' ||
          el.tagName === 'TEXTAREA' ||
          el.tagName === 'SELECT' ||
          (el as HTMLElement).isContentEditable);
      if (editing) return;
      const key = event.key.toLowerCase();
      if (key === 'z' && !event.shiftKey) {
        event.preventDefault();
        historyUndo();
      } else if ((key === 'z' && event.shiftKey) || key === 'y') {
        event.preventDefault();
        historyRedo();
      }
    };
    window.addEventListener('keydown', onKeyDown);

    const onBeforeUnload = (event: BeforeUnloadEvent) => {
      if (hasPendingAutosave()) {
        event.preventDefault();
        // Ältere Chrome/Edge auf Schulgeräten zeigen den Dialog nur mit returnValue.
        event.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', onBeforeUnload);

    return () => {
      cancelled = true;
      unsubscribe();
      setAutosaveStatusListener(null);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('beforeunload', onBeforeUnload);
    };
  }, []);

  return (
    <BrowserRouter>
      <AppShell
        contentLanguage={contentLanguage}
        hilfeText={hilfeText}
        lehrkraefteText={lehrkraefteText}
        ueberText={ueberText}
        datenschutzText={datenschutzTextByLanguage[contentLanguage]}
        agbText={agbTextByLanguage[contentLanguage]}
        impressumText={impressumTextByLanguage[contentLanguage]}
      />
    </BrowserRouter>
  );
}

function AppShell({
  contentLanguage,
  hilfeText,
  lehrkraefteText,
  ueberText,
  datenschutzText,
  agbText,
  impressumText,
}: {
  contentLanguage: ContentLanguage;
  hilfeText: string;
  lehrkraefteText: string;
  ueberText: string;
  datenschutzText: string;
  agbText: string;
  impressumText: string;
}) {
  const { t } = useTranslation();
  const location = useLocation();
  const hideFooter = location.pathname === '/play';
  const previousPath = useRef(location.pathname);
  const previousSearch = useRef(location.search);
  const contentTrigger = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (previousPath.current === location.pathname && previousSearch.current === location.search)
      return;
    const returning = !STEP_BY_PATH[previousPath.current] && !!STEP_BY_PATH[location.pathname];
    const wizardNavigation =
      !!STEP_BY_PATH[previousPath.current] && !!STEP_BY_PATH[location.pathname];
    previousPath.current = location.pathname;
    previousSearch.current = location.search;
    if (wizardNavigation || location.pathname === '/play') return;
    if (returning && contentTrigger.current?.isConnected) {
      contentTrigger.current.focus();
      return;
    }
    const focusContent = () => {
      const main = document.getElementById('main');
      if (!main || !main.getClientRects().length) return false;
      main.focus();
      return true;
    };
    if (focusContent()) return;
    const observer = new MutationObserver(() => {
      if (focusContent()) observer.disconnect();
    });
    observer.observe(document.body, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, [location.pathname, location.search]);

  // Eindeutiger Seitentitel pro Route bzw. Wizard-Schritt (WCAG 2.4.2).
  const pathStep = STEP_BY_PATH[location.pathname];
  const pageKey =
    ROUTE_TITLE_KEYS[location.pathname] ??
    (pathStep ? STEP_TITLE_KEYS[pathStep] : 'notFound.title');
  const pageTitle = t(pageKey);
  const appTitle = t('common.appTitle');
  useEffect(() => {
    document.title = `${pageTitle} – ${appTitle}`;
  }, [pageTitle, appTitle]);

  return (
    <div
      className={`family-app flex min-h-screen flex-col bg-slate-100 text-slate-900 print:bg-white ${pathStep ? 'family-app--with-project-action-bar' : ''}`}
      onClickCapture={(event) => {
        const link = (event.target as Element).closest<HTMLAnchorElement>('a[href]');
        if (
          link &&
          [
            '/hilfe',
            '/ueber',
            '/unterstuetzung',
            '/beispiele',
            '/kontakt',
            '/datenschutz',
            '/agb',
            '/impressum',
            '/lehrkraefte',
          ].includes(link.pathname)
        ) {
          contentTrigger.current = link;
        }
      }}
    >
      {!hideFooter && (
        <a
          href="#main"
          onClick={(event) => {
            event.preventDefault();
            document.getElementById('main')?.focus();
          }}
          className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-[100] focus:rounded-lg focus:bg-white focus:px-4 focus:py-3 focus:text-sm focus:font-semibold focus:text-blue-700 focus:shadow-lg print:hidden"
        >
          {t('a11y.skipToContent')}
        </a>
      )}
      {!hideFooter && <TopBar contentOnly={!pathStep} />}
      <WizardUrlSync />
      <Suspense fallback={<LoadingStatus className="flex-1" />}>
        <Routes>
          {WIZARD_PATHS.map((path) => (
            <Route
              key={path}
              path={path}
              element={
                <>
                  <WizardRouter />
                  <Notifications />
                </>
              }
            />
          ))}
          <Route path="/play" element={<PresentationView />} />
          <Route path="/unterstuetzung" element={<SupportPage />} />
          <Route path="/unterstuetzen" element={<Navigate to="/unterstuetzung" replace />} />
          <Route path="/beispiele" element={<ExamplesPage />} />
          <Route path="/kontakt" element={<ContactPage />} />
          <Route
            path="/hilfe"
            element={<MarkdownView source={hilfeText} contentLanguage={contentLanguage} />}
          />
          <Route
            path="/lehrkraefte"
            element={<MarkdownView source={lehrkraefteText} contentLanguage={contentLanguage} />}
          />
          <Route
            path="/ueber"
            element={<MarkdownView source={ueberText} contentLanguage={contentLanguage} />}
          />
          <Route
            path="/datenschutz"
            element={
              <MarkdownView
                source={datenschutzText}
                contentLanguage={contentLanguage}
                germanSource={datenschutzGerman}
              />
            }
          />
          <Route
            path="/agb"
            element={
              <MarkdownView
                source={agbText}
                contentLanguage={contentLanguage}
                germanSource={agbGerman}
              />
            }
          />
          <Route
            path="/impressum"
            element={
              <MarkdownView
                source={impressumText}
                contentLanguage={contentLanguage}
                germanSource={impressumGerman}
              />
            }
          />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Suspense>
      {pathStep && <ActionBar />}
      {!hideFooter && <Footer />}
      <ConfirmDialog />
    </div>
  );
}
