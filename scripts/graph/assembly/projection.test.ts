import { graphFact } from '../../../shared/graphGlossary';
import { projectRelation } from '../../../src/lib/knowledge/graphTerms';
import { expect, it } from 'vitest';
import { keyOf } from '../../../src/lib/knowledge/evidence';
import type { Entity, Relation } from '../../../src/lib/knowledge/types';
import { bookEntity, validateProjection } from './projection';
import { type Graph, ordered } from './records';
import { publicationInput, withResearchReadings } from './researchReadings';
import { sourcedReadings } from '../extraction/sourcedReadings';
import { roundTrip } from '../writers/roundTrip';

function entity(kind: string, key: string): Entity {
  return { id: keyOf(kind, key), kind, attestations: ['a'], facts: [] };
}

function example(entities: Entity[], relations: Relation[] = []): Graph {
  return ordered({ schema: 1, target: 'research', projection: 'integrated', entities, relations, evidence: [] });
}

it('retains report IDs, parallel name accounts and date components in the generated SQLite graph', async () => {
  const person = entity('PERSON', 'person');
  const witnesses = sourcedReadings().witnesses!.slice(0, 4);
  const [a, b, c, d] = witnesses.map(w => w.id);
  const report = bookEntity(keyOf('HADITH', 'report'), a);
  person.attestations = [a];
  person.facts = [
    { id: 'full', ...graphFact('name.full'), value: 'الاسم', evidence: [a] },
    { id: 'variant', ...graphFact('name.variant'), value: 'الاسم', evidence: [b] },
    { id: 'death', ...graphFact('died.age'), value: 63, evidence: [a] },
    { id: 'conversion', ...graphFact('islam.age'), value: 10, evidence: [b] },
    { id: 'year', ...graphFact('died.year'), value: 3, evidence: [c] },
    { id: 'month', ...graphFact('died.month'), value: 3, evidence: [d] },
  ];
  const graph = await roundTrip({ ...example([person, report]), witnesses });
  expect(graph.entities.find(e => e.id === report.id)).toMatchObject({
    kind: 'REPORT', facts: [{ predicate: 'TYPE', role: 'format', value: 'HADITH', evidence: [a] }],
  });
  expect(graph.entities.find(e => e.id === person.id)?.facts).toMatchObject([
    { id: 'full', predicate: 'NAME', role: 'full', evidence: [a] },
    { id: 'variant', predicate: 'NAME', role: 'variant', evidence: [b] },
    { id: 'death', predicate: 'DEATH_AGE', value: 63, evidence: [a] },
    { id: 'conversion', predicate: 'ISLAM_AGE', value: 10, evidence: [b] },
    { id: 'year', predicate: 'DEATH_DATE', role: 'year', evidence: [c] },
    { id: 'month', predicate: 'DEATH_DATE', role: 'month', evidence: [d] },
  ]);
});

it('normalizes subject direction without reversing event links or changing citations', () => {
  const person = entity('PERSON', 'person');
  const event = entity('EVENT', 'event');
  const verse = entity('AYAH', '1:1');
  const link: Relation = { id: 'one', kind: 'REVEALED_ABOUT', from: person.id, to: verse.id,
    evidence: ['source'], qualifiers: [{ id: 'word', predicate: 'said', value: 'فيّ نزلت', evidence: ['source'] }] };
  const second = { ...link, id: 'two', kind: 'REVEALED_ABOUT_EVENT', from: verse.id, to: event.id };
  const graph = example([person, event, verse], [link, second]);
  expect(graph.relations.map(projectRelation)).toEqual([
    { ...link, from: verse.id, to: person.id }, { ...second, kind: 'REVEALED_ABOUT' },
  ]);
  graph.relations = graph.relations.map(projectRelation);
  const surah = entity('SURAH', '1');
  const group = entity('GROUP', 'people');
  graph.entities.push(surah, group);
  graph.relations.push({ ...link, id: 'three', from: surah.id, to: group.id, qualifiers: [] });
  validateProjection(graph);
  graph.relations[0].from = event.id;
  expect(() => validateProjection(graph)).toThrow('Invalid graph endpoints');
});

it('rejects unknown qualifiers, entity-only facts and contexts pointing outside events', () => {
  const person = entity('PERSON', 'person');
  const event = entity('EVENT', 'event');
  const edge: Relation = { id: 'one', kind: 'PARTICIPATED_IN', from: person.id, to: event.id,
    evidence: ['source'], qualifiers: [{ id: 'side', predicate: 'with', value: 'مع علي', evidence: ['source'] }] };
  const graph = example([person, event], [edge]);
  validateProjection(graph);
  for (const predicate of ['unknown', 'KUNYA', 'context']) {
    edge.qualifiers[0] = { id: 'invalid', predicate, value: person.id, evidence: ['source'] };
    expect(() => validateProjection(graph)).toThrow('Invalid graph qualifier invalid');
  }
});

it('isolates pending evidence even when it shares an entity with a selected account', () => {
  const place = entity('PLACE', 'makkah');
  place.facts.push({ id: 'name', ...graphFact('name.full'), value: 'مكة', evidence: ['a'] });
  const graph = { ...example([place]), witnesses: [] };
  const enriched = withResearchReadings(graph);
  const city = enriched.entities.find(e => e.id === place.id)!;
  expect(city.facts.some(f => f.value === 'بَكَّةُ')).toBe(true);
  expect(publicationInput(enriched)).toEqual(graph);
  city.facts.find(f => f.value === 'بَكَّةُ')!.value = 'مكة';
  expect(() => publicationInput(enriched)).toThrow();
});

it('keeps each sourced person classification without a companion flag or role', async () => {
  const witnesses = sourcedReadings().witnesses!.slice(0, 2);
  const [first, second] = witnesses.map(w => w.id);
  const person = entity('PERSON', 'classified');
  person.attestations = [first, second];
  person.facts = [
    { id: 'one', predicate: 'TYPE', value: 'SAHABI', evidence: [first] },
    { id: 'two', predicate: 'TYPE', value: 'SCHOLAR', evidence: [second] },
  ];
  const graph = { ...example([person]), witnesses };
  const saved = await roundTrip(graph);
  expect(saved.entities).toEqual([person]);
  person.facts[0].value = 'SARIYYAH';
  expect(() => validateProjection(graph)).toThrow('Invalid graph fact one');
});
