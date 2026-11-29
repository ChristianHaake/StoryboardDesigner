import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useStoryboardStore } from '../../shared/store/useStoryboardStore';
import { PATH_BY_STEP } from '../wizard/wizardPaths';

export default function NotFoundPage() {
  const { t } = useTranslation();
  const backPath = useStoryboardStore((state) => PATH_BY_STEP[state.activeStep]);

  useEffect(() => {
    const robots = document.createElement('meta');
    robots.name = 'robots';
    robots.content = 'noindex';
    document.head.append(robots);
    return () => robots.remove();
  }, []);

  return (
    <main id="main" tabIndex={-1} className="family-content">
      <h1>{t('notFound.title')}</h1>
      <p>{t('notFound.description')}</p>
      <Link className="family-content__back mt-6" to={backPath}>
        {t('notFound.back')}
      </Link>
    </main>
  );
}
