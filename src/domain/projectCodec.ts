import type {
  CustomFieldDefinition,
  CustomMedium,
  MetaData,
  Scene,
  SceneComment,
  StoryboardProject,
} from './types';
import { CUSTOM_MEDIA, PRODUCT_TYPES, isSceneDetailFieldVisible } from './formatConfig';
import {
  MAX_CUSTOM_FIELDS,
  MAX_CUSTOM_FIELD_DESCRIPTION_LENGTH,
  MAX_CUSTOM_FIELD_LABEL_LENGTH,
  isActiveField,
  normalizeSelectOptions,
} from './customFields';
import { generateId } from './idGenerator';

export const PROJECT_VERSION = '1.7';
export const MAX_SCENES = 200;
export const MAX_COMMENTS_PER_SCENE = 100;
export const MAX_COMMENT_LENGTH = 2000;

function validateComments(value: unknown): SceneComment[] | undefined {
  if (!Array.isArray(value)) return undefined;
  const seenIds = new Set<string>();
  const comments: SceneComment[] = [];
  for (const item of value) {
    if (comments.length >= MAX_COMMENTS_PER_SCENE) break;
    if (!isRecord(item)) continue;
    const text = str(item.text).trim().slice(0, MAX_COMMENT_LENGTH);
    if (!text) continue;
    const id =
      typeof item.id === 'string' && item.id && !seenIds.has(item.id) ? item.id : generateId();
    seenIds.add(id);
    comments.push({
      id,
      text,
      done: item.done === true,
      createdAt: typeof item.createdAt === 'string' ? item.createdAt : '',
    });
  }
  return comments.length > 0 ? comments : undefined;
}

export const PROJECT_VALIDATION_CODES = [
  'versionMissing',
  'versionInvalid',
  'versionTooNew',
  'invalidFormat',
  'incompleteStructure',
  'codecTooManyScenes',
  'sceneCorrupt',
  'invalidCustomMedium',
] as const;
export type ProjectValidationCode = (typeof PROJECT_VALIDATION_CODES)[number];

