import { expect, it } from 'vitest';
import { sahih } from '../../../src/lib/knowledge/domains/hadith';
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
  const report = bookEntity(sahih('bukhari', 1), a);
  person.attestations = [a];
  person.facts = [
    { id: 'full', predicate: 'NAME', role: 'full', value: 'الاسم', evidence: [a] },
    { id: 'variant', predicate: 'NAME', role: 'variant', value: 'الاسم', evidence: [b] },
    { id: 'death', predicate: 'DEATH_AGE', value: 63, evidence: [a] },
    { id: 'conversion', predicate: 'ISLAM_AGE', value: 10, evidence: [b] },
    { id: 'year', predicate: 'DEATH_DATE', role: 'year', value: 3, evidence: [c] },
    { id: 'month', predicate: 'DEATH_DATE', role: 'month', value: 3, evidence: [d] },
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

it('requires revelation links to originate at a verse or surah', () => {
  const person = entity('PERSON', 'person');
  const event = entity('EVENT', 'event');
  const verse = entity('AYAH', '1:1');
  const link: Relation = { id: 'one', kind: 'REVEALED_ABOUT', source: verse.id, target: person.id,
    evidence: ['source'], qualifiers: [{ id: 'word', predicate: 'said', value: 'فيّ نزلت', evidence: ['source'] }] };
  const second = { ...link, id: 'two', kind: 'REVEALED_ABOUT', source: verse.id, target: event.id };
  const graph = example([person, event, verse], [link, second]);
  const surah = entity('SURAH', '1');
  const group = entity('GROUP', 'people');
  graph.entities.push(surah, group);
  graph.relations.push({ ...link, id: 'three', source: surah.id, target: group.id, qualifiers: [] });
  validateProjection(graph);
  graph.relations[0].source = event.id;
  expect(() => validateProjection(graph)).toThrow('Invalid graph endpoints');
});

it('rejects unknown qualifiers, entity-only facts and contexts pointing outside events', () => {
  const person = entity('PERSON', 'person');
  const event = entity('EVENT', 'event');
  const edge: Relation = { id: 'one', kind: 'PARTICIPATED_IN', source: person.id, target: event.id,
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
  place.facts.push({ id: 'name', predicate: 'NAME', role: 'full', value: 'مكة', evidence: ['a'] });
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

it('checks fact roles against the predicate and the entity that owns the classification', () => {
  const event = entity('EVENT','campaign');
  const graph = example([event]);
  event.facts = [
    {id:'date',predicate:'EVENT_DATE',value:'فيها',evidence:['a']},
    {id:'type',predicate:'TYPE',role:'action',value:'TRAVEL',evidence:['a']},
  ];
  validateProjection(graph);
  for (const [predicate,role,value] of [['COUNT','year',3],['TYPE','format','TRAVEL'],['TYPE','place','TRAVEL'],['KUNYA','full','اسم']] as const) {
    event.facts=[{id:'bad',predicate,role,value,evidence:['a']}];
    expect(()=>validateProjection(graph)).toThrow('Invalid graph fact bad');
  }
});

it('checks a qualifier against its relation even when its value names a valid event', () => {
  const person=entity('PERSON','p');
  const group=entity('GROUP','g');
  const event=entity('EVENT','e');
  const link:Relation={id:'link',kind:'SENT',source:person.id,target:group.id,evidence:['a'],
    qualifiers:[{id:'where',predicate:'context',value:event.id,evidence:['a']}]};
  const graph=example([person,group,event],[link]);
  validateProjection(graph);
  link.qualifiers[0].role='year';
  expect(()=>validateProjection(graph)).toThrow('Invalid graph qualifier where');
  delete link.qualifiers[0].role;
  link.kind='AFFILIATED_WITH';
  expect(()=>validateProjection(graph)).toThrow('Invalid graph qualifier where');
});
