import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Trash2 } from 'lucide-react';
import { MAX_CUSTOM_FIELD_LABEL_LENGTH } from '../../../domain/customFields';
import type { CustomFieldDefinition } from '../../../domain/types';

const dialogInputClass =
  'min-h-11 w-full rounded-lg border border-slate-300 bg-slate-50 px-3 text-sm outline-none focus:border-blue-500 focus:bg-white focus:ring-3 focus:ring-blue-100';

export default function FieldDefinitionRow({
  definition,
  onSave,
  onDelete,
  minComplexityHint,
}: {
  definition: CustomFieldDefinition;
  onSave: (
    key: string,
    label: string,
    options?: string[],
    description?: string,
  ) => { target: 'label' | 'options'; text: string } | undefined;
  onDelete: (key: string, label: string, trigger: HTMLButtonElement) => void;
  minComplexityHint?: string;
}) {
  const { t } = useTranslation();
  const isSelect = definition.type === 'select';
  const [label, setLabel] = useState(definition.label);
  const [description, setDescription] = useState(definition.description ?? '');
  const [optionsText, setOptionsText] = useState((definition.options ?? []).join('\n'));
  const [error, setError] = useState<{ target: 'label' | 'options'; text: string }>();
  const labelRef = useRef<HTMLInputElement>(null);
  const optionsRef = useRef<HTMLTextAreaElement>(null);
  const errorId = `field-error-${definition.key}`;

  function save() {
    const result = onSave(
      definition.key,
      label,
      isSelect ? optionsText.split('\n') : undefined,
      description,
    );
    setError(result);
    if (result) (result.target === 'label' ? labelRef.current : optionsRef.current)?.focus();
  }

  return (
    <div className="rounded-xl border border-slate-200 p-3">
      <div className="mb-1.5 flex items-center justify-between">
        <label htmlFor={`field-${definition.key}`} className="text-xs font-semibold text-slate-700">
          {t('fieldConfig.rowLabelText')}
        </label>
        <div className="flex items-center gap-2">
          {minComplexityHint && (
            <span className="rounded-md bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-700">
              {minComplexityHint}
            </span>
          )}
          {isSelect && (
            <span className="rounded-md bg-blue-50 px-2 py-0.5 text-xs font-semibold text-blue-700">
              {t('fieldConfig.typeSelect')}
            </span>
          )}
        </div>
      </div>
      <div className="flex flex-col gap-2">
        <div className="flex items-center gap-2 max-sm:flex-wrap">
          <input
            id={`field-${definition.key}`}
            ref={labelRef}
            aria-invalid={error?.target === 'label' || undefined}
            aria-describedby={error?.target === 'label' ? errorId : undefined}
            type="text"
            value={label}
            maxLength={MAX_CUSTOM_FIELD_LABEL_LENGTH}
            aria-label={t('fieldConfig.rowLabel', { label: definition.label })}
            onChange={(event) => {
              setLabel(event.target.value);
              setError(undefined);
            }}
            onKeyDown={(event) => {
              if (event.key === 'Enter') {
                event.preventDefault();
                save();
              }
            }}
            className="min-h-11 min-w-0 flex-1 rounded-lg border border-slate-300 bg-white px-3 text-sm outline-none focus:border-blue-500 focus:ring-3 focus:ring-blue-100 max-sm:w-full max-sm:flex-none"
          />
          <button
            type="button"
            onClick={save}
            className="min-h-11 rounded-lg px-3 text-sm font-semibold text-blue-700 hover:bg-blue-50"
          >
            {t('fieldConfig.saveRow')}
          </button>
          <button
            type="button"
            onClick={(event) => onDelete(definition.key, definition.label, event.currentTarget)}
            aria-label={t('fieldConfig.deleteField', { label: definition.label })}
            title={t('fieldConfig.deleteField', { label: definition.label })}
            className="inline-flex size-11 items-center justify-center rounded-lg text-slate-500 hover:bg-red-50 hover:text-red-700"
          >
            <Trash2 className="w-[18px] h-[18px]" strokeWidth={1.8} aria-hidden="true" />
          </button>
        </div>
        <div className="flex flex-col gap-2">
          <label
            htmlFor={`description-${definition.key}`}
            className="text-xs font-semibold text-slate-700"
          >
            {t('fieldConfig.newDescLabel')}
          </label>
          <input
            id={`description-${definition.key}`}
            type="text"
            value={description}
            maxLength={100}
            placeholder={t('fieldConfig.newDescPlaceholder', 'Erklärung des Feldes')}
            aria-label={t('fieldConfig.newDescLabel', 'Hilfstext (optional)')}
            onChange={(event) => setDescription(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter') {
                event.preventDefault();
                save();
              }
            }}
            className="min-h-11 min-w-0 flex-1 rounded-lg border border-slate-300 bg-slate-50 px-3 text-sm outline-none focus:border-blue-500 focus:ring-3 focus:ring-blue-100 max-sm:w-full max-sm:flex-none"
          />
        </div>
      </div>
      {isSelect && (
        <div className="mt-3">
          <label
            htmlFor={`options-${definition.key}`}
            className="mb-1.5 block text-xs font-semibold text-slate-700"
          >
            {t('fieldConfig.optionsAdd', 'Optionen (eine pro Zeile)')}
          </label>
          <textarea
            id={`options-${definition.key}`}
            ref={optionsRef}
            aria-invalid={error?.target === 'options' || undefined}
            aria-describedby={error?.target === 'options' ? errorId : undefined}
            value={optionsText}
            onChange={(event) => {
              setOptionsText(event.target.value);
              setError(undefined);
            }}
            rows={3}
            placeholder={t('fieldConfig.optionsPlaceholder')}
            className={`${dialogInputClass} resize-y py-2 leading-6 w-full`}
          />
        </div>
      )}
      {error && (
        <p id={errorId} role="alert" className="mt-1.5 text-xs font-medium text-red-600">
          {error.text}
        </p>
      )}
    </div>
  );
}
