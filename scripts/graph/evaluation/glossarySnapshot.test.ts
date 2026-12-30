import { expect, it } from 'vitest';
import type { Entity, Relation } from '../../../src/lib/knowledge/types';
import { loadModel } from '../../../src/lib/model/load';
import { unitLookup } from '../../../src/lib/model/review';
import { keyOf } from '../../../src/lib/knowledge/evidence';
import { corpus } from '../assembly/corpus';
import { ordered } from '../assembly/records';
import { roundTrip } from '../writers/roundTrip';
import { graphFact } from '../../../shared/graphGlossary';
import { glossarySnapshot, verifySources } from './glossarySnapshot';

it('distinguishes age at death from age at conversion', () => {
  expect(graphFact('died.age').predicate).toBe('DEATH_AGE');
  expect(graphFact('islam.age').predicate).toBe('ISLAM_AGE');
});

it('counts a surah revealed about a group using the glossary endpoint rules', () => {
  const entities: Entity[] = [
    { id: 's', kind: 'SURAH', attestations: ['a'], facts: [] },
    { id: 'g', kind: 'GROUP', attestations: ['a'], facts: [] },
  ];
  const link: Relation = { id: 'r', kind: 'REVEALED_ABOUT', from: 's', to: 'g', evidence: ['a'], qualifiers: [] };
  const graph = { entities, relations: [link], evidence: [], witnesses: [{ id: 'a', hash: 'source' }] };
  expect(glossarySnapshot(graph).links).toBe(1);
});

it('detects changed evidence, order and side even when every count stays the same', () => {
  const witnesses = [{ id: 'a', hash: 'first' }, { id: 'b', hash: 'second' }];
  const event: Entity = { id: 'e', kind: 'EVENT', attestations: ['a'], facts: [
    { id: 'force', predicate: 'COUNT', role: 'others', value: 5, evidence: ['a', 'b'] },
    { id: 'date', predicate: 'EVENT_DATE', role: 'year', value: 5, evidence: ['b'] },
  ] };
  const link: Relation = { id: 'r', kind: 'REVEALED_ABOUT', from: 'v', to: 'e',
    evidence: ['a'], qualifiers: [{ id: 'q', predicate: 'said', value: 'فيّ نزلت', evidence: ['b'] }] };
  const verse: Entity = { id: 'v', kind: 'AYAH', attestations: ['a'], facts: [] };
  const graph = { witnesses, evidence: [], entities: [event, verse], relations: [link] };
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

it('preserves the expedition label and action, parallel accounts and different measures of the same count', () => {
  const facts = [
    ['event.kind', 'SARIYYAH'], ['event.type', 'SARIYYAH'],
    ['event.force.muslims', 313], ['event.force.muslims', 313], ['event.force.muslims', 'ثلاثمائة وبضعة عشر'],
    ['event.killed.others', 70], ['event.captives.others', 70],
  ] as const;
  const event: Entity = { id: 'e', kind: 'EVENT', attestations: ['0'],
    facts: facts.map(([predicate, value], n) => ({ id: 'f' + n, predicate, value, evidence: [String(n)] })) };
  const graph = { schema: 1 as const, projection: 'integrated', target: 'research' as const,
    entities: [event], relations: [], evidence: [] };
  const witnesses = facts.map((_, n) => ({ id: String(n), hash: 'hash' + n }));
  const projected = { ...graph, entities: [{ ...event, facts: event.facts.map(f => ({ ...f, ...graphFact(f.predicate) })) }] };
  expect(projected.entities[0].facts.map(f => [f.predicate, f.role])).toEqual([
    ['TYPE', 'expedition'], ['TYPE', 'action'], ['COUNT', 'muslims'], ['COUNT', 'muslims'],
    ['COUNT', 'muslims'], ['KILLED_COUNT', 'others'], ['CAPTURED_COUNT', 'others'],
  ]);
  expect(glossarySnapshot({ ...projected, witnesses }).citations).toBe(facts.length + event.attestations.length);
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
  expect(saved.relations.some(r => r.from === qutham.id && r.kind === 'DIED_AT')).toBe(false);
  const claims = new Map(saved.evidence.map(r => [r.evidence.id, r.evidence.assertion]));
  const links = saved.relations.filter(r => r.kind === 'DIED_AT' && r.to === keyOf('PLACE', 'darayya'));
  expect(links.map(r => claims.get(r.evidence[0])!.restsOn).sort()).toEqual([['st_bl_auth_d'], ['st_bl_tat']]);
  const year = person('al-hasan-ibn-ali').facts.find(f => f.predicate === 'DEATH_DATE' && f.value === 58)!;
  expect(claims.get(year.evidence[0])!.status).toBe('DISPUTED');
  verifySources(saved);
  claims.get(year.evidence[0])!.status = 'PROPOSED';
  expect(() => verifySources(saved)).toThrow();
}, 30000);
