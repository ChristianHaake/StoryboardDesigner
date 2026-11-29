import type { Complexity, CustomFieldType, CustomMedium, ProductType } from './types';

// Einzige Quelle der Wahrheit für die Feld-Zuordnung pro Format: Bildfeld,
// Beschriftungen der Kernfelder, eingebaute Detailfelder (mit Mindeststufe) und
// Format-Presets. Editor, Präsentation, Prüfung und Vorlagen lesen nur hier.

export type SceneDetailField = 'soundEffects' | 'location' | 'materials';

type SceneKey =
  | 'stageActionLabel'
  | 'stageActionPlaceholder'
  | 'actionLabel'
  | 'actionLabelTopic'
  | 'actionLabelVisual'
  | 'actionPlaceholder'
  | 'actionPlaceholderTopic'
  | 'actionPlaceholderVisual'
  | 'bubbleTextLabel'
  | 'optionalAudioTextLabel'
  | 'optionalAudioTextPlaceholder'
  | 'podcastTextLabel'
  | 'podcastTextPlaceholder'
  | 'socialTextLabel'
  | 'socialTextPlaceholder'
  | 'speechLabel'
  | 'speechPlaceholder'
  | 'spokenDialogueLabel'
  | 'voiceoverLabel'
  | 'voiceoverPlaceholder'
  | 'bubbleTextPlaceholder';

export interface PresetField {
  key: string;
  labelKey: string;
  type?: CustomFieldType;
  optionKeys?: string[]; // i18n-Keys der Auswahloptionen (nur bei type 'select')
  descriptionKey?: string; // i18n-Key für den Hilfstext
  retired?: boolean; // Legacy-Feld: Daten bleiben erhalten, UI bietet es nicht mehr an.
  // Ab welcher Detailstufe das Feld im Editor erscheint. Ohne Angabe: immer.
  // Verhindert, dass Format-Presets die „Einfach"-Stufe überfrachten (#UIX).
  minComplexity?: Complexity;
}

export interface FormatSpec {
  hasImage: boolean; // false = reine Audioformate (kein Bild/Szene-Bezug)
  requiresImage?: boolean; // Ohne Angabe folgt die Pflicht hasImage.
  materialsLabel?: 'materialsLabel' | 'recordingNeedsLabel' | 'soundMaterialsLabel';
  requiresText?: boolean; // false = sichtbares Textfeld ist für vollständige Szenen optional
  actionLabel: SceneKey;
  actionPlaceholder: SceneKey;
  textLabel: SceneKey;
  textPlaceholder: SceneKey;
  detailFields: Partial<Record<SceneDetailField, Complexity>>;
  // Stabile Keys; Labels und Optionen werden zur Aufruf-Zeit übersetzt. Bereits in
  // eine .storyboard gespeicherte Werte bleiben unverändert (Projektinhalt).
  // Kamera-Presets verwenden stabile Schlüssel; Legacy-Kamerafelder werden
  // beim Projektimport in sichtbare Szenenfelder migriert.
  presets: PresetField[];
}

const VISUAL = {
  hasImage: true,
  actionLabel: 'actionLabelVisual',
  actionPlaceholder: 'actionPlaceholderVisual',
} as const;

const AUDIO = {
  hasImage: false,
  actionLabel: 'actionLabel',
  actionPlaceholder: 'actionPlaceholder',
} as const;

const SHOT_SIZE_OPTION_KEYS = [
  'presets.shotWide',
  'presets.shotFull',
  'presets.shotMedium',
  'presets.shotCloseUp',
  'presets.shotDetail',
  'presets.shotAmerican',
];