export class ProjectValidationError extends Error {
  constructor(
    readonly code: ProjectValidationCode,
    readonly params: Record<string, number> = {},
  ) {
    super(code);
    this.name = 'ProjectValidationError';
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function str(value: unknown, fallback = ''): string {
  return typeof value === 'string' ? value : fallback;
}

function appendLegacyValue(current: string, legacy: string): string {
  if (!legacy.trim()) return current;
  return current.trim() ? `${current}\n\n${legacy}` : legacy;
}

function imageFileName(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  if (!value.startsWith('images/')) return null;
  if (value.includes('\\') || value.split('/').includes('..')) return null;
  return value;
}

function validateVersion(value: unknown): string {
  if (typeof value !== 'string') throw new ProjectValidationError('versionMissing');
  const match = /^(\d+)(?:\.(\d+))?$/.exec(value);
  if (!match || Number(match[1]) < 1) {
    throw new ProjectValidationError('versionInvalid');
  }
  const major = Number(match[1]);
  const minor = Number(match[2] ?? 0);
  if (major > 1 || (major === 1 && minor > 7)) {
    throw new ProjectValidationError('versionTooNew');
  }
  return PROJECT_VERSION;
}

function validateFieldDefinitions(
  value: unknown,
  productType: MetaData['productType'],
  customMedium?: CustomMedium,
): CustomFieldDefinition[] | undefined {
  if (!Array.isArray(value)) return undefined;
  const seenKeys = new Set<string>();
  const seenLabels = new Set<string>();
  const definitions: CustomFieldDefinition[] = [];
  let activeCount = 0;
  for (const item of value) {
    if (!isRecord(item)) continue;
    const key = str(item.key).trim();
    // Nur aktive Felder zählen gegen das Limit; ausgeblendete Presets sind endlich und eindeutig.
    const active = isActiveField(key, productType, customMedium);
    if (active && activeCount >= MAX_CUSTOM_FIELDS) continue;
    const label = str(item.label).trim().slice(0, MAX_CUSTOM_FIELD_LABEL_LENGTH);
    const description = str(item.description).trim().slice(0, MAX_CUSTOM_FIELD_DESCRIPTION_LENGTH);
    const normalizedLabel = label.toLocaleLowerCase('de');
    // Labels nur unter aktiven Feldern eindeutig: Presets verschiedener Formate teilen Labels.
    if (!key || !label || seenKeys.has(key) || (active && seenLabels.has(normalizedLabel)))
      continue;
    seenKeys.add(key);
    if (active) {
      seenLabels.add(normalizedLabel);
      activeCount++;
    }
    // type 'select' nur mit gültigen Optionen; sonst auf Freitext zurückfallen.
    const options = Array.isArray(item.options)
      ? normalizeSelectOptions(item.options.filter((o): o is string => typeof o === 'string'))
      : [];
    if (item.type === 'select' && options.length > 0) {
      definitions.push({
        key,
        label,
        type: 'select',
        options,
        ...(description ? { description } : {}),
      });
    } else {
      definitions.push({ key, label, ...(description ? { description } : {}) });
    }
  }
  return definitions.length > 0 ? definitions : undefined;
}

/**
 * Gemeinsamer Decoder für ZIP-Import und IndexedDB-Restore.
 * Normalisiert v1-Daten und verwirft unbekannte Felder kontrolliert.
 */
export function decodeProject(raw: unknown): StoryboardProject {
  if (!isRecord(raw)) throw new ProjectValidationError('invalidFormat');
  const version = validateVersion(raw.version);
  const migrateLegacyFields = Number.parseInt(str(raw.version).split('.')[1] ?? '0', 10) < 6;
  if (!isRecord(raw.metaData) || !Array.isArray(raw.scenes)) {
    throw new ProjectValidationError('incompleteStructure');
  }
  if (raw.scenes.length > MAX_SCENES) {
    throw new ProjectValidationError('codecTooManyScenes', { max: MAX_SCENES });
  }

  const md = raw.metaData;
  const productType = PRODUCT_TYPES.includes(md.productType as MetaData['productType'])
    ? (md.productType as MetaData['productType'])
    : 'custom';
  if (md.customMedium !== undefined && !CUSTOM_MEDIA.includes(md.customMedium as CustomMedium)) {
    throw new ProjectValidationError('invalidCustomMedium');
  }
  const customMedium =
    (md.customMedium as CustomMedium | undefined) ??
    (productType === 'custom' && Number.parseInt(str(raw.version).split('.')[1] ?? '0', 10) < 7
      ? 'video'
      : undefined);
  const complexity =
    typeof md.complexity === 'string' && ['simple', 'standard', 'advanced'].includes(md.complexity)
      ? (md.complexity as import('./types').Complexity)
      : 'standard';
  const pp = isRecord(raw.prePlanning) ? raw.prePlanning : {};
  const seenIds = new Set<string>();
  const scenes: Scene[] = raw.scenes.map((scene, index) => {
    if (!isRecord(scene)) {
      throw new ProjectValidationError('sceneCorrupt', { n: index + 1 });
    }
    const customFields = isRecord(scene.customFields)
      ? (Object.fromEntries(
          Object.entries(scene.customFields).filter(
            ([, fieldValue]) => typeof fieldValue === 'string',
          ),
        ) as Record<string, string>)
      : undefined;
    const id =
      typeof scene.id === 'string' && scene.id && !seenIds.has(scene.id) ? scene.id : generateId();
    seenIds.add(id);
    const comments = validateComments(scene.comments);
    const altText = str(scene.altText);
    const imageFit = scene.imageFit === 'contain' ? 'contain' : 'cover';
    const audio = isRecord(scene.audio) ? scene.audio : {};
    const camera = isRecord(scene.camera) ? scene.camera : {};
    const text = str(scene.text || scene.audioText);
    const soundEffects = str(audio.soundEffects);
    const shotSize = str(camera.shotSize);
    const soundVisible = isSceneDetailFieldVisible(
      productType,
      complexity,
      'soundEffects',
      customMedium,
    );
    const legacyCamera = appendLegacyValue(
      appendLegacyValue(shotSize, str(camera.angle)),
      str(camera.movement),
    );
    const legacyMusic = str(audio.music);

    return {
      id,
      orderIndex: typeof scene.orderIndex === 'number' ? scene.orderIndex : index,
      imageFileName: imageFileName(scene.imageFileName),
      action: appendLegacyValue(str(scene.action || scene.directorNotes), legacyCamera),
      text: migrateLegacyFields
        ? appendLegacyValue(
            appendLegacyValue(text, str(audio.dialogue)),
            soundVisible ? '' : legacyMusic,
          )
        : text,
      audio: {
        soundEffects: migrateLegacyFields
          ? appendLegacyValue(soundEffects, soundVisible ? legacyMusic : '')
          : soundEffects,
      },
      title: str(scene.title),
      location: str(scene.location),
      materials: Array.isArray(scene.materials) ? scene.materials.map((x) => str(x)) : [],
      imageFit,
      ...(altText ? { altText } : {}),
      ...(customFields && Object.keys(customFields).length > 0 ? { customFields } : {}),
      ...(comments ? { comments } : {}),
    };
  });

  const fieldDefinitions = validateFieldDefinitions(
    raw.fieldDefinitions,
    productType,
    customMedium,
  );
  return {
    version,
    metaData: {
      id: str(md.id) || generateId(),
      projectName: str(md.projectName),
      groupMembers: Array.isArray(md.groupMembers)
        ? md.groupMembers.map((x) => str(x))
        : typeof md.participants === 'string'
          ? [md.participants]
          : [],
      topic: str(md.topic),
      subject: str(md.subject),
      productType,
      ...(customMedium ? { customMedium } : {}),
      complexity,
      date: str(md.date),
    },
    prePlanning: {
      logline: str(pp.logline),
      objective: str(pp.objective),
      roles: str(pp.roles),
      resources: str(pp.resources),
    },
    ...(fieldDefinitions ? { fieldDefinitions } : {}),
    scenes,
  };
}
