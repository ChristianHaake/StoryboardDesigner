import { describe, it, expect } from 'vitest';
import { createInstance } from 'i18next';
import de from './de';
import en from './en';
import es from './es';
import fr from './fr';
import nl from './nl';
import { PROJECT_VALIDATION_CODES } from '../../domain/projectCodec';

const TRANSLATIONS = { en, es, fr, nl } as const;

// Rekursiv alle Keys als Pfade sammeln (a.b.c) — fängt fehlende Übersetzungen.
function collectKeys(obj: Record<string, unknown>, prefix = ''): string[] {
  return Object.entries(obj).flatMap(([key, value]) => {
    const path = prefix ? `${prefix}.${key}` : key;
    return typeof value === 'object' && value !== null
      ? collectKeys(value as Record<string, unknown>, path)
      : [path];
  });
}

function collectValues(obj: Record<string, unknown>): string[] {
  return Object.values(obj).flatMap((value) =>
    typeof value === 'object' && value !== null
      ? collectValues(value as Record<string, unknown>)
      : [String(value)],
  );
}

describe('i18n resources', () => {
  const deKeys = collectKeys(de).sort();

  it.each(Object.keys(TRANSLATIONS))('has identical key set in de and %s', (lang) => {
    expect(collectKeys(TRANSLATIONS[lang as keyof typeof TRANSLATIONS]).sort()).toEqual(deKeys);
  });

  it('translates every project validation code in all five languages', () => {
    for (const resource of [de, ...Object.values(TRANSLATIONS)]) {
      for (const code of PROJECT_VALIDATION_CODES) {
        expect(resource.errors[code]).toBeTruthy();
      }
    }
  });

  it('have no empty strings', () => {
    for (const resource of [de, ...Object.values(TRANSLATIONS)]) {
      expect(collectValues(resource).filter((v) => v.trim() === '')).toEqual([]);
    }
  });

  it.each(Object.keys(TRANSLATIONS))(
    'keeps interpolation placeholders consistent in %s',
    (lang) => {
      const placeholders = (value: string) => (value.match(/{{\s*\w+\s*}}/g) ?? []).sort();
      function walk(d: Record<string, unknown>, e: Record<string, unknown>) {
        for (const [key, dv] of Object.entries(d)) {
          const ev = e[key];
          if (typeof dv === 'object' && dv !== null) {
            walk(dv as Record<string, unknown>, ev as Record<string, unknown>);
          } else if (typeof dv === 'string' && typeof ev === 'string') {
            expect(placeholders(ev), `placeholders for "${key}" in ${lang}`).toEqual(
              placeholders(dv),
            );
          }
        }
      }
      walk(de, TRANSLATIONS[lang as keyof typeof TRANSLATIONS]);
    },
  );
});

it.each(Object.entries({ de, ...TRANSLATIONS }))(
  'resolves the appearance namespace in %s',
  async (language, resource) => {
    const instance = createInstance();
    await instance.init({
      lng: language,
      fallbackLng: false,
      resources: { [language]: { translation: resource } },
    });
    for (const key of [
      'themeLabel',
      'themeLight',
      'themeDark',
      'themeContrast',
      'fontLabel',
      'fontNormal',
      'fontLarge',
      'fontXlarge',
    ] as const) {
      const path = `display.${key}`;
      expect(instance.exists(path)).toBe(true);
      expect(instance.t(path, { mode: 'TEST_MODE', size: 'TEST_SIZE' })).not.toBe(path);
      expect(instance.exists(`templates.${key}`)).toBe(false);
    }
  },
);
