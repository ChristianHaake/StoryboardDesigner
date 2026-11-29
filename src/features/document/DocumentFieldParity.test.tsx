// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { FORMAT_SPECS, resolveFormatSpec } from '../../domain/formatConfig';
import type { Complexity, CustomMedium, ProductType, StoryboardProject } from '../../domain/types';
import { createEmptyScene } from '../../shared/store/slices/sceneSlice';
import { useStoryboardStore, selectProject } from '../../shared/store/useStoryboardStore';
import StoryboardDocument from './StoryboardDocument';

const levels: Complexity[] = ['simple', 'standard', 'advanced'];
const formats = (Object.keys(FORMAT_SPECS) as ProductType[]).flatMap<{
  productType: ProductType;
  customMedium?: CustomMedium;
}>((productType) =>
  productType === 'custom'
    ? (['video', 'image', 'audio', 'stage'] as CustomMedium[]).map((customMedium) => ({
        productType,
        customMedium,
      }))
    : [{ productType, customMedium: undefined }],
);

describe('rendered document fields for every format and detail level', () => {
  for (const { productType, customMedium } of formats) {
    for (const complexity of levels) {
      it(`${productType}/${customMedium ?? 'default'}/${complexity}`, () => {
        const spec = resolveFormatSpec(productType, customMedium);
        const definitions = Object.values(FORMAT_SPECS)
          .flatMap((format) => format.presets)
          .filter(
            (field, index, all) => all.findIndex((other) => other.key === field.key) === index,
          )
          .map((field) => ({ key: field.key, label: field.key }));
        const scene = {
          ...createEmptyScene(0),
          id: 'parity',
          title: 'Scene title',
          action: 'ACTION_VALUE',
          text: 'TEXT_VALUE',
          audio: { soundEffects: 'SOUND_VALUE' },
          location: 'LOCATION_VALUE',
          materials: ['MATERIAL_VALUE'],
          customFields: Object.fromEntries([
            ...definitions.map((field) => [field.key, field.key]),
            ['own', 'OWN_VALUE'],
          ]),
          comments: [{ id: 'comment', text: 'PRIVATE_COMMENT', done: false, createdAt: '' }],
        };
        const project: StoryboardProject = {
          ...selectProject(useStoryboardStore.getState()),
          metaData: {
            ...useStoryboardStore.getState().metaData,
            productType,
            customMedium,
            complexity,
          },
          scenes: [scene],
          fieldDefinitions: [...definitions, { key: 'own', label: 'Own field' }],
        };
        const host = document.createElement('div');
        host.innerHTML = renderToStaticMarkup(
          <StoryboardDocument project={project} imageUrls={{ parity: 'blob:parity' }} />,
        );
        const article = host.querySelector('article')!;
        const values = Array.from(article.querySelectorAll('dd')).map((node) => node.textContent);
        const expected = ['ACTION_VALUE', 'TEXT_VALUE'];
        const detailValues = {
          soundEffects: 'SOUND_VALUE',
          location: 'LOCATION_VALUE',
          materials: 'MATERIAL_VALUE',
        };
        for (const [key, minimum] of Object.entries(spec.detailFields)) {
          if (levels.indexOf(complexity) >= levels.indexOf(minimum))
            expected.push(detailValues[key as keyof typeof detailValues]);
        }
        for (const preset of spec.presets) {
          if (
            !preset.retired &&
            (!preset.minComplexity ||
              levels.indexOf(complexity) >= levels.indexOf(preset.minComplexity))
          )
            expected.push(preset.key);
        }
        expected.push('OWN_VALUE');
        expect(values.sort()).toEqual(expected.sort());
        expect(article.querySelectorAll('img')).toHaveLength(spec.hasImage ? 1 : 0);
        expect(article.textContent).not.toContain('PRIVATE_COMMENT');
        expect(article.querySelectorAll('input, textarea, button, select')).toHaveLength(0);
      });
    }
  }
});
