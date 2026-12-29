import { registryValues } from './values';
import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { loadRegistry, loadGlossary, registry, readingChecklist } from '../../src/lib/glossary/registry';
import { predicates } from '../../src/lib/glossary/generated';
import * as model from '../../src/lib/model/types';
import { generate, fingerprints, checkGenerated } from './generate';

it('uses the exact generated vocabulary in the model', () => {
  expect(model.predicates).toBe(predicates);
  expect(model.AssertionSchema.shape.predicate.options).toEqual(predicates);
  const {entries,values} = loadRegistry();
  expect(generate(entries,values)).toBe(readFileSync('src/lib/glossary/generated.ts','utf8'));
});
it('rejects two IDs that collapse to the same export token', () => {
  const rows = loadGlossary();
  const copy = rows.find(row => row.id === 'name.full')!;
  if (copy.kind !== 'property') throw new Error('expected a property');
  expect(() => generate([...rows,{...copy,id:'name_full', order:99}],{})).toThrow(/collision/);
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

it('validates reading-only relations without admitting them into the assertion model', () => {
  const entries = loadGlossary();
  const child = entries.find(d => d.id === 'CHILD_OF')!;
  const probe = { ...child, id:'READ_TEST', order:999, shape:'reading' };
  const rows = registry([...entries,probe]);
  expect(readingChecklist(rows,probe.id).target).toMatchObject(probe);
  expect(generate(rows,{})).not.toContain(probe.id);
  expect(model.AssertionSchema.shape.predicate.safeParse(probe.id).success).toBe(false);
  expect(() => registry([...entries,{...probe,to:['MISSING']}])).toThrow(/unknown entity/);
});

it('stops a build when approved values change without regenerating the model',()=>{
  const current = loadRegistry();
  current.values['event.type'].push('FIXTURE');
  expect(()=>checkGenerated(current)).toThrow(/stale predicates/);
});

it('keeps combined reading cues stable when definition files change order',()=>{
  const rows = loadGlossary();
  const reversed = rows.toReversed();
  expect(fingerprints(reversed)).toEqual(fingerprints(rows));
  for (const predicate of new Set(rows.filter(d=>d.kind==='vocabulary').map(d=>d.predicate))) {
    expect(readingChecklist(reversed,predicate)).toEqual(readingChecklist(rows,predicate));
  }
});

it('distinguishes an empty classification dictionary from a missing one',()=>{
  const {entries,values} = loadRegistry();
  const empty = {...values,'event.type':[]};
  expect(registryValues(entries,empty)).toEqual(empty);
  delete values['event.type'];
  expect(()=>registryValues(entries,values)).toThrow(/event.type/);
});

it('rejects the retired place identity relation in authored units',()=>{
  expect(model.AssertionSchema.shape.predicate.safeParse('SAME_PLACE_AS').success).toBe(false);
});
