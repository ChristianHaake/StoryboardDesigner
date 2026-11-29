import { Coffee, ExternalLink } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useStoryboardStore } from '../../shared/store/useStoryboardStore';
import { PATH_BY_STEP } from '../wizard/wizardPaths';

export default function SupportPage() {
  const { t } = useTranslation();
  const backPath = useStoryboardStore((state) => PATH_BY_STEP[state.activeStep]);
  return (
    <main id="main" tabIndex={-1} className="family-content">
      <Link className="family-content__back" to={backPath}>
        {t('markdown.backToEditor')}
      </Link>
      <h1>{t('support.title')}</h1>
      <p>{t('support.voluntary')}</p>
      <h2>{t('support.purposeTitle')}</h2>
      <p>{t('support.purpose')}</p>
      <a
        className="family-coffee"
        href="https://www.buymeacoffee.com/Haake"
        target="_blank"
        rel="noopener noreferrer"
      >
        <Coffee size={18} strokeWidth={1.5} aria-hidden="true" />
        {t('footer.coffee')}
        <ExternalLink size={16} aria-hidden="true" />
      </a>
      <p className="family-content__note">{t('support.privacy')}</p>
      <h2>{t('support.otherTitle')}</h2>
      <p>{t('support.other')}</p>
      <ul className="flex flex-wrap gap-3">
        {[
          ['support.reportError', '69a50efc-0474-445e-8f01-66eb6b747cc1'],
          ['support.suggestFeature', '50d4fc51-bff4-4e21-b46e-8fd987b90d24'],
        ].map(([label, formId]) => (
          <li key={formId}>
            <a
              className="inline-flex min-h-11 items-center gap-2 rounded-lg px-3 font-semibold text-blue-700 underline"
              href={`https://haak3.atlassian.net/jira/software/form/${formId}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              {t(label as 'support.reportError' | 'support.suggestFeature')}
              <ExternalLink size={16} aria-hidden="true" />
            </a>
          </li>
        ))}
      </ul>
      <p>
        {t('contact.description')}{' '}
        <a href="mailto:apps@haak3.de?subject=Storyboard-Creator">apps@haak3.de</a>
      </p>
    </main>
  );
}
