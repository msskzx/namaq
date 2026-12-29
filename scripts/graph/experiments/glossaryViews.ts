import { predicateMetadata } from '../../../src/lib/glossary/generated';
import type { Entity, Fact, Relation } from '../../../src/lib/knowledge/types';
import type { Graph } from '../assembly/records';

const families = {
  NAME: ['name.full', 'name.variant'],
  TYPE: ['event.kind', 'event.type', 'place.type'],
  BIRTH_DATE: ['born.year', 'born.month', 'born.day'],
  DEATH_DATE: ['died.year', 'died.month', 'died.day'],
  EVENT_DATE: ['event.year', 'event.month', 'event.day'],
  COUNT: ['event.force.muslims', 'event.force.others'],
  KILLED_COUNT: ['event.killed.muslims', 'event.killed.others'],
  CAPTURED_COUNT: ['event.captives.others'],
} as const satisfies Record<string, readonly (keyof typeof predicateMetadata)[]>;

type Family = keyof typeof families;
const byPredicate = new Map<string, { family: Family; kinds: readonly string[] }>();
for (const [family, predicates] of Object.entries(families)) {
  for (const predicate of predicates) {
    if (byPredicate.has(predicate)) throw Error('Ambiguous fact family ' + predicate);
    byPredicate.set(predicate, { family: family as Family, kinds: predicateMetadata[predicate].from });
  }
}

export function factReadings(entity: Entity) {
  const groups = new Map<Family, Fact[]>();
  for (const fact of entity.facts) {
    const group = byPredicate.get(fact.predicate);
    if (!group) continue;
    if (!group.kinds.includes(entity.kind)) throw Error('Unexpected fact owner ' + fact.id);
    const { family } = group;
    const rows = groups.get(family);
    if (rows) rows.push(fact);
    else groups.set(family, [fact]);
  }
  return groups;
}

export function revelationSubjects(graph: Pick<Graph, 'entities' | 'relations'>) {
  const kinds = new Map(graph.entities.map(entity => [entity.id, entity.kind]));
  const rows: { ayah: string; subject: string; edge: Relation }[] = [];
  for (const edge of graph.relations) {
    if (edge.kind !== 'REVEALED_ABOUT' && edge.kind !== 'REVEALED_ABOUT_EVENT') continue;
    const person = edge.kind === 'REVEALED_ABOUT';
    const ayah = person ? edge.to : edge.from;
    const subject = person ? edge.from : edge.to;
    if (kinds.get(ayah) !== 'AYAH' || kinds.get(subject) !== (person ? 'PERSON' : 'EVENT')) {
      throw Error('Unexpected revelation endpoints ' + edge.id);
    }
    rows.push({ ayah, subject, edge });
  }
  return rows;
}
