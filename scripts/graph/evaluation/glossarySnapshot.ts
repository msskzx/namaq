import { ok, strictEqual } from 'node:assert';
import { createHash } from 'node:crypto';
import type { Entity, Fact, Relation } from '../../../src/lib/knowledge/types';
import { canonical, type Graph } from '../assembly/records';

export const expectedFacts = {
  'name.kunya': { predicate: 'KUNYA' },
  'name.laqab': { predicate: 'LAQAB' },
  title: { predicate: 'LAQAB' },
  'name.full': { predicate: 'NAME', role: 'full' },
  'name.variant': { predicate: 'NAME', role: 'variant' },
  'born.year': { predicate: 'BIRTH_DATE', role: 'year' },
  'born.month': { predicate: 'BIRTH_DATE', role: 'month' },
  'born.day': { predicate: 'BIRTH_DATE', role: 'day' },
  'died.year': { predicate: 'DEATH_DATE', role: 'year' },
  'died.month': { predicate: 'DEATH_DATE', role: 'month' },
  'died.day': { predicate: 'DEATH_DATE', role: 'day' },
  'died.age': { predicate: 'DEATH_AGE' },
  'died.place': { predicate: 'DEATH_PLACE_WORDING' },
  'islam.age': { predicate: 'ISLAM_AGE' },
  appearance: { predicate: 'APPEARANCE' },
  sex: { predicate: 'SEX' },
  virtue: { predicate: 'VIRTUE' },
  office: { predicate: 'OFFICE' },
  latitude: { predicate: 'LATITUDE' },
  longitude: { predicate: 'LONGITUDE' },
  'location.description': { predicate: 'LOCATION_DESCRIPTION' },
  'location.precision': { predicate: 'LOCATION_PRECISION' },
  'place.type': { predicate: 'TYPE', role: 'place' },
  'event.kind': { predicate: 'TYPE', role: 'expedition' },
  'event.type': { predicate: 'TYPE', role: 'action' },
  'event.year': { predicate: 'EVENT_DATE', role: 'year' },
  'event.month': { predicate: 'EVENT_DATE', role: 'month' },
  'event.day': { predicate: 'EVENT_DATE', role: 'day' },
  'event.force.muslims': { predicate: 'COUNT', role: 'muslims' },
  'event.force.others': { predicate: 'COUNT', role: 'others' },
  'event.killed.muslims': { predicate: 'KILLED_COUNT', role: 'muslims' },
  'event.killed.others': { predicate: 'KILLED_COUNT', role: 'others' },
  'event.captives.others': { predicate: 'CAPTURED_COUNT', role: 'others' },
  TYPE: { predicate: 'TYPE' },
} as const;

export const expectedKinds = {
  HADITH: 'REPORT', COMMENTARY: 'REPORT', UTTERANCE: 'REPORT', BATTLE: 'EVENT', TRIBE: 'GROUP',
} as const;

function originalFact(fact: Fact): Fact {
  ok(Object.hasOwn(expectedFacts, fact.predicate), 'Unknown original predicate ' + fact.predicate);
  return { ...fact, ...expectedFacts[fact.predicate as keyof typeof expectedFacts] };
}

function originalEntity(entity: Entity): Entity {
  const facts = entity.facts.map(originalFact);
  if (!Object.hasOwn(expectedKinds, entity.kind)) return { ...entity, facts };
  const kind = expectedKinds[entity.kind as keyof typeof expectedKinds];
  facts.push({ id: JSON.stringify(['fact', entity.id, 'TYPE', entity.kind]),
    predicate: 'TYPE', role: 'format', value: entity.kind, evidence: entity.attestations });
  return { ...entity, kind, facts };
}

function originalRelation(edge: Relation): Relation {
  switch (edge.kind) {
    case 'event.place': return { ...edge, kind: 'HAPPENED_AT' };
    case 'REVEALED_ABOUT_EVENT': return { ...edge, kind: 'REVEALED_ABOUT' };
    case 'REVEALED_ABOUT':
    case 'SPOKEN_BY':
      return { ...edge, kind: edge.kind === 'SPOKEN_BY' ? 'SAID' : edge.kind, from: edge.to, to: edge.from };
    default: return edge;
  }
}

type SnapshotInput = Pick<Graph, "entities" | "relations" | "evidence"> & { witnesses?: { id: string; hash: string }[] };

export function glossarySnapshot(graph: SnapshotInput, projected: boolean) {
  const hashes = new Map([
    ...graph.evidence.map(row => [row.evidence.id, row.hash] as const),
    ...graph.witnesses?.map(row => [row.id, row.hash] as const) ?? [],
  ]);
  strictEqual(hashes.size, graph.evidence.length + (graph.witnesses?.length ?? 0));
  const groups: Record<string, number> = {};
  const kinds = new Map<string, string>();
  const digest = createHash('sha256');
  const add = (row: unknown) => digest.update(canonical(row)).update('\n');
  let citations = 0, facts = 0, qualifiers = 0, links = 0, formats = 0;
  function check(refs: readonly string[]) {
    for (const ref of refs) {
      ok(hashes.get(ref), 'Missing evidence ' + ref);
      citations++;
    }
  }
  for (const [id, hash] of hashes) add([id, hash]);
  for (const row of graph.entities) {
    const entity = projected ? row : originalEntity(row);
    kinds.set(entity.id, entity.kind);
    check(entity.attestations);
    for (const fact of entity.facts) {
      check(fact.evidence);
      if (fact.role === 'format') formats++;
      else {
        facts++;
        groups[fact.predicate] = (groups[fact.predicate] ?? 0) + 1;
      }
    }
    add(entity);
  }
  for (const row of graph.relations) {
    const edge = projected ? row : originalRelation(row);
    if (edge.kind === 'REVEALED_ABOUT') {
      strictEqual(kinds.get(edge.from), 'AYAH', edge.id);
      ok(['PERSON', 'EVENT'].includes(kinds.get(edge.to) ?? ''), edge.id);
      links++;
    }
    check(edge.evidence);
    for (const fact of edge.qualifiers) {
      check(fact.evidence);
      qualifiers++;
    }
    add(edge);
  }
  return { entities: kinds.size, facts, formats, relations: graph.relations.length, qualifiers, links,
    citations, evidence: hashes.size, groups, digest: digest.digest('hex') };
}
