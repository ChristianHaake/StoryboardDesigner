import { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { buttonSecondary } from '../../shared/ui/fieldStyles';

export default function ShortcutDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { t } = useTranslation();
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (open && dialog && !dialog.open) dialog.showModal();
    if (!open && dialog?.open) dialog.close();
  }, [open]);

  const closeDialog = () => {
    dialogRef.current?.close();
    onClose();
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="shortcut-dialog-title"
      className="m-auto w-[min(92vw,460px)] rounded-xl border border-slate-200 bg-white p-6 text-slate-900 shadow-2xl backdrop:bg-slate-950/50"
      onCancel={(event) => {
        event.preventDefault();
        closeDialog();
      }}
    >
      <h2 id="shortcut-dialog-title" className="text-xl font-bold">
        {t('shortcuts.title')}
      </h2>
      <dl className="mt-5 grid grid-cols-[1fr_auto] gap-x-4 gap-y-3 text-sm">
        <dt>{t('shortcuts.undo')}</dt>
        <dd className="font-mono">Ctrl/Cmd + Z</dd>
        <dt>{t('shortcuts.redo')}</dt>
        <dd className="font-mono">Ctrl/Cmd + Shift + Z, Ctrl + Y</dd>
        <dt>{t('shortcuts.presentation')}</dt>
        <dd className="font-mono">← →, Space, Esc</dd>
      </dl>
      <p className="mt-4 text-sm text-slate-600">{t('shortcuts.inputNote')}</p>
      <div className="mt-6 flex justify-end">
        <button
          type="button"
          autoFocus
          onClick={closeDialog}
          className={`${buttonSecondary} min-h-11 px-5`}
        >
          {t('shortcuts.close')}
        </button>
      </div>
    </dialog>
  );
}
