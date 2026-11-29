import ReactMarkdown from 'react-markdown';
import { Link, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import A4Page from '../../shared/ui/A4Page';
import { useStoryboardStore } from '../../shared/store/useStoryboardStore';
import { PATH_BY_STEP } from '../wizard/wizardPaths';

export type ContentLanguage = 'de' | 'en' | 'es' | 'fr' | 'nl';

interface MarkdownViewProps {
  source: string;
  /** Sprache des Textes (nicht der UI): setzt `lang` am Inhalt für Screenreader
   *  und zeigt einen Hinweis, wenn die UI-Sprache davon abweicht. */
  contentLanguage: ContentLanguage;
  /** Explicit German legal-text link without changing the user's interface preference. */
  germanSource?: string;
}

export default function MarkdownView({ source, contentLanguage, germanSource }: MarkdownViewProps) {
  const [searchParams] = useSearchParams();
  if (germanSource && searchParams.get('lang') === 'de') {
    source = germanSource;
    contentLanguage = 'de';
  }
  const { t, i18n } = useTranslation();
  const uiLanguage = i18n.resolvedLanguage ?? i18n.language;
  const showLanguageNote = uiLanguage !== contentLanguage;
  const wizardPath = useStoryboardStore((s) => PATH_BY_STEP[s.activeStep]);
  const headingLines = source
    .split('\n')
    .flatMap((line, index) => (line.startsWith('## ') ? [index + 1] : []));

  return (
    <main id="main" tabIndex={-1} className="focus:outline-none">
      <A4Page>
        <Link
          to={wizardPath}
          className="inline-flex min-h-11 items-center rounded-lg px-3 text-sm font-semibold text-blue-700 transition-colors hover:bg-blue-50 hover:text-blue-800"
        >
          {t('markdown.backToEditor')}
        </Link>
        {showLanguageNote && (
          <p role="note" className="mt-4 rounded-lg bg-amber-50 px-4 py-3 text-sm text-amber-900">
            {t(contentLanguage === 'de' ? 'markdown.germanOnly' : 'markdown.englishOnly')}
          </p>
        )}
        <div
          lang={contentLanguage}
          className="prose prose-gray mt-6 max-w-none prose-headings:tracking-tight prose-a:text-blue-700 prose-a:decoration-blue-300 prose-a:underline-offset-3"
        >
          <ReactMarkdown
            components={{
              a: ({ href, title, children }) => {
                if (href?.startsWith('/'))
                  return (
                    <Link to={href} title={title}>
                      {children}
                    </Link>
                  );
                if (href?.startsWith('https://') || href?.startsWith('http://')) {
                  return (
                    <a href={href} title={title} target="_blank" rel="noopener noreferrer">
                      {children}
                    </a>
                  );
                }
                return (
                  <a href={href} title={title}>
                    {children}
                  </a>
                );
              },
              h2: ({ node, ...props }) => {
                const index = headingLines.indexOf(node?.position?.start.line ?? -1);
                return <h2 {...props} id={index < 0 ? undefined : `section-${index + 1}`} />;
              },
            }}
          >
            {source}
          </ReactMarkdown>
        </div>
      </A4Page>
    </main>
  );
}
