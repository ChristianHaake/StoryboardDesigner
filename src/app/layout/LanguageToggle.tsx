import { useTranslation } from 'react-i18next';
import { SUPPORTED_LANGUAGES, type Language } from '../../shared/i18n';

const languageOptions: Record<Language, { flag: string; name: string }> = {
  de: { flag: '🇩🇪', name: 'Deutsch' },
  en: { flag: '🇬🇧', name: 'English' },
  es: { flag: '🇪🇸', name: 'Español' },
  fr: { flag: '🇫🇷', name: 'Français' },
  nl: { flag: '🇳🇱', name: 'Nederlands' },
};

export default function LanguageToggle({ className = '' }: { className?: string }) {
  const { t, i18n } = useTranslation();
  const language = (i18n.resolvedLanguage ?? 'de').split('-')[0] as Language;

  // Match Feedbackbogen-Generator's compact flag selector while naming each option for assistive technology.
  return (
    <label className={`language-menu ${className}`.trim()}>
      <span>{t('language.label')}</span>
      <select
        aria-label={t('language.label')}
        value={SUPPORTED_LANGUAGES.includes(language) ? language : 'de'}
        onChange={(event) => void i18n.changeLanguage(event.currentTarget.value)}
      >
        {SUPPORTED_LANGUAGES.map((option) => (
          <option
            key={option}
            value={option}
            lang={option}
            aria-label={languageOptions[option].name}
          >
            {languageOptions[option].flag}
          </option>
        ))}
      </select>
    </label>
  );
}
