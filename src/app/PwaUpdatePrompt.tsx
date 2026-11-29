/// <reference types="vite-plugin-pwa/react" />
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useRegisterSW } from 'virtual:pwa-register/react';
import { hasPendingAutosave } from '../shared/utils/persistence';
import { useStoryboardStore } from '../shared/store/useStoryboardStore';

export default function PwaUpdatePrompt() {
  const { t } = useTranslation();
  const [reloading, setReloading] = useState(false);
  const {
    needRefresh: [needRefresh, setNeedRefresh],
    updateServiceWorker,
  } = useRegisterSW({
    onRegisteredSW(_url, registration) {
      if (registration) {
        window.setInterval(() => void registration.update().catch(() => undefined), 60 * 60 * 1000);
      }
    },
  });

  if (!needRefresh) return null;

  async function reload() {
    setReloading(true);
    try {
      // Do not let the service worker replace the page while IndexedDB still has edits to write.
      for (let attempt = 0; attempt < 80 && hasPendingAutosave(); attempt++) {
        if (useStoryboardStore.getState().saveStatus === 'error') return;
        await new Promise((resolve) => window.setTimeout(resolve, 250));
      }
      if (hasPendingAutosave()) return;
      await updateServiceWorker(true);
    } finally {
      setReloading(false);
    }
  }

  return (
    <div
      role="status"
      aria-live="polite"
      className="pwa-update-prompt fixed right-4 bottom-4 left-4 z-[60] mx-auto flex max-w-lg flex-wrap items-center justify-between gap-3 rounded-xl bg-slate-950 px-4 py-3 text-sm text-white shadow-xl print:hidden"
    >
      <span>{t('pwa.updateAvailable')}</span>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => void reload()}
          disabled={reloading}
          className="min-h-11 rounded-lg bg-white px-3 font-semibold text-slate-950 disabled:opacity-60"
        >
          {t('pwa.reload')}
        </button>
        <button
          type="button"
          onClick={() => setNeedRefresh(false)}
          disabled={reloading}
          className="min-h-11 rounded-lg px-3 font-semibold text-white hover:bg-white/10 disabled:opacity-60"
        >
          {t('pwa.later')}
        </button>
      </div>
    </div>
  );
}
