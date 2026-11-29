import type { MetaData, Scene, StoryboardProject } from './types';
import { generateId } from './idGenerator';
import { getFormatPreset } from './customFields';
import { PRODUCT_TYPES } from './formatConfig';
import { PROJECT_VERSION } from './projectCodec';
import type { Translate } from './translation';

// Beispielvorlagen (#10): pro Format ein Starter-Projekt mit vorkonfigurierten
// Feldern (Format-Preset) und lokalisierten Beispielinhalten. Texte kommen aus
// i18n, damit die Vorlage in der aktiven Sprache erscheint.

export type StarterFormat = MetaData['productType'];
export const STARTER_FORMATS: StarterFormat[] = PRODUCT_TYPES;

function makeScene(format: StarterFormat, index: number, t: Translate): Scene {
  const n = index + 1;
  const prefix = `templates.${format === 'custom' ? 'shortFilm' : format}S${n}`;
  return {
    id: generateId(),
    orderIndex: index,
    imageFileName: null,
    title: '',
    altText: t(`templates.image${n}Alt`),
    action: t(`${prefix}Notes`, { defaultValue: '' }),
    text: t(`${prefix}Audio`, { defaultValue: '' }),
    audio: { soundEffects: '' },
    location: '',
    materials: [],
    imageFit: 'cover',
  };
}

export function buildStarterProject(format: StarterFormat, t: Translate): StoryboardProject {
  const sourceFormat = format === 'custom' ? 'shortFilm' : format;
  const metaData: MetaData = {
    id: generateId(),
    projectName: t(`templates.${sourceFormat}Name`),
    groupMembers: [],
    topic: '',
    complexity: 'simple',
    subject: t(`templates.${sourceFormat}Subject`, { defaultValue: '' }),
    productType: format,
    ...(format === 'custom' ? { customMedium: 'video' as const } : {}),
    date: '',
  };
  return {
    version: PROJECT_VERSION,
    metaData,
    prePlanning: {
      logline: t(`templates.${sourceFormat}Logline`, { defaultValue: '' }),
      objective: t(`templates.${sourceFormat}Objective`, { defaultValue: '' }),
      roles: t(`templates.${sourceFormat}Roles`, { defaultValue: '' }),
      resources: t(`templates.${sourceFormat}Resources`, { defaultValue: '' }),
    },
    fieldDefinitions: getFormatPreset(format, t),
    scenes: [makeScene(format, 0, t), makeScene(format, 1, t), makeScene(format, 2, t)],
  };
}
