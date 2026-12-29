import { expect, it } from 'vitest';
import type { Entity, Relation } from '../../../src/lib/knowledge/types';
import { glossarySnapshot } from './glossarySnapshot';

it('detects changed evidence, order and side even when every count stays the same', () => {
  const witnesses = [{ id: 'a', hash: 'first' }, { id: 'b', hash: 'second' }];
  const event: Entity = { id: 'e', kind: 'EVENT', attestations: ['a'], facts: [
    { id: 'force', predicate: 'event.force.others', value: 5, evidence: ['a', 'b'] },
    { id: 'date', predicate: 'event.year', value: 5, evidence: ['b'] },
  ] };
  const link: Relation = { id: 'r', kind: 'REVEALED_ABOUT_EVENT', from: 'v', to: 'e',
    evidence: ['a'], qualifiers: [{ id: 'q', predicate: 'said', value: 'فيّ نزلت', evidence: ['b'] }] };
  const verse: Entity = { id: 'v', kind: 'AYAH', attestations: ['a'], facts: [] };
  const graph = { witnesses, evidence: [], entities: [event, verse], relations: [link] };
  const before = glossarySnapshot(graph, false);
  link.kind = 'REVEALED_ABOUT';
  const [force, date] = event.facts;
  Object.assign(force, { predicate: 'COUNT', role: 'others' });
  Object.assign(date, { predicate: 'EVENT_DATE', role: 'year' });
  expect(glossarySnapshot(graph, true)).toEqual(before);
  for (const change of [
    () => { force.role = 'muslims'; },
    () => { date.role = 'month'; },
    () => { event.facts.reverse(); },
    () => { force.evidence = ['b', 'a']; },
    () => { link.qualifiers[0].value = 'غيره'; },
    () => { witnesses[0].hash = 'changed'; },
  ]) {
    const previous = glossarySnapshot(graph, true);
    change();
    expect(glossarySnapshot(graph, true).digest).not.toBe(previous.digest);
  }
});