export const FORMAT_SPECS: Record<ProductType, FormatSpec> = {
  shortFilm: {
    ...VISUAL,
    textLabel: 'speechLabel',
    textPlaceholder: 'speechPlaceholder',
    detailFields: {
      soundEffects: 'standard',
      location: 'standard',
      materials: 'advanced',
    },
    presets: [
      {
        key: 'preset:shortFilm:shot-size',
        labelKey: 'presets.filmShotSize',
        descriptionKey: 'presets.filmShotSizeDesc',
        type: 'select',
        optionKeys: SHOT_SIZE_OPTION_KEYS,
        minComplexity: 'advanced',
      },
      {
        key: 'preset:shortFilm:camera-movement',
        labelKey: 'presets.filmCameraMovement',
        descriptionKey: 'presets.filmCameraMovementDesc',
        minComplexity: 'advanced',
      },
      {
        key: 'preset:shortFilm:caption',
        labelKey: 'presets.caption',
        descriptionKey: 'presets.captionDesc',
        minComplexity: 'standard',
        retired: true,
      },
    ],
  },
  explainerVideo: {
    ...VISUAL,
    textLabel: 'voiceoverLabel',
    textPlaceholder: 'voiceoverPlaceholder',
    detailFields: {
      soundEffects: 'standard',
      location: 'standard',
      materials: 'advanced',
    },
    presets: [
      {
        key: 'preset:explainerVideo:shot-size',
        labelKey: 'presets.filmShotSize',
        descriptionKey: 'presets.filmShotSizeDesc',
        type: 'select',
        optionKeys: SHOT_SIZE_OPTION_KEYS,
        minComplexity: 'advanced',
      },
      {
        key: 'preset:explainerVideo:camera-movement',
        labelKey: 'presets.filmCameraMovement',
        descriptionKey: 'presets.filmCameraMovementDesc',
        minComplexity: 'advanced',
      },
    ],
  },
  socialMediaClip: {
    ...VISUAL,
    textLabel: 'socialTextLabel',
    textPlaceholder: 'socialTextPlaceholder',
    detailFields: {
      soundEffects: 'standard',
      location: 'standard',
      materials: 'advanced',
    },
    presets: [
      {
        key: 'preset:socialMediaClip:hook',
        labelKey: 'presets.socialHook',
        descriptionKey: 'presets.socialHookDesc',
        minComplexity: 'standard',
      },
      {
        key: 'preset:socialMediaClip:format',
        labelKey: 'presets.socialFormat',
        descriptionKey: 'presets.socialFormatDesc',
        type: 'select',
        optionKeys: [
          'presets.socialFormatPortrait',
          'presets.socialFormatLandscape',
          'presets.socialFormatSquare',
        ],
        minComplexity: 'standard',
      },
      {
        key: 'preset:socialMediaClip:shot-size',
        labelKey: 'presets.filmShotSize',
        descriptionKey: 'presets.filmShotSizeDesc',
        type: 'select',
        optionKeys: SHOT_SIZE_OPTION_KEYS,
        minComplexity: 'advanced',
      },
      {
        key: 'preset:socialMediaClip:camera-movement',
        labelKey: 'presets.filmCameraMovement',
        descriptionKey: 'presets.filmCameraMovementDesc',
        minComplexity: 'advanced',
      },
      {
        key: 'preset:socialMediaClip:caption',
        labelKey: 'presets.caption',
        descriptionKey: 'presets.captionDesc',
        minComplexity: 'standard',
        retired: true,
      },
    ],
  },
  stopMotion: {
    ...VISUAL,
    requiresText: false,
    textLabel: 'optionalAudioTextLabel',
    textPlaceholder: 'optionalAudioTextPlaceholder',
    detailFields: {
      soundEffects: 'standard',
      location: 'standard',
      materials: 'advanced',
    },
    presets: [
      {
        key: 'preset:stopMotion:camera-stability',
        labelKey: 'presets.cameraStability',
        descriptionKey: 'presets.cameraStabilityDesc',
        minComplexity: 'advanced',
      },
      {
        key: 'preset:stopMotion:frames',
        labelKey: 'presets.stopMotionFrames',
        descriptionKey: 'presets.stopMotionFramesDesc',
        minComplexity: 'standard',
      },
      {
        key: 'preset:stopMotion:shot-size',
        labelKey: 'presets.filmShotSize',
        descriptionKey: 'presets.filmShotSizeDesc',
        type: 'select',
        optionKeys: SHOT_SIZE_OPTION_KEYS,
        minComplexity: 'advanced',
      },
      {
        key: 'preset:stopMotion:camera-movement',
        retired: true,
        labelKey: 'presets.filmCameraMovement',
        descriptionKey: 'presets.filmCameraMovementDesc',
        minComplexity: 'advanced',
      },
    ],
  },
  custom: {
    ...VISUAL,
    textLabel: 'speechLabel',
    textPlaceholder: 'speechPlaceholder',
    detailFields: {
      soundEffects: 'standard',
      location: 'standard',
      materials: 'advanced',
    },
    presets: [
      {
        key: 'preset:custom:shot-size',
        labelKey: 'presets.filmShotSize',
        descriptionKey: 'presets.filmShotSizeDesc',
        type: 'select',
        optionKeys: SHOT_SIZE_OPTION_KEYS,
        minComplexity: 'advanced',
      },
      {
        key: 'preset:custom:camera-movement',
        labelKey: 'presets.filmCameraMovement',
        descriptionKey: 'presets.filmCameraMovementDesc',
        minComplexity: 'advanced',
      },
    ],
  },
  fotostory: {
    ...VISUAL,
    textLabel: 'bubbleTextLabel',
    textPlaceholder: 'bubbleTextPlaceholder',
    detailFields: {
      location: 'standard',
      materials: 'advanced',
    },
    presets: [
      {
        key: 'preset:fotostory:framing',
        labelKey: 'presets.fotostoryFraming',
        descriptionKey: 'presets.fotostoryFramingDesc',
        minComplexity: 'standard',
      },
      {
        key: 'preset:fotostory:caption',
        labelKey: 'presets.fotostoryCaption',
        descriptionKey: 'presets.fotostoryCaptionDesc',
        minComplexity: 'standard',
        retired: true,
      },
    ],
  },
  comic: {
    ...VISUAL,
    textLabel: 'bubbleTextLabel',
    textPlaceholder: 'bubbleTextPlaceholder',
    detailFields: {
      location: 'standard',
      materials: 'advanced',
    },
    presets: [
      {
        key: 'preset:comic:framing',
        labelKey: 'presets.fotostoryFraming',
        descriptionKey: 'presets.fotostoryFramingDesc',
        minComplexity: 'standard',
      },
      {
        key: 'preset:comic:caption',
        labelKey: 'presets.fotostoryCaption',
        descriptionKey: 'presets.fotostoryCaptionDesc',
        minComplexity: 'standard',
        retired: true,
      },
    ],
  },
  podcast: {
    ...AUDIO,
    materialsLabel: 'recordingNeedsLabel',
    actionLabel: 'actionLabelTopic',
    actionPlaceholder: 'actionPlaceholderTopic',
    textLabel: 'podcastTextLabel',
    textPlaceholder: 'podcastTextPlaceholder',
    detailFields: {
      soundEffects: 'standard',
      materials: 'advanced',
    },
    presets: [],
  },
  audioPlay: {
    ...AUDIO,
    materialsLabel: 'soundMaterialsLabel',
    textLabel: 'spokenDialogueLabel',
    textPlaceholder: 'speechPlaceholder',
    detailFields: {
      soundEffects: 'standard',
      materials: 'advanced',
    },
    presets: [],
  },
  roleplay: {
    ...VISUAL,
    requiresImage: false,
    actionLabel: 'stageActionLabel',
    actionPlaceholder: 'stageActionPlaceholder',
    textLabel: 'spokenDialogueLabel',
    textPlaceholder: 'speechPlaceholder',
    detailFields: {
      soundEffects: 'standard',
      location: 'standard',
      materials: 'advanced',
    },
    presets: [],
  },
};

