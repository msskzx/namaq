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
    from:keyOf('PERSON','awn-ibn-jaafar'),to:keyOf('PERSON','umm-kulthum-bint-ali'),evidence:[marriage.id]})]);
  expect(graph.evidence[0].evidence.assertion.status).toBe('PROPOSED');
  expect(graph.evidence[0].evidence.statements[0].report).toMatchObject({chainState:'DEFERRED',origin:{mention:'m_ku_ishaq_by'}});
  expect(graph.entities.every(e => e.attestations.length && !e.facts.length)).toBe(true);
});
it('detects a valid-looking swap and excludes evidence edited since publication', () => {
  const {folder,file} = lookup(unit)!;
  const edited = structuredClone(file);
  edited.identifications.find(i=>i.id==='i_ku_i')!.agent='ali-ibn-abi-talib';
  const changed = [{...folder,units:[edited]}];
  expect(() => projectPeople(changed,policy,[{...ref,to:marriage.object!.key}])).toThrow(/endpoint/);
  expect(projectPeople(changed,policy,[ref]).relations).toHaveLength(0);
});
