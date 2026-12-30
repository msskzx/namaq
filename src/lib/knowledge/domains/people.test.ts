import { expect, it } from 'vitest';
import { loadModel } from '../../model/load';
import { unitLookup } from '../../model/review';
import { resolveEvidence, keyOf } from '../evidence';
import { revision } from '../closure';
import { projectPeople } from './people';

const folders = loadModel('.');
const lookup = unitLookup(folders);
const unit = 'siyar-v6-114-umm-kulthum-bint-ali';
const ref = {unit, assertion:'a_ku_m_awn', predicate:'MARRIED' as const};
const marriage = resolveEvidence(ref,lookup);
const policy = {target:'preview' as const,publications:[{id:'test',record:marriage.id,revision:revision(marriage)}]};

it('uses the pronoun’s antecedent and retains the original transmission', () => {
  const graph = projectPeople(folders,policy,[ref]);
  expect(graph.entities).toHaveLength(2);
  expect(graph.relations).toEqual([expect.objectContaining({kind:'MARRIED',
    source:keyOf('PERSON','awn-ibn-jaafar'),target:keyOf('PERSON','umm-kulthum-bint-ali'),evidence:[marriage.id]})]);
  expect(graph.evidence[0].evidence.assertion.status).toBe('PROPOSED');
  expect(graph.evidence[0].evidence.statements[0].report).toMatchObject({chainState:'DEFERRED',origin:{mention:'m_ku_ishaq_by'}});
  expect(graph.entities.every(e => e.attestations.length && !e.facts.length)).toBe(true);
});
it('detects a valid-looking swap and excludes evidence edited since publication', () => {
  const {folder,file} = lookup(unit)!;
  const edited = structuredClone(file);
  edited.identifications.find(i=>i.id==='i_ku_i')!.agent='ali-ibn-abi-talib';
  const changed = [{...folder,units:[edited]}];
  expect(() => projectPeople(changed,policy,[{...ref,target:marriage.object!.key}])).toThrow(/endpoint/);
  expect(projectPeople(changed,policy,[ref]).relations).toHaveLength(0);
});

it('keeps disputed parallel sources and ignores incidental names without assertions', () => {
  const copy = structuredClone(lookup(unit)!.file);
  const second = {...structuredClone(copy), unit:{...copy.unit,id:'another'},reports:copy.reports.map(r=>({...r,unit:'another'}))};
  second.assertions.find(a=>a.id === ref.assertion)!.status = 'DISPUTED';
  const fixture = [{...lookup(unit)!.folder,units:[copy,second]}];
  const refs = [ref,{...ref,unit:'another'}];
  const publications = refs.map(r => {
    const claim = resolveEvidence(r,unitLookup(fixture));
    return {id:r.unit,record:claim.id,revision:revision(claim)};
  });
  const graph = projectPeople(fixture,{...policy,publications},refs);
  expect(graph.relations).toHaveLength(2);
  expect(graph.evidence.map(e=>e.evidence.assertion.status)).toEqual(['PROPOSED','DISPUTED']);
  expect(graph.entities.map(e=>e.attestations.length)).toEqual([2,2]);
  expect(graph.entities.some(e=>e.id.includes('umar-ibn'))).toBe(false);
  expect(graph.relations.some(r=>r.kind==='CHILD_OF')).toBe(false);
  expect(projectPeople(fixture,{...policy,publications:[]},refs).entities).toEqual([]);
});

it('does not derive a father from a nisba or a tie from a narrator', () => {
  const {folder,file} = lookup(unit)!;
  const data = structuredClone(file);
  data.assertions = data.assertions.filter(a=>a.predicate==='NAME');
  const fixture = [{...folder,units:[data]}];
  const claim = resolveEvidence({unit,assertion:'a_ku_name',predicate: 'NAME'},unitLookup(fixture));
  const graph = projectPeople(fixture,{...policy,publications:[{...policy.publications[0],record:claim.id,revision:revision(claim)}]});
  expect(graph.entities).toHaveLength(1);
  expect(graph.entities[0].facts[0].value).toContain('الهَاشِمِيَّة');
  expect(graph.relations).toEqual([]);
});
