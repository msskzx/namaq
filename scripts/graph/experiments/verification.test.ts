import { expect, it } from 'vitest';
import { loadModel } from '../../../src/lib/model/load';
import { unitLookup } from '../../../src/lib/model/review';
import { keyOf } from '../../../src/lib/knowledge/evidence';
import { checkReadings, readingSnapshot } from './verification';

const folders = loadModel('.');
const lookup = unitLookup(folders);
const { file } = lookup('siyar-v4-76-bilal')!;
const fixture = (unit = file) => folders.map(folder => ({
  ...folder,
  units: folder.units.map(row => row.unit.id === unit.unit.id ? unit : { ...row, assertions: [] }),
}));
const snapshot = (unit = file) => readingSnapshot(fixture(unit), '.');
const before = snapshot();
const affected = file.assertions.filter(row => row.rejectedBy?.includes('st_bl_munkar'));
const key = (id: string) => keyOf('assertion', file.unit.id, id);

it('requires a mark even if another unmarked assertion disappears', () => {
  expect(checkReadings(before, snapshot(), new Map()).size).toBe(0);
  const edited = structuredClone(file);
  const row = edited.assertions.find(a => a.id === affected[0].id)!;
  row.id = 'replacement';
  const next = snapshot(edited);
  expect(next.size).toBe(before.size);
  expect(() => checkReadings(before, next, new Map())).toThrow(/Verification required.*replacement/);
  Object.assign(row, { verification: 'AS_PRINTED' });
  const saved = snapshot(edited);
  expect(checkReadings(before, saved, new Map())).toEqual(new Set([key(row.id)]));
  expect(() => checkReadings(saved, next, new Map())).toThrow(/Verification required/);
});

it('binds checks to evidence, including the shared judgment, independently of disagreement', () => {
  const edited = structuredClone(file);
  const checks = new Map<string, string>();
  for (const claim of affected) {
    expect(claim.status).toBe('DISPUTED');
    const id = key(claim.id);
    checks.set(id, before.get(id)!.revision);
    Object.assign(edited.assertions.find(row => row.id === claim.id)!, { verification: 'CHECKED' });
  }
  expect(checks.size).toBeGreaterThan(0);
  const marked = snapshot(edited);
  expect(checkReadings(before, marked, checks).size).toBe(0);
  expect(() => checkReadings(before, marked, new Map())).toThrow(/expired check/);
  const judgment = edited.statements.find(s => s.id === 'st_bl_munkar')!;
  judgment.spans = [edited.statements.find(s => s.id === 'st_bl_darda_dar')!.spans[0]];
  const changed = snapshot(edited);
  for (const id of checks.keys()) expect(changed.get(id)!.revision).not.toEqual(checks.get(id));
  expect(() => checkReadings(marked, changed, checks)).toThrow(/expired check/);
});

it('requires verification when an unchanged ID acquires a different value or status', () => {
  const edited = structuredClone(file);
  const claim = edited.assertions.find(row => row.id === affected[0].id)!;
  claim.value = structuredClone(affected[1].value);
  expect(() => checkReadings(before, snapshot(edited), new Map())).toThrow(/Verification required/);
  claim.value = affected[0].value;
  claim.status = 'PROPOSED';
  delete claim.rejectedBy;
  expect(() => checkReadings(before, snapshot(edited), new Map())).toThrow(/Verification required/);
});

it('requires foreign evidence and expires a check if its printing changes', () => {
  const sample = fixture(lookup('tirmidhi-3747')!.file);
  const id = keyOf('assertion', 'tirmidhi-3747', 'a_tr_ab');
  const prior = readingSnapshot(sample, '.');
  expect(prior.has(id)).toBe(true);
  const source = unitLookup(sample)('siyar-v3-abu-bakr')!;
  const edition = source.file.spans.find(row => row.id === 'sp_ab_heading')!.edition;
  source.folder.editions = source.folder.editions.map(row =>
    row.slug === edition ? { ...row, printing: 'different printing' } : row);
  expect(readingSnapshot(sample, '.').get(id)!.revision).not.toBe(prior.get(id)!.revision);
  expect(() => readingSnapshot(sample.filter(row => row !== source.folder), '.')).toThrow(/unknown unit/);
});

it('tracks a decade supplied by a separate passage outside the claim statement', () => {
  const sample = structuredClone(lookup('siyar-v6-15-amr-ibn-al-as')!.file);
  const id = keyOf('assertion', sample.unit.id, 'a_am_d42');
  const prior = snapshot(sample).get(id)!.revision;
  const context = sample.spans.find(row => row.id === 'sp_am_d43')!;
  context.prefix = context.prefix!.slice(1);
  expect(snapshot(sample).get(id)!.revision).not.toBe(prior);
});
