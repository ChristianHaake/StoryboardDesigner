import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useStoryboardStore } from '../../shared/store/useStoryboardStore';
import { PATH_BY_STEP } from '../wizard/wizardPaths';
import { AtSign, Camera, ExternalLink, Users } from 'lucide-react';

const profiles = [
  { name: 'LinkedIn', href: 'https://www.linkedin.com/in/christianhaake/', Icon: Users },
  { name: 'Instagram', href: 'https://www.instagram.com/_haake/', Icon: Camera },
  { name: 'Threads', href: 'https://www.threads.com/@_haake', Icon: AtSign },
] as const;

export default function ContactPage() {
  const { t } = useTranslation();
  const backPath = useStoryboardStore((state) => PATH_BY_STEP[state.activeStep]);

  return (
    <main id="main" tabIndex={-1} className="family-content">
      <Link className="family-content__back" to={backPath}>
        {t('markdown.backToEditor')}
      </Link>
      <h1>{t('contact.title')}</h1>
      <p>{t('contact.description')}</p>
      <a
        className="inline-flex min-h-11 items-center font-semibold text-blue-700 underline"
        href="mailto:apps@haak3.de"
      >
        apps@haak3.de
      </a>
      <p className="family-content__note">{t('contact.privacy')}</p>
      <h2>{t('contact.socialHeading')}</h2>
      <ul className="flex flex-wrap gap-3">
        {profiles.map(({ name, href, Icon }) => (
          <li key={name}>
            <a
              className="inline-flex min-h-11 min-w-11 items-center gap-2 rounded-lg px-3 font-semibold text-blue-700 underline"
              href={href}
              target="_blank"
              rel="noopener noreferrer"
            >
              <Icon size={20} aria-hidden="true" />
              {name}
              <ExternalLink size={16} aria-hidden="true" />
            </a>
          </li>
        ))}
      </ul>
    </main>
  );
}
