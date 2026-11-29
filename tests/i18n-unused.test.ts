import { readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import ts from 'typescript';
import { expect, it } from 'vitest';
import de from '../src/shared/i18n/de';
import {
  CUSTOM_MEDIA,
  FORMAT_SPECS,
  PRODUCT_TYPES,
  resolveFormatSpec,
} from '../src/domain/formatConfig';
import { PROJECT_VALIDATION_CODES } from '../src/domain/projectCodec';

function leaves(value: Record<string, unknown>, prefix = ''): string[] {
  return Object.entries(value).flatMap(([name, child]) => {
    const key = prefix ? `${prefix}.${name}` : name;
    return child && typeof child === 'object'
      ? leaves(child as Record<string, unknown>, key)
      : [key];
  });
}

function sourceFiles(directory: string): string[] {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = resolve(directory, entry.name);
    if (entry.isDirectory()) return sourceFiles(path);
    return /\.tsx?$/.test(path) &&
      !/\.(test|spec)\./.test(path) &&
      !/\/i18n\/(de|en|es|fr|nl)\.ts$/.test(path)
      ? [path]
      : [];
  });
}

// Literal keys also occur in data/configuration passed to an injected translator.
// AST traversal excludes comments and type-only literals, unlike text searching.
function literalReferences(source: string): Set<string> {
  const references = new Set<string>();
  const file = ts.createSourceFile(
    'source.tsx',
    source,
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.TSX,
  );
  function visit(node: ts.Node) {
    if (ts.isTypeNode(node) || ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) return;
    if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node))
      references.add(node.text);
    ts.forEachChild(node, visit);
  }
  visit(file);
  return references;
}

function dynamicReferences(): Set<string> {
  const keys = new Set<string>();
  // domain/templates.ts: finite format × scene × suffix combinations, no prefix wildcard.
  for (const format of PRODUCT_TYPES) {
    keys.add(`format.${format}`);
    keys.add(`formatDesc.${format}`);
    const source = format === 'custom' ? 'shortFilm' : format;
    for (const suffix of ['Name', 'Subject', 'Logline', 'Objective', 'Roles', 'Resources'])
      keys.add(`templates.${source}${suffix}`);
    for (const scene of [1, 2, 3]) {
      keys.add(`templates.image${scene}Alt`);
      for (const suffix of ['Notes', 'Audio']) keys.add(`templates.${source}S${scene}${suffix}`);
    }
  }
  // formatConfig values are the shared renderer/editor/presentation label contract.
  for (const spec of [
    ...Object.values(FORMAT_SPECS),
    ...CUSTOM_MEDIA.map((medium) => resolveFormatSpec('custom', medium)),
  ]) {
    for (const key of [
      spec.actionLabel,
      spec.actionPlaceholder,
      spec.textLabel,
      spec.textPlaceholder,
      spec.materialsLabel ?? 'materialsLabel',
    ])
      keys.add(`scene.${key}`);
  }
  // WizardSteps constructs these keys; validator codes are translated at UI boundaries.
  for (const step of ['Format', 'Setup', 'Editor', 'Review', 'Export'])
    keys.add(`wizard.step${step}`);
  for (const code of PROJECT_VALIDATION_CODES) keys.add(`errors.${code}`);
  for (const code of ['labelEmpty', 'labelTooLong', 'labelDuplicate', 'optionsEmpty'])
    keys.add(`fields.${code}`);
  return keys;
}

function unusedKeys(keys: string[], references: Set<string>): string[] {
  return keys.filter(
    (key) =>
      !references.has(key) &&
      !(/_(one|other)$/.test(key) && references.has(key.replace(/_(one|other)$/, ''))),
  );
}

it('has no unreferenced translation keys (finite dynamic exceptions included)', () => {
  const references = dynamicReferences();
  for (const file of sourceFiles(resolve('src'))) {
    for (const key of literalReferences(readFileSync(file, 'utf8'))) references.add(key);
  }
  expect(unusedKeys(leaves(de), references)).toEqual([]);
});

it('detects new orphan keys, ignores comments/types, and resolves i18next plural forms', () => {
  const references = literalReferences(
    "t('feedback.openCount', { count: 2 }); // t('orphan.comment')\ntype X = 'orphan.type';",
  );
  expect(
    unusedKeys(
      [
        'feedback.openCount_one',
        'feedback.openCount_other',
        'orphan.comment',
        'orphan.type',
        'orphan.new',
      ],
      references,
    ),
  ).toEqual(['orphan.comment', 'orphan.type', 'orphan.new']);
});
