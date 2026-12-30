import { graphGlossary } from '../../../shared/graphGlossary';
import { keyOf } from '../../../src/lib/knowledge/evidence';
import type { Entity } from '../../../src/lib/knowledge/types';
import type { Graph } from './records';

export function bookEntity(id: string, ref: string): Entity {
  const [source] = JSON.parse(id);
  const { kindSources } = graphGlossary;
  const kind = source === 'LEXICON' ? 'LEXICON_ENTRY' : source;
  const entity: Entity = { id, kind, attestations: [ref], facts: [] };
  if (Object.hasOwn(kindSources, kind)) {
    entity.kind = kindSources[kind as keyof typeof kindSources];
    entity.facts.push({ id: keyOf('fact', id, 'TYPE', kind), predicate: 'TYPE', role: 'format',
      value: kind, evidence: entity.attestations });
  }
  return entity;
}

export function hasFormat(entity: Entity, format: string) {
  return entity.kind === 'REPORT' && entity.facts.some(f =>
    f.predicate === 'TYPE' && f.role === 'format' && f.value === format);
}

export function validateProjection(graph: Graph) {
  const { kinds, relations, facts } = graphGlossary;
  const endpoints = new Map(graph.entities.map(e => [e.id, e.kind]));
  for (const entity of graph.entities) {
    const kind = entity.kind as keyof typeof kinds;
    if (!Object.hasOwn(kinds, kind)) throw Error('Unknown graph kind ' + entity.id);
    for (const fact of entity.facts) {
      const rule = facts[fact.predicate as keyof typeof facts];
      if (!rule?.from.some(k => k === kind) ||
          (fact.predicate === 'TYPE' && !Object.hasOwn(kinds[kind].types, String(fact.value)))) {
        throw Error('Invalid graph fact ' + fact.id);
      }
    }
  }
  for (const edge of graph.relations) {
    const rule = relations[edge.kind as keyof typeof relations];
    if (!rule?.from.some(k => k === endpoints.get(edge.from)) || !rule.to.some(k => k === endpoints.get(edge.to))) {
      throw Error('Invalid graph endpoints ' + edge.id);
    }
    for (const qualifier of edge.qualifiers) {
      const entry = facts[qualifier.predicate as keyof typeof facts];
      if (!entry?.from.some(kind => kind === 'RELATION') ||
          (qualifier.predicate === 'context' && endpoints.get(String(qualifier.value)) !== 'EVENT')) {
        throw Error('Invalid graph qualifier ' + qualifier.id);
      }
    }
  }
}