export const CUSTOM_MEDIA = ['video', 'image', 'audio', 'stage'] as const;

/** Video retains legacy custom preset keys; other media use their established field basis. */
export function getEffectiveProductType(
  productType: ProductType,
  customMedium: CustomMedium = 'video',
): ProductType {
  if (productType !== 'custom') return productType;
  return { video: 'custom', image: 'fotostory', audio: 'podcast', stage: 'roleplay' }[
    customMedium
  ] as ProductType;
}

export function resolveFormatSpec(
  productType: ProductType,
  customMedium?: CustomMedium,
): FormatSpec {
  return FORMAT_SPECS[getEffectiveProductType(productType, customMedium)];
}

export const PRODUCT_TYPES = Object.keys(FORMAT_SPECS) as ProductType[];

// Rangfolge der Detailstufen; höher = mehr Felder sichtbar.
export const COMPLEXITY_RANK: Record<Complexity, number> = {
  simple: 0,
  standard: 1,
  advanced: 2,
};

export function isSceneDetailFieldVisible(
  productType: ProductType,
  complexity: Complexity,
  field: SceneDetailField,
  customMedium?: CustomMedium,
): boolean {
  const minimum = resolveFormatSpec(productType, customMedium).detailFields[field];
  return minimum !== undefined && COMPLEXITY_RANK[complexity] >= COMPLEXITY_RANK[minimum];
}

export function getVisibleSceneDetailFields(
  productType: ProductType,
  complexity: Complexity,
  customMedium?: CustomMedium,
): SceneDetailField[] {
  return (
    Object.keys(resolveFormatSpec(productType, customMedium).detailFields) as SceneDetailField[]
  ).filter((field) => isSceneDetailFieldVisible(productType, complexity, field, customMedium));
}

/** Sichtbarkeit aller eingebauten Detailfelder auf einmal (Editor, Präsentation, Prüfung). */
export function getSceneDetailVisibility(
  productType: ProductType,
  complexity: Complexity,
  customMedium?: CustomMedium,
): Record<SceneDetailField, boolean> {
  const visible = new Set(getVisibleSceneDetailFields(productType, complexity, customMedium));
  return {
    soundEffects: visible.has('soundEffects'),
    location: visible.has('location'),
    materials: visible.has('materials'),
  };
}
