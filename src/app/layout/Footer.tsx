import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Coffee } from 'lucide-react';
import { CreatorFooter } from '../../creator/CreatorFooter';

export default function Footer() {
  const { t, i18n } = useTranslation();
  return (
    <CreatorFooter
      locale={i18n.resolvedLanguage ?? i18n.language}
      className="family-footer print:hidden"
      innerClassName="family-footer__inner"
      navigationLabel={t('footer.nav')}
      identity={
        <div className="family-footer__identity">
          <div className="family-footer__identity-copy">
            <a
              className="family-footer__credit"
              href="https://haak3.de/"
              target="_blank"
              rel="noopener noreferrer"
            >
              <strong>haak3</strong>
            </a>
            <span className="family-footer__local-note">{t('footer.local')}</span>
          </div>
          <Link className="family-footer__support" to="/unterstuetzung">
            <Coffee size={18} strokeWidth={1.5} aria-hidden="true" />
            {t('footer.support')}
          </Link>
        </div>
      }
      links={null}
      actions={
        <a
          className="family-footer__repository"
          href="https://github.com/ChristianHaake/StoryboardDesigner"
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Storyboard-Creator: ${t('footer.repository')} (GitHub)`}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
            <path
              fill="currentColor"
              d="M12 .5a12 12 0 0 0-3.8 23.4c.6.1.8-.2.8-.6v-2.1c-3.3.7-4-1.4-4-1.4-.5-1.3-1.3-1.7-1.3-1.7-1.1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1.1 1.8 2.8 1.3 3.5 1 .1-.8.4-1.3.8-1.6-2.6-.3-5.4-1.3-5.4-5.9 0-1.3.5-2.4 1.2-3.2-.1-.3-.5-1.6.1-3.2 0 0 1-.3 3.3 1.2a11.4 11.4 0 0 1 6 0C17.9 4.8 19 5.1 19 5.1c.6 1.6.2 2.9.1 3.2.8.8 1.2 1.9 1.2 3.2 0 4.6-2.8 5.6-5.4 5.9.4.4.8 1.1.8 2.2v3.7c0 .3.2.7.8.6A12 12 0 0 0 12 .5Z"
            />
          </svg>
          <span className="family-footer__tooltip" aria-hidden="true">
            {t('footer.repository')} (GitHub)
          </span>
        </a>
      }
    />
  );
}
