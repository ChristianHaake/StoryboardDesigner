import { useTranslation } from 'react-i18next';
import { useStoryboardStore } from '../../../shared/store/useStoryboardStore';
import { isPresetVisible } from '../../../domain/customFields';
import type {
  Complexity,
  CustomMedium,
  CustomFieldDefinition,
  ProductType,
  Scene,
} from '../../../domain/types';
import AutoResizeTextarea from '../../../shared/ui/AutoResizeTextarea';
import { inputClass, labelClass } from '../../../shared/ui/fieldStyles';

interface SceneCustomFieldsProps {
  scene: Scene;
  fieldDefinitions: CustomFieldDefinition[];
  productType: ProductType;
  complexity: Complexity;
  customMedium?: CustomMedium;
}

export default function SceneCustomFields({
  scene,
  fieldDefinitions,
  productType,
  complexity,
  customMedium,
}: SceneCustomFieldsProps) {
  const { t } = useTranslation();
  const updateCustomField = useStoryboardStore((state) => state.updateCustomField);
  return (
    <>
      {/* Custom Fields (aus v1 für Legacy-Projekte/Vorlagen) */}
      {fieldDefinitions.map((definition) => {
        const value = scene.customFields?.[definition.key] ?? '';
        // Format-Presets erst ab ihrer Mindeststufe zeigen, damit „Einfach"
        // schlank bleibt. Nutzerfelder (kein min) immer sichtbar.
        if (!isPresetVisible(definition.key, productType, complexity, customMedium)) return null;
        const fieldId = `custom-${definition.key}-${scene.id}`;
        const isSelect = definition.type === 'select' && definition.options;
        // Altwert, der nicht (mehr) in den Optionen liegt, bleibt wählbar.
        const options =
          isSelect && value && !definition.options!.includes(value)
            ? [value, ...definition.options!]
            : (definition.options ?? []);
        return (
          <div key={definition.key} className={value ? '' : 'print:hidden'}>
            <label className={labelClass} htmlFor={fieldId}>
              {definition.label}
            </label>
            {isSelect ? (
              <select
                id={fieldId}
                className={`${inputClass} appearance-none`}
                value={value}
                aria-describedby={definition.description ? `${fieldId}-desc` : undefined}
                onChange={(event) =>
                  updateCustomField(scene.id, definition.key, event.target.value)
                }
              >
                <option value="">{t('scene.selectPlaceholder')}</option>
                {options.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            ) : (
              <AutoResizeTextarea
                id={fieldId}
                placeholder={t('scene.customPlaceholder', { label: definition.label })}
                aria-describedby={definition.description ? `${fieldId}-desc` : undefined}
                value={value}
                onChange={(event) =>
                  updateCustomField(scene.id, definition.key, event.target.value)
                }
              />
            )}
            {definition.description && (
              <p className="mt-1.5 text-xs text-slate-500 print:hidden" id={`${fieldId}-desc`}>
                {definition.description}
              </p>
            )}
          </div>
        );
      })}
    </>
  );
}
