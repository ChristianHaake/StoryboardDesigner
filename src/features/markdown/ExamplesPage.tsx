import { useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useStoryboardStore } from '../../shared/store/useStoryboardStore';
import { buildStarterProject, STARTER_FORMATS, type StarterFormat } from '../../domain/templates';
import { loadStarterImages } from '../../shared/utils/starterAssets';
import { translateDomain } from '../../shared/i18n/translateDomain';
import { confirmAction } from '../../shared/ui/confirm';
import { buttonSecondary } from '../../shared/ui/fieldStyles';
import { PATH_BY_STEP } from '../wizard/wizardPaths';

export default function ExamplesPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const backPath = useStoryboardStore((state) => PATH_BY_STEP[state.activeStep]);
  const hasContent = useStoryboardStore((state) => state.hasContent);
  const loadProject = useStoryboardStore((state) => state.loadProject);
  const [pending, setPending] = useState(false);
  const exampleInFlight = useRef(false);

  async function loadExample(format: StarterFormat, trigger: HTMLButtonElement) {
    if (exampleInFlight.current) return;
    exampleInFlight.current = true;
    try {
      if (
        hasContent &&
        !(await confirmAction(t('templates.confirmReplace'), t('confirm.replace'), trigger))
      ) {
        return;
      }
      setPending(true);
      const project = buildStarterProject(format, translateDomain);
      const images = await loadStarterImages(project);
      loadProject(project, images, true);
      navigate('/editor');
    } catch {
      useStoryboardStore.getState().setErrorMessage(t('templates.loadFailed'));
    } finally {
      exampleInFlight.current = false;
      setPending(false);
    }
  }

  return (
    <main id="main" tabIndex={-1} className="family-content">
      <Link className="family-content__back" to={backPath}>
        {t('markdown.backToEditor')}
      </Link>
      <h1>{t('templates.pickHeading')}</h1>
      <p>{t('templates.pickHint')}</p>
      <p className="family-content__note">{t('templates.localNote')}</p>
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        {STARTER_FORMATS.map((format) => (
          <article key={format} className="rounded-xl border border-slate-200 bg-white p-4">
            <h2 className="text-lg font-semibold">{t(`format.${format}`)}</h2>
            <p className="mt-1 text-sm text-slate-600">{t(`formatDesc.${format}`)}</p>
            <button
              type="button"
              disabled={pending}
              onClick={(event) => void loadExample(format, event.currentTarget)}
              className={`${buttonSecondary} mt-4 min-h-11`}
              aria-label={`${t('wizard.useTemplate')}: ${t(`format.${format}`)}`}
            >
              {t('wizard.useTemplate')}
            </button>
          </article>
        ))}
      </div>
    </main>
  );
}
