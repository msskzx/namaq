import { plan } from '../graph/discovery/plan';
import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { loadGlossary, registry, readingChecklist } from '../../src/lib/glossary/registry';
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

it('plans reading-only relations without admitting them into the assertion model', () => {
  const entries = loadGlossary();
  const child = entries.find(d => d.id === 'CHILD_OF')!;
  const probe = { ...child, id:'READ_TEST', order:999, shape:'reading' };
  const rows = registry([...entries,probe]);
  expect(readingChecklist(rows,probe.id).target).toMatchObject(probe);
  const scope = [{unit:'u',source:'s',witness:'w',dependencies:[]}];
  const job = plan(rows,scope,probe.id,'v1')[0];
  const changed = registry([...entries,{...probe,definition:'Changed meaning'}]);
  expect(plan(changed,scope,probe.id,'v1')[0].id).not.toBe(job.id);
  expect(generate(rows)).not.toContain(probe.id);
  expect(model.AssertionSchema.shape.predicate.safeParse(probe.id).success).toBe(false);
  expect(() => registry([...entries,{...probe,to:['MISSING']}])).toThrow(/unknown entity/);
});
