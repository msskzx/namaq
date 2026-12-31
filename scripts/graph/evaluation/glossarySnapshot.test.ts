import { expect, it } from 'vitest';
import type { Entity, Relation } from '../../../src/lib/knowledge/types';
import { loadModel } from '../../../src/lib/model/load';
import { unitLookup } from '../../../src/lib/model/review';
import { keyOf } from '../../../src/lib/knowledge/evidence';
import { corpus } from '../assembly/corpus';
import { ordered } from '../assembly/records';
import { roundTrip } from '../writers/roundTrip';
import { glossarySnapshot, verifySources } from './glossarySnapshot';

it('detects changed evidence, order and side even when every count stays the same', () => {
  const witnesses = [{ id: 'a', hash: 'first' }, { id: 'b', hash: 'second' }];
  const event: Entity = { id: 'e', kind: 'EVENT', attestations: ['a'], facts: [
    { id: 'force', predicate: 'COUNT', role: 'others', value: 5, evidence: ['a', 'b'] },
    { id: 'date', predicate: 'EVENT_DATE', role: 'year', value: 5, evidence: ['b'] },
  ] };
  const link: Relation = { id: 'r', kind: 'REVEALED_ABOUT', source: 'v', target: 'e',
    evidence: ['a'], qualifiers: [{ id: 'q', predicate: 'said', value: 'فيّ نزلت', evidence: ['b'] }] };
  const verse: Entity = { id: 'v', kind: 'AYAH', attestations: ['a'], facts: [] };
  const graph = { witnesses, evidence: [], entities: [event, verse], relations: [link] };
  expect(glossarySnapshot(graph).links).toBe(graph.relations.length);
  const [force, date] = event.facts;
  for (const change of [
    () => { force.role = 'muslims'; },
    () => { date.role = 'month'; },
    () => { event.facts.reverse(); },
    () => { force.evidence = ['b', 'a']; },
    () => { link.qualifiers[0].value = 'غيره'; },
    () => { witnesses[0].hash = 'changed'; },
  ]) {
    const previous = glossarySnapshot(graph);
    change();
    expect(glossarySnapshot(graph).digest).not.toBe(previous.digest);
  }
});

it('preserves competing death dates and keeps unlinked place wording separate from sourced death links', async () => {
  const model = loadModel('.');
  const lookup = unitLookup(model);
  const units = ['siyar-v4-76-bilal', 'siyar-v6-82-qutham-ibn-al-abbas', 'siyar-v6-47-hasan'];
  const original = ordered(corpus(model, units.map(id => lookup(id)!.file)).graph);
  const saved = await roundTrip(original);
  expect(glossarySnapshot(saved)).toEqual(glossarySnapshot(original));
  const person = (slug: string) => saved.entities.find(e => e.id === keyOf('PERSON', slug))!;
  const qutham = person('qutham-ibn-al-abbas');
  expect(qutham.facts.filter(f => f.predicate === 'DEATH_PLACE_WORDING').map(f => f.value).sort())
    .toEqual(['سَمَرْقَنْدَ', 'مَرْوَ'].sort());
  expect(saved.relations.some(r => r.source === qutham.id && r.kind === 'DIED_AT')).toBe(false);
  const claims = new Map(saved.evidence.map(r => [r.evidence.id, r.evidence.assertion]));
  const links = saved.relations.filter(r => r.kind === 'DIED_AT' && r.target === keyOf('PLACE', 'darayya'));
  expect(links).toHaveLength(1);
  expect(links[0].evidence.map(ref => claims.get(ref)!.restsOn).sort()).toEqual([['st_bl_auth_d'], ['st_bl_tat']]);
  const year = person('al-hasan-ibn-ali').facts.find(f => f.predicate === 'DEATH_DATE' && f.value === 58)!;
  expect(claims.get(year.evidence[0])!.status).toBe('DISPUTED');
  verifySources(saved);
  claims.get(year.evidence[0])!.status = 'PROPOSED';
  expect(() => verifySources(saved)).toThrow();
}, 30000);
