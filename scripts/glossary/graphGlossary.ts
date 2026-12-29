import { readFileSync } from 'node:fs';
import { z } from 'zod';

const text = z.string().min(1);
const endpoints = z.array(text).nonempty();
const rule = z.strictObject({ label: text, from: endpoints });
const schema = z.strictObject({
  kinds: z.record(text, z.strictObject({ label: text, types: z.record(text, text), graphOnly: z.array(text).optional() })),
  facts: z.record(text, rule),
  relations: z.record(text, rule.extend({ to: endpoints, status: z.enum(['derived','deferred']).optional() })),
  source: z.record(text, z.strictObject({ predicate: text, role: text.optional() })),
  relationSources: z.record(text, z.strictObject({ kind: text, reverse: z.boolean().optional() })),
  kindSources: z.record(text, text),
});

export function readGraphGlossary() {
  const data = schema.parse(JSON.parse(readFileSync('data/glossary/graph.json', 'utf8')));
  function requireKind(kind: string) {
    if (!Object.hasOwn(data.kinds, kind)) throw Error('Unknown graph kind ' + kind);
  }
  for (const { from } of Object.values(data.facts)) from.filter(k => k !== 'RELATION').forEach(requireKind);
  for (const { from, to } of Object.values(data.relations)) [...from, ...to].forEach(requireKind);
  for (const [type, kind] of Object.entries(data.kindSources)) {
    requireKind(kind);
    if (!Object.hasOwn(data.kinds[kind].types, type)) throw Error('Unknown graph type ' + type);
  }
  for (const { predicate } of Object.values(data.source)) {
    if (!Object.hasOwn(data.facts, predicate)) throw Error('Unknown graph fact ' + predicate);
  }
  for (const { kind } of Object.values(data.relationSources)) {
    if (!Object.hasOwn(data.relations, kind)) throw Error('Unknown graph relation ' + kind);
  }
  return data;
}

export function generateGraphGlossary() {
  const sections = Object.entries(readGraphGlossary()).map(([name, entries]) => {
    const rows = Object.entries(entries).map(([key, value]) => '    ' + JSON.stringify(key) + ': ' + JSON.stringify(value));
    return '  ' + name + ': {\n' + rows.join(',\n') + '\n  }';
  });
  return [
    'export const graphGlossary = {', sections.join(',\n'), '} as const;', '',
    'export function graphFact(predicate: string): { predicate: string; role?: string } {',
    '  const { source } = graphGlossary;',
    '  if (!Object.hasOwn(source, predicate)) throw Error(\'Unknown source predicate \' + predicate);',
    '  return source[predicate as keyof typeof source];',
    '}', '',
  ].join('\n');
}
