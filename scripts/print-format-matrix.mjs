import { readFileSync, writeFileSync } from 'node:fs';
import ts from 'typescript';

const source = readFileSync(new URL('../src/domain/formatConfig.ts', import.meta.url), 'utf8');
const compiled = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
}).outputText;
const { FORMAT_SPECS, CUSTOM_MEDIA, resolveFormatSpec } = await import(
  `data:text/javascript;base64,${Buffer.from(compiled).toString('base64')}`
);
const rank = { simple: 0, standard: 1, advanced: 2 };

function fields(spec, level) {
  const details = Object.entries(spec.detailFields)
    .filter(([, minimum]) => rank[minimum] <= rank[level])
    .map(([name]) => name);
  const presets = spec.presets
    .filter((preset) => !preset.retired && rank[preset.minComplexity ?? 'simple'] <= rank[level])
    .map((preset) => preset.key);
  return [...details, ...presets].join(', ') || '—';
}

const lines = [
  '# Formatmatrix',
  '',
  'Generiert aus `src/domain/formatConfig.ts`. Kernfelder `action` und `text` sind in jeder Stufe sichtbar. Die Pflichtangaben gelten für den Status „vollständig“.',
  '',
  '| Format | Bildfeld | Pflichtangaben | Einfach | Standard | Profi |',
  '| --- | --- | --- | --- | --- | --- |',
  ...[...Object.entries(FORMAT_SPECS), ...CUSTOM_MEDIA.map(medium => [`custom:${medium}`, resolveFormatSpec('custom', medium)])].map(
    ([name, spec]) =>
      `| ${name} | ${spec.hasImage ? 'ja' : 'nein'} | ${[(spec.requiresImage ?? spec.hasImage) && 'Bild', 'Handlung', spec.requiresText !== false && 'Text'].filter(Boolean).join(', ')} | ${fields(spec, 'simple')} | ${fields(spec, 'standard')} | ${fields(spec, 'advanced')} |`,
  ),
  '',
];
const output = `${lines.join('\n')}`;
const path = new URL('../docs/format-matrix.md', import.meta.url);
if (process.argv.includes('--write')) writeFileSync(path, output);
else if (process.argv.includes('--check')) {
  if (readFileSync(path, 'utf8') !== output) {
    process.stderr.write('Formatmatrix ist nicht aktuell. Mit --write neu erzeugen.\n');
    process.exitCode = 1;
  }
} else process.stdout.write(output);
