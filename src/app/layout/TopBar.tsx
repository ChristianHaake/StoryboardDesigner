import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { CreatorHeader } from '../../creator/CreatorShell';
import { useDocumentActions } from '../../features/document/useDocumentActions';
import { PATH_BY_STEP } from '../../features/wizard/wizardPaths';
import { useStoryboardStore } from '../../shared/store/useStoryboardStore';
import BrandLogo from './BrandLogo';
import InfoMenu from './InfoMenu';
import LanguageToggle from './LanguageToggle';
import SaveIndicator from './SaveIndicator';
import StatusPill from './StatusPill';

export default function TopBar({ contentOnly = false }: { contentOnly?: boolean }) {
  const { t } = useTranslation();
  const activeStep = useStoryboardStore((s) => s.activeStep);
  const { saveProject } = useDocumentActions();

  return (
    <CreatorHeader
      className={`storyboard-header relative z-10 border-b border-slate-200 bg-white/95 px-4 py-2.5 shadow-sm sm:sticky sm:top-0 print:hidden ${!contentOnly && (activeStep === 'start' || activeStep === 'setup') ? 'compact-actions' : ''}`}
      identity={
        <div className="storyboard-header__identity">
          <Link
            to={PATH_BY_STEP[activeStep]}
            aria-label={t('common.appTitle')}
            className="inline-flex min-h-11 min-w-11 items-center"
          >
            <BrandLogo />
          </Link>
          <StatusPill
            label={t('brand.localPill')}
            className="storyboard-header__local max-md:hidden"
          />
          <SaveIndicator onSave={() => void saveProject()} />
        </div>
      }
      controls={
        <>
          <LanguageToggle />
          <InfoMenu />
        </>
      }
    />
  );
}
