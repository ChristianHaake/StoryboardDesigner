import { useDeferredValue, useEffect, useId, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { useShallow } from 'zustand/react/shallow';
import { selectProject, useStoryboardStore } from '../../shared/store/useStoryboardStore';
import StoryboardDocument from '../document/StoryboardDocument';
import './editor-workspace.css';

const SPLIT_PREFERENCE = 'storyboard-creator:editor-split';
const WIDE_QUERY = '(min-width: 1200px)';
const PAPER_WIDTH = 1122;
type View = 'editor' | 'preview' | 'split';

function hasSplitSpace() {
  const fontSize = Number.parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
  return (
    window.matchMedia(WIDE_QUERY).matches && (fontSize <= 16 || window.innerWidth >= 75 * fontSize)
  );
}

function initialView(): View {
  try {
    return window.localStorage.getItem(SPLIT_PREFERENCE) === 'true' ? 'split' : 'editor';
  } catch {
    return 'editor';
  }
}

/** View preferences never enter project data or its undo history. */
export default function EditorWorkspace({ children }: { children: ReactNode }) {
  const { t } = useTranslation();
  const id = useId();
  const [view, setView] = useState<View>(initialView);
  const [wide, setWide] = useState(hasSplitSpace);
  const editorButton = useRef<HTMLButtonElement>(null);
  const splitButton = useRef<HTMLButtonElement>(null);
  const activeView = view === 'split' && !wide ? 'editor' : view;

  useEffect(() => {
    const query = window.matchMedia(WIDE_QUERY);
    const update = () => {
      // A focused split control disappears at the breakpoint; keep focus in the switch.
      if (!hasSplitSpace() && document.activeElement === splitButton.current) {
        editorButton.current?.focus();
      }
      setWide(hasSplitSpace());
    };
    query.addEventListener('change', update);
    window.addEventListener('resize', update);
    const appearance = new MutationObserver(update);
    appearance.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-font', 'style'],
    });
    return () => {
      query.removeEventListener('change', update);
      window.removeEventListener('resize', update);
      appearance.disconnect();
    };
  }, []);

  function chooseView(next: View) {
    setView(next);
    // Preview is temporary. Returning from Review always opens an editable workspace.
    if (next !== 'preview') {
      try {
        window.localStorage.setItem(SPLIT_PREFERENCE, String(next === 'split'));
      } catch {
        // Blocked preference storage must not prevent changing the view.
      }
    }
  }

  return (
    <div className="editor-workspace" data-view={activeView}>
      <div className="editor-workspace__switch" role="group" aria-label={t('editor.workspaceView')}>
        <button
          ref={editorButton}
          type="button"
          aria-pressed={activeView === 'editor'}
          aria-controls={`${id}-editor`}
          onClick={() => chooseView('editor')}
        >
          {t('editor.editView')}
        </button>
        <button
          type="button"
          aria-pressed={activeView === 'preview'}
          aria-controls={`${id}-preview`}
          onClick={() => chooseView('preview')}
        >
          {t('editor.previewView')}
        </button>
        {wide && (
          <button
            ref={splitButton}
            type="button"
            aria-pressed={activeView === 'split'}
            aria-controls={`${id}-editor ${id}-preview`}
            onClick={() => chooseView('split')}
          >
            {t('editor.splitView')}
          </button>
        )}
      </div>
      <div className="editor-workspace__panels">
        <div
          id={`${id}-editor`}
          className="editor-workspace__editor"
          hidden={activeView === 'preview'}
        >
          {children}
        </div>
        <section
          id={`${id}-preview`}
          className="editor-workspace__preview"
          aria-label={t('editor.previewView')}
          hidden={activeView === 'editor'}
        >
          {activeView !== 'editor' && <LiveDocumentPreview />}
        </section>
      </div>
    </div>
  );
}

function LiveDocumentPreview() {
  const { t } = useTranslation();
  const project = useStoryboardStore(useShallow(selectProject));
  const imageUrls = useStoryboardStore((state) => state.imageUrls);
  const deferredProject = useDeferredValue(project);
  const container = useRef<HTMLDivElement>(null);
  const paper = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ scale: 1, height: 794 });
  const [pageLayout, setPageLayout] = useState(false);
  const id = useId();

  useEffect(() => {
    const outer = container.current;
    const inner = paper.current;
    if (!outer || !inner || !pageLayout) return;
    const measure = () => {
      const scale = Math.min(1, Math.max(1, outer.clientWidth) / PAPER_WIDTH);
      const height = inner.offsetHeight * scale;
      setSize((previous) =>
        previous.scale === scale && previous.height === height ? previous : { scale, height },
      );
    };
    const observer = new ResizeObserver(measure);
    observer.observe(outer);
    observer.observe(inner);
    measure();
    return () => observer.disconnect();
  }, [pageLayout]);

  return (
    <>
      <div className="editor-workspace__switch">
        <button type="button" aria-pressed={!pageLayout} onClick={() => setPageLayout(false)}>
          {t('editor.previewReadable')}
        </button>
        <button type="button" aria-pressed={pageLayout} onClick={() => setPageLayout(true)}>
          {t('editor.previewLayout')}
        </button>
      </div>
      <p className="editor-workspace__hint">
        {t(pageLayout ? 'editor.previewHint' : 'editor.previewReadableHint')}
      </p>
      <div
        ref={container}
        className={`live-document-preview${pageLayout ? '' : ' live-document-preview--readable'}`}
        aria-busy={project !== deferredProject}
        style={pageLayout ? { height: size.height } : undefined}
      >
        <div
          ref={paper}
          className="live-document-preview__paper"
          style={pageLayout ? { transform: `scale(${size.scale})` } : undefined}
        >
          <StoryboardDocument
            id={`${id}-live-document`}
            headingLevel={2}
            project={deferredProject}
            imageUrls={imageUrls}
          />
        </div>
      </div>
    </>
  );
}
