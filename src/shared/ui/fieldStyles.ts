// Gemeinsame Feld-Styles für EditorView und SceneCard.
export const inputClass =
  'w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 transition-colors placeholder:text-slate-500 hover:border-slate-500 focus:border-blue-600 focus:outline-3 focus:outline-offset-2 focus:outline-blue-700 print:rounded-none print:border-0 print:bg-transparent print:px-0 print:py-0 print:ring-0 print:placeholder:text-transparent';

export const labelClass =
  'mb-1.5 block text-sm font-medium text-slate-700 print:mb-0 print:text-xs';

// Button-Tokens: einheitliche Hierarchie über alle Aktionen (primär/sekundär/ghost).
const buttonBase =
  'inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-lg text-sm font-semibold transition-colors focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-blue-700 disabled:cursor-not-allowed disabled:opacity-50';
export const buttonPrimary = `${buttonBase} bg-blue-600 px-4 text-white hover:bg-blue-700`;
export const buttonSecondary = `${buttonBase} border border-slate-300 bg-white px-3 text-slate-700 shadow-sm hover:border-slate-400 hover:bg-slate-50`;
export const buttonGhost = `${buttonBase} text-slate-600 hover:bg-slate-100 hover:text-slate-900`;
export const iconButton = `${buttonBase} size-11 shrink-0`;
