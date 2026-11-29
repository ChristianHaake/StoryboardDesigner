import { useCallback, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useStoryboardStore } from '../../shared/store/useStoryboardStore';
import {
  MAX_CUSTOM_FIELDS,
  isActiveField,
  presetFieldMinComplexity,
  validateCustomFieldLabel,
  validateSelectOptions,
} from '../../domain/customFields';
import { COMPLEXITY_RANK, resolveFormatSpec } from '../../domain/formatConfig';
import { buttonSecondary } from '../../shared/ui/fieldStyles';
import { confirmAction } from '../../shared/ui/confirm';
import type { CustomFieldType } from '../../domain/types';
import { X } from 'lucide-react';
import AddFieldForm from './field-config/AddFieldForm';
import FieldDefinitionRow from './field-config/FieldDefinitionRow';

interface FieldConfigDialogProps {
  open: boolean;
  onClose: () => void;
}

const EMPTY_DEFINITIONS: never[] = [];

export default function FieldConfigDialog({ open, onClose }: FieldConfigDialogProps) {
  const { t } = useTranslation();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const addInputRef = useRef<HTMLInputElement>(null);
  const optionsInputRef = useRef<HTMLTextAreaElement>(null);
  const [errorTarget, setErrorTarget] = useState<'label' | 'options'>('label');
  const [newLabel, setNewLabel] = useState('');
  const [newDescription, setNewDescription] = useState('');
  const definitions = useStoryboardStore((state) => state.fieldDefinitions ?? EMPTY_DEFINITIONS);
  const productType = useStoryboardStore((state) => state.metaData.productType);
  const customMedium = useStoryboardStore((s) => s.metaData.customMedium);
  const complexity = useStoryboardStore((state) => state.metaData.complexity);
  const addCustomField = useStoryboardStore((state) => state.addCustomField);
  const renameCustomField = useStoryboardStore((state) => state.renameCustomField);
  const updateCustomFieldOptions = useStoryboardStore((state) => state.updateCustomFieldOptions);
  const deleteCustomField = useStoryboardStore((state) => state.deleteCustomField);
  const applyCurrentFormatPreset = useStoryboardStore((state) => state.applyCurrentFormatPreset);
  const [newType, setNewType] = useState<CustomFieldType>('text');
  const [newOptions, setNewOptions] = useState('');
  const [message, setMessage] = useState<{ text: string; kind: 'error' | 'info' } | null>(null);
  const hasFormatPreset = resolveFormatSpec(productType, customMedium).presets.some(
    (preset) => !preset.retired,
  );
  const activeDefinitions = definitions.filter((definition) =>
    isActiveField(definition.key, productType, customMedium),
  );
  const preservedDefinitions = definitions.filter(
    (definition) => !isActiveField(definition.key, productType, customMedium),
  );

  const notify = useCallback((text: string, kind: 'error' | 'info') => {
    setMessage({ text, kind });
  }, []);

  const closeDialog = useCallback(() => {
    dialogRef.current?.close();
    setMessage(null);
    onClose();
  }, [onClose]);

  useEffect(() => {
    if (!open) return;
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (!dialog.open) dialog.showModal();
    window.setTimeout(() => addInputRef.current?.focus(), 0);

    function handleEscape(event: KeyboardEvent) {
      if (event.key !== 'Escape' || event.defaultPrevented) return;
      // A nested confirmation owns Escape and must not close this dialog.
      if (event.target instanceof Element && event.target.closest('dialog') !== dialog) return;
      event.preventDefault();
      event.stopPropagation();
      closeDialog();
    }

    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [closeDialog, open]);

  function handleAdd() {
    const options = newType === 'select' ? newOptions.split('\n') : [];
    const labelError = validateCustomFieldLabel(newLabel, activeDefinitions);
    const optionsError = newType === 'select' ? validateSelectOptions(options) : null;
    if (labelError || optionsError) {
      setErrorTarget(labelError ? 'label' : 'options');
      notify(t(`fields.${labelError ?? optionsError!}`), 'error');
      (labelError ? addInputRef.current : optionsInputRef.current)?.focus();
      return;
    }
    const error = addCustomField(newLabel, newType, options, newDescription);
    if (error) {
      setErrorTarget('label');
      notify(error, 'error');
      addInputRef.current?.focus();
      return;
    }
    setNewLabel('');
    setNewDescription('');
    setNewOptions('');
    setNewType('text');
    notify(t('fieldConfig.added'), 'info');
    addInputRef.current?.focus();
  }

  function handleSave(key: string, label: string, options?: string[], description?: string) {
    const labelError = validateCustomFieldLabel(label, activeDefinitions, key);
    if (labelError) return { target: 'label' as const, text: t(`fields.${labelError}`) };
    const optionsError = options ? validateSelectOptions(options) : null;
    if (optionsError) return { target: 'options' as const, text: t(`fields.${optionsError}`) };
    const renameError = renameCustomField(key, label, description);
    if (renameError) return { target: 'label' as const, text: renameError };
    if (options) {
      const optionsError = updateCustomFieldOptions(key, options);
      if (optionsError) return { target: 'options' as const, text: optionsError };
    }
    notify(t('fieldConfig.renamed'), 'info');
  }

  async function handleDelete(key: string, label: string, trigger: HTMLButtonElement) {
    if (
      !(await confirmAction(
        t('fieldConfig.confirmDelete', { label }),
        t('confirm.delete'),
        trigger,
      ))
    ) {
      return;
    }
    deleteCustomField(key);
    notify(t('fieldConfig.deleted'), 'info');
    // The confirmed deletion removes its trigger; continue at the add-field input.
    addInputRef.current?.focus();
  }

  function handleApplyPreset() {
    const added = applyCurrentFormatPreset();
    notify(
      added > 0 ? t('fieldConfig.presetAdded', { count: added }) : t('fieldConfig.presetComplete'),
      'info',
    );
  }

  if (!open) return null;

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="field-config-title"
      className="m-auto max-h-[min(90vh,760px)] w-[min(92vw,640px)] overflow-hidden rounded-xl border border-slate-200 bg-white p-0 text-slate-900 shadow-2xl backdrop:bg-slate-950/50"
      onCancel={(event) => {
        event.preventDefault();
        closeDialog();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) closeDialog();
      }}
    >
      <div className="flex max-h-[min(90vh,760px)] flex-col">
        <header className="flex items-start justify-between gap-4 border-b border-slate-200 px-5 py-4 sm:px-6">
          <div>
            <h2 id="field-config-title" className="text-lg font-bold tracking-tight">
              {t('fieldConfig.title')}
            </h2>
            <p className="mt-1 text-sm text-slate-600">{t('fieldConfig.description')}</p>
          </div>
          <button
            type="button"
            onClick={closeDialog}
            aria-label={t('fieldConfig.close')}
            title={t('fieldConfig.close')}
            className="inline-flex size-11 shrink-0 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900"
          >
            <X className="w-5 h-5" strokeWidth={2} aria-hidden="true" />
          </button>
        </header>

        <div className="overflow-y-auto px-5 py-5 sm:px-6">
          <AddFieldForm
            count={activeDefinitions.length}
            addInputRef={addInputRef}
            optionsInputRef={optionsInputRef}
            errorTarget={errorTarget}
            newLabel={newLabel}
            setNewLabel={setNewLabel}
            newDescription={newDescription}
            setNewDescription={setNewDescription}
            newType={newType}
            setNewType={setNewType}
            newOptions={newOptions}
            setNewOptions={setNewOptions}
            message={message}
            clearMessage={() => setMessage(null)}
            handleAdd={handleAdd}
          />

          <section className="mt-6 border-t border-slate-200 pt-5" aria-labelledby="preset-title">
            <div className="flex items-center justify-between gap-4 max-sm:items-start">
              <div>
                <h3 id="preset-title" className="text-sm font-semibold text-slate-900">
                  {t('fieldConfig.presetHeading')}
                </h3>
                <p className="mt-1 text-xs text-slate-500">
                  {t('fieldConfig.presetDescription', {
                    format: t(`format.${productType}`),
                  })}
                </p>
              </div>
              <button
                type="button"
                onClick={handleApplyPreset}
                disabled={!hasFormatPreset || activeDefinitions.length >= MAX_CUSTOM_FIELDS}
                className={`${buttonSecondary} min-h-11 shrink-0`}
              >
                {t('fieldConfig.apply')}
              </button>
            </div>
            <p className="mt-3 text-xs text-slate-500">{t('fieldConfig.languageNote')}</p>
          </section>

          <section className="mt-6 border-t border-slate-200 pt-5" aria-labelledby="fields-title">
            <h3 id="fields-title" className="text-sm font-semibold text-slate-900">
              {t('fieldConfig.activeHeading')}
            </h3>
            {activeDefinitions.length === 0 ? (
              <p className="mt-3 rounded-lg bg-slate-50 px-4 py-4 text-sm text-slate-600">
                {t('fieldConfig.empty')}
              </p>
            ) : (
              <div className="mt-3 space-y-2">
                {activeDefinitions.map((definition) => {
                  const min = presetFieldMinComplexity(definition.key);
                  const belowActive = min && COMPLEXITY_RANK[complexity] < COMPLEXITY_RANK[min];
                  const levelLabel =
                    min === 'advanced'
                      ? t('wizard.complexityAdvanced')
                      : t('wizard.complexityStandard');
                  const hint = belowActive
                    ? t('fieldConfig.presetMinNote', { level: levelLabel })
                    : undefined;
                  return (
                    <FieldDefinitionRow
                      key={definition.key}
                      definition={definition}
                      onSave={handleSave}
                      onDelete={handleDelete}
                      minComplexityHint={hint}
                    />
                  );
                })}
              </div>
            )}
          </section>

          {preservedDefinitions.length > 0 && (
            <details className="mt-6 border-t border-slate-200 pt-5">
              <summary className="min-h-11 cursor-pointer text-sm font-semibold text-slate-700">
                <span className="tabular-nums">
                  {t('fieldConfig.preservedHeading', { count: preservedDefinitions.length })}
                </span>
              </summary>
              <p className="mb-3 text-xs text-slate-500">{t('fieldConfig.preservedDescription')}</p>
              <div className="space-y-2">
                {preservedDefinitions.map((definition) => (
                  <FieldDefinitionRow
                    key={definition.key}
                    definition={definition}
                    onSave={handleSave}
                    onDelete={handleDelete}
                  />
                ))}
              </div>
            </details>
          )}

          {message && message.kind !== 'error' && (
            <p role="status" className="mt-4 rounded-lg bg-blue-50 px-3 py-2 text-sm text-blue-900">
              {message.text}
            </p>
          )}
        </div>

        <footer className="flex justify-end border-t border-slate-200 px-5 py-4 sm:px-6">
          <button
            type="button"
            onClick={closeDialog}
            className="min-h-11 rounded-lg bg-slate-900 px-5 text-sm font-semibold text-white hover:bg-slate-800"
          >
            {t('fieldConfig.done')}
          </button>
        </footer>
      </div>
    </dialog>
  );
}
