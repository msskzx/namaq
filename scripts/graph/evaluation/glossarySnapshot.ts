import { ok, strictEqual } from 'node:assert';
import { createHash } from 'node:crypto';
import { graphGlossary } from '../../../shared/graphGlossary';
import type { Entity, Fact, Relation } from '../../../src/lib/knowledge/types';
import { canonical, type Graph } from '../assembly/records';

const components = new Map(Object.entries({
  BIRTH_DATE: 'born', DEATH_DATE: 'died', EVENT_DATE: 'event',
  COUNT: 'event.force', KILLED_COUNT: 'event.killed', CAPTURED_COUNT: 'event.captives',
  NAME: 'name',
}));

function originalFact(fact: Fact): Fact {
  const { source } = graphGlossary;
  ok(Object.hasOwn(source, fact.predicate), 'Unknown original predicate ' + fact.predicate);
  const shape = source[fact.predicate as keyof typeof source];
  if (fact.predicate === 'is-sahabi') {
    strictEqual(fact.value, true);
    return { ...fact, ...shape, value: 'SAHABI' };
  }
  const prefix = components.get(shape.predicate);
  if (prefix) strictEqual(prefix + '.' + ('role' in shape && shape.role), fact.predicate);
  return { ...fact, ...shape };
}

function originalEntity(entity: Entity): Entity {
  const { kindSources } = graphGlossary;
  const facts = entity.facts.map(originalFact);
  if (!Object.hasOwn(kindSources, entity.kind)) return { ...entity, facts };
  const kind = kindSources[entity.kind as keyof typeof kindSources];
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
