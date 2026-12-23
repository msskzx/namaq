import { expect, it } from 'vitest';
import { loadModel } from '../model/load';
import { unitLookup } from '../model/review';
import { resolveEvidence } from './evidence';
import { revision } from './closure';
import { select, type Policy } from './publication';

const lookup = unitLookup(loadModel('.'));
const unit = 'siyar-v6-114-umm-kulthum-bint-ali';
const claim = resolveEvidence({unit, assertion:'a_ku_m_awn', predicate:'MARRIED'},lookup);
const publish = {record:claim.id, revision:revision(claim), id:'fixture-publish'};
const review = {...publish,id:'fixture-review',reviewer:'fixture',qualification:'fixture',date:'2026-12-18'};
const policy:Policy = {target:'prod',publications:[publish],reviews:[review]};

it('never falls back from Prod or publishes on review alone', () => {
  expect(() => select([claim],{...policy,reviews:undefined})).toThrow(/review/);
  expect(select([claim],{...policy,publications:[]}).selected).toEqual([]);
  expect(select([claim],{...policy,reviews:[]}).selected).toEqual([]);
  expect(select([claim],{...policy,target:'preview',reviews:[]}).selected[0].review).toBeUndefined();
  expect(select([claim],{...policy,reviews:[{...review,revision:'old'}]}).excluded[0].reason).toBe('expired');
});
it('retains current evidence only, with no neighboring assertions on a shared page', () => {
  const other = structuredClone(claim);
  other.id = 'other';
  other.assertion.id = 'other';
  const result = select([claim,other],{...policy,publications:[publish,{...publish,record:other.id,revision:revision(other)}]});
  expect(result.selected.map(r => r.evidence.id)).toEqual([claim.id]);
  expect(result.excluded).toEqual([{id:'other',reason:'pending'}]);
  expect(JSON.stringify(result.selected)).not.toContain('"other"');
  expect(revision(result.selected[0].evidence)).toBe(revision(claim));
  expect(select([claim],{...policy, reviews:[{...review,reviewer:'different'}]}).selected[0].hash).toBe(revision(claim));
});

it('classifies an ambiguous endpoint and rejects missing source evidence', async () => {
  const {snapshot} = await import('./snapshot');
  const {folder} = lookup(unit)!;
  const copy = {...folder,units:[structuredClone(lookup(unit)!.file)]};
  const refs = [{unit,assertion:'a_ku_m_awn',predicate:'MARRIED' as const}];
  const original = snapshot([copy],refs,policy);
  expect(original.selected).toHaveLength(1);
  expect(original.selected[0].evidence.citations.map(c => c.page)).toContain('500');
  const ident = copy.units[0].identifications.find(i => i.id === 'i_ku_i')!;
  ident.status = 'REJECTED';
  expect(snapshot([copy],refs,policy).excluded[0].reason).toBe('unresolved');
  ident.status = 'PROPOSED';
  copy.units[0].spans = copy.units[0].spans.filter(s => s.id !== 'sp_ku_heading');
  expect(() => snapshot([copy],refs,policy)).toThrow(/heading/);
});
