import type { Complexity, CustomMedium, CustomFieldDefinition, ProductType, Scene } from './types';
import { resolveFormatSpec, getSceneDetailVisibility } from './formatConfig';
import { isPresetVisible } from './customFields';

export type SceneStatus = 'complete' | 'partial' | 'empty';
export type SceneMissingField = 'image' | 'action' | 'text';

interface StatusContext {
  productType: ProductType;
  complexity: Complexity;
  customMedium?: CustomMedium;
  fieldDefinitions?: CustomFieldDefinition[];
}

/** Kernangaben, die im aktuellen Format für eine vollständige Szene fehlen. */
export function getSceneMissingFields(
  scene: Scene,
  hasImage: boolean,
  context: StatusContext,
): SceneMissingField[] {
  const spec = resolveFormatSpec(context.productType, context.customMedium);
  const missing: SceneMissingField[] = [];
  if ((spec.requiresImage ?? spec.hasImage) && !hasImage) missing.push('image');
  if (!scene.action?.trim()) missing.push('action');
  if (spec.requiresText !== false && !scene.text?.trim()) missing.push('text');
  return missing;
}

/**
 * Stand einer Szene für Prüfen- und Export-Schritt. Nur Felder zählen, die im
 * aktuellen Format und Detailgrad sichtbar sind. Vollständig bedeutet, dass
 * die Kernangaben des Formats vorhanden sind.
 */
export function getSceneStatus(
  scene: Scene,
  hasImage: boolean,
  context: StatusContext,
): SceneStatus {
  const { productType, complexity, fieldDefinitions, customMedium } = context;
  const visible = getSceneDetailVisibility(productType, complexity, customMedium);
  const hasVisibleCustomContent = (fieldDefinitions ?? []).some(
    (definition) =>
      isPresetVisible(definition.key, productType, complexity, customMedium) &&
      !!scene.customFields?.[definition.key]?.trim(),
  );
  const hasContent =
    !!scene.title?.trim() ||
    !!scene.action?.trim() ||
    !!scene.text?.trim() ||
    (visible.soundEffects && !!scene.audio?.soundEffects?.trim()) ||
    (visible.location && !!scene.location?.trim()) ||
    (visible.materials && !!scene.materials?.length) ||
    hasVisibleCustomContent;

  if (!hasImage && !hasContent) return 'empty';
  return getSceneMissingFields(scene, hasImage, context).length === 0 ? 'complete' : 'partial';
}

export function areAllScenesComplete(
  scenes: Scene[],
  imageUrls: Record<string, string>,
  context: StatusContext,
): boolean {
  return (
    scenes.length > 0 &&
    scenes.every((scene) => getSceneStatus(scene, !!imageUrls[scene.id], context) === 'complete')
  );
}

/** Es gibt Szenen und keine davon ist ganz leer. */
export function hasNoEmptyScenes(
  scenes: Scene[],
  imageUrls: Record<string, string>,
  context: StatusContext,
): boolean {
  return (
    scenes.length > 0 &&
    scenes.every((scene) => getSceneStatus(scene, !!imageUrls[scene.id], context) !== 'empty')
  );
}
