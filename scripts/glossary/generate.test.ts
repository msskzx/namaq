import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { loadGlossary } from '../../src/lib/glossary/registry';
import { predicates } from '../../src/lib/glossary/generated';
import * as model from '../../src/lib/model/types';
import { generate, fingerprints } from './generate';
import { glossaryDocs } from './docs';

it('uses the exact generated vocabulary in the model', () => {
  expect(model.predicates).toBe(predicates);
  expect(model.AssertionSchema.shape.predicate.options).toEqual(predicates);
  expect(generate(loadGlossary())).toBe(readFileSync('src/lib/glossary/generated.ts','utf8'));
  expect(glossaryDocs()).toBe(readFileSync('docs/plans/knowledge-graph/glossary.md','utf8'));
});
it('rejects two IDs that collapse to the same export token', () => {
  const rows = loadGlossary();
  const copy = rows.find(row => row.id === 'name.full')!;
  if (copy.kind !== 'property') throw new Error('expected a property');
  expect(() => generate([...rows,{...copy,id:'name_full', order:99}])).toThrow(/collision/);
});
it('keeps presentation edits separate from extraction and semantics', () => {
  const rows = loadGlossary();
  const before = fingerprints(rows);
  rows[0].label += ' آخر';
  const after = fingerprints(rows);
  expect(after.display).not.toBe(before.display);
  expect(after.meaning).toBe(before.meaning);
  expect(after.extraction).toBe(before.extraction);
});
