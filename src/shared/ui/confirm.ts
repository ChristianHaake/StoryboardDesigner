import { create } from 'zustand';

interface ConfirmRequest {
  message: string;
  confirmLabel: string;
  resolve: (confirmed: boolean) => void;
  returnFocus: { current: HTMLElement | null };
}

/** Offene Bestätigungsanfrage; gerendert vom einmal gemounteten <ConfirmDialog />. */
export const useConfirmStore = create<{ request: ConfirmRequest | null }>(() => ({
  request: null,
}));

/**
 * Ersatz für window.confirm: übersetzter, per Tastatur und Screenreader
 * bedienbarer Dialog. Resolve mit true nur bei ausdrücklicher Bestätigung.
 */
export function confirmAction(
  message: string,
  confirmLabel: string,
  trigger?: HTMLElement | null,
): Promise<boolean> {
  return new Promise((resolve) => {
    useConfirmStore.getState().request?.resolve(false); // vorherige Anfrage abbrechen
    const active = typeof document === 'undefined' ? null : document.activeElement;
    // Safari pointer activation does not necessarily focus the clicked button.
    const returnFocus = { current: trigger ?? (active instanceof HTMLElement ? active : null) };
    useConfirmStore.setState({ request: { message, confirmLabel, resolve, returnFocus } });
  });
}
