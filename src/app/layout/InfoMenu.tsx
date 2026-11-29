import { useEffect, useId, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { CircleHelp, Coffee, Menu, MessageSquare } from 'lucide-react';
import { useStoryboardStore } from '../../shared/store/useStoryboardStore';
import DisplaySettings from './DisplaySettings';
import ShortcutDialog from './ShortcutDialog';
import './InfoMenu.css';

/** Navigation disclosure shared by the workspace and content pages. */
export default function InfoMenu() {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const feedbackMode = useStoryboardStore((s) => s.feedbackMode);
  const toggleFeedbackMode = useStoryboardStore((s) => s.toggleFeedbackMode);
  const panelId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const outside = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      setOpen(false);
      triggerRef.current?.focus();
    };
    document.addEventListener('pointerdown', outside);
    document.addEventListener('keydown', escape);
    return () => {
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('keydown', escape);
    };
  }, [open]);

  const links = [
    ['/hilfe', t('footer.help')],
    ['/beispiele', t('footer.examples')],
    ['/ueber', t('footer.about')],
    ['/lehrkraefte', t('brand.forEducators')],
    ['/kontakt', t('footer.contact')],
    ['/unterstuetzung', t('footer.support')],
    ['/agb', t('footer.terms')],
    ['/datenschutz', t('footer.privacy')],
    ['/impressum', t('footer.imprint')],
  ] as const;

  return (
    <>
      <div
        ref={rootRef}
        className="info-menu"
        onBlur={(event) => {
          if (!rootRef.current?.contains(event.relatedTarget)) setOpen(false);
        }}
      >
        <button
          ref={triggerRef}
          type="button"
          aria-label={t('footer.infoNav')}
          aria-expanded={open}
          aria-controls={open ? panelId : undefined}
          className="info-menu__trigger"
          onClick={() => setOpen((current) => !current)}
        >
          <Menu aria-hidden="true" size={20} />
        </button>
        {open && (
          <nav id={panelId} className="info-menu__panel" aria-label={t('footer.infoNav')}>
            {links.map(([path, label]) => (
              <Link key={path} to={path} onClick={() => setOpen(false)}>
                {path === '/unterstuetzung' && <Coffee aria-hidden="true" size={18} />}
                {label}
              </Link>
            ))}
            <div className="info-menu__settings">
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  setShortcutsOpen(true);
                }}
              >
                <CircleHelp aria-hidden="true" size={18} />
                {t('shortcuts.title')}
              </button>
              <button
                type="button"
                aria-pressed={feedbackMode}
                onClick={() => {
                  toggleFeedbackMode();
                  setOpen(false);
                  triggerRef.current?.focus();
                }}
              >
                <MessageSquare aria-hidden="true" size={18} />
                {t('feedback.toggle')}
              </button>
            </div>
            <div className="info-menu__settings">
              <DisplaySettings />
            </div>
          </nav>
        )}
      </div>
      <ShortcutDialog
        open={shortcutsOpen}
        onClose={() => {
          setShortcutsOpen(false);
          triggerRef.current?.focus();
        }}
      />
    </>
  );
}
