import type { RefObject } from 'react';
import { useTranslation } from 'react-i18next';
import { MAX_CUSTOM_FIELDS, MAX_CUSTOM_FIELD_LABEL_LENGTH } from '../../../domain/customFields';
import type { CustomFieldType } from '../../../domain/types';
import { buttonPrimary } from '../../../shared/ui/fieldStyles';

const dialogInputClass =
  'min-h-11 w-full rounded-lg border border-slate-300 bg-slate-50 px-3 text-sm outline-none focus:border-blue-500 focus:bg-white focus:ring-3 focus:ring-blue-100';

type Message = { text: string; kind: 'error' | 'info' } | null;

interface AddFieldFormProps {
  count: number;
  addInputRef: RefObject<HTMLInputElement | null>;
  optionsInputRef: RefObject<HTMLTextAreaElement | null>;
  errorTarget: 'label' | 'options';
  newLabel: string;
  setNewLabel: (value: string) => void;
  newDescription: string;
  setNewDescription: (value: string) => void;
  newType: CustomFieldType;
  setNewType: (value: CustomFieldType) => void;
  newOptions: string;
  setNewOptions: (value: string) => void;
  message: Message;
  clearMessage: () => void;
  handleAdd: () => void;
}

export default function AddFieldForm({
  count,
  addInputRef,
  optionsInputRef,
  errorTarget,
  newLabel,
  setNewLabel,
  newDescription,
  setNewDescription,
  newType,
  setNewType,
  newOptions,
  setNewOptions,
  message,
  clearMessage,
  handleAdd,
}: AddFieldFormProps) {
  const { t } = useTranslation();
  const isError = message?.kind === 'error';
  return (
    <section aria-labelledby="add-field-title">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h3 id="add-field-title" className="text-sm font-semibold text-slate-900">
            {t('fieldConfig.addHeading')}
          </h3>
          <p className="mt-1 text-xs text-slate-500">
            <span className="tabular-nums">
              {t('fieldConfig.usage', { count: count, max: MAX_CUSTOM_FIELDS })}
            </span>
          </p>
        </div>
      </div>
      <div className="mt-4 space-y-3">
        <div className="flex items-end gap-3 max-sm:flex-col max-sm:items-stretch">
          <div className="flex-1">
            <label
              htmlFor="newFieldName"
              className="mb-1.5 block text-xs font-semibold text-slate-700"
            >
              {t('fieldConfig.newLabel', 'Feldname')}
            </label>
            <input
              id="newFieldName"
              ref={addInputRef}
              type="text"
              value={newLabel}
              maxLength={MAX_CUSTOM_FIELD_LABEL_LENGTH}
              placeholder={t('fieldConfig.newPlaceholder')}
              aria-invalid={isError && errorTarget === 'label' ? 'true' : undefined}
              aria-describedby={
                isError && errorTarget === 'label' ? 'field-config-message' : undefined
              }
              onChange={(event) => {
                setNewLabel(event.target.value);
                clearMessage();
              }}
              onKeyDown={(event) => {
                if (event.key === 'Enter' && newType === 'text') {
                  event.preventDefault();
                  handleAdd();
                }
              }}
              className={`${dialogInputClass} w-full ${isError && errorTarget === 'label' ? 'border-red-500 focus:border-red-500 focus:ring-red-100' : ''}`}
            />
            {isError && errorTarget === 'label' && (
              <p
                id="field-config-message"
                role="alert"
                className="mt-1.5 text-xs font-medium text-red-600"
              >
                {message.text}
              </p>
            )}
          </div>
          <div className="flex-1">
            <label
              htmlFor="newFieldDesc"
              className="mb-1.5 block text-xs font-semibold text-slate-700"
            >
              {t('fieldConfig.newDescLabel', 'Hilfstext (optional)')}
            </label>
            <input
              id="newFieldDesc"
              type="text"
              value={newDescription}
              maxLength={100}
              placeholder={t('fieldConfig.newDescPlaceholder', 'Erklärung des Feldes')}
              onChange={(event) => setNewDescription(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter' && newType === 'text') {
                  event.preventDefault();
                  handleAdd();
                }
              }}
              className={`${dialogInputClass} w-full`}
            />
          </div>
          <div className="sm:w-40">
            <label
              htmlFor="newFieldType"
              className="mb-1.5 block text-xs font-semibold text-slate-700"
            >
              {t('fieldConfig.typeLabel', 'Feldtyp')}
            </label>
            <select
              id="newFieldType"
              value={newType}
              onChange={(event) => {
                setNewType(event.target.value as CustomFieldType);
                clearMessage();
              }}
              className={`${dialogInputClass} w-full appearance-none`}
            >
              <option value="text">{t('fieldConfig.typeText')}</option>
              <option value="select">{t('fieldConfig.typeSelect')}</option>
            </select>
          </div>
          <button
            type="button"
            onClick={handleAdd}
            disabled={count >= MAX_CUSTOM_FIELDS}
            className={`${buttonPrimary} min-h-11 shrink-0`}
          >
            {t('fieldConfig.add')}
          </button>
        </div>
        {newType === 'select' && (
          <div>
            <label
              htmlFor="newFieldOptions"
              className="mb-1.5 block text-xs font-semibold text-slate-700"
            >
              {t('fieldConfig.optionsAdd', 'Optionen (eine pro Zeile)')}
            </label>
            <textarea
              id="newFieldOptions"
              ref={optionsInputRef}
              aria-invalid={isError && errorTarget === 'options' ? 'true' : undefined}
              aria-describedby={
                isError && errorTarget === 'options' ? 'field-options-message' : undefined
              }
              value={newOptions}
              onChange={(event) => {
                setNewOptions(event.target.value);
                clearMessage();
              }}
              rows={3}
              placeholder={t('fieldConfig.optionsPlaceholder')}
              className={`${dialogInputClass} w-full resize-y py-2 leading-6`}
            />
            {isError && errorTarget === 'options' && (
              <p
                id="field-options-message"
                role="alert"
                className="mt-1.5 text-xs font-medium text-red-600"
              >
                {message.text}
              </p>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
