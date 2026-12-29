import { graphFact, graphGlossary } from '../../../shared/graphGlossary';
import { keyOf } from '../../../src/lib/knowledge/evidence';
import type { Entity, Fact, Relation } from '../../../src/lib/knowledge/types';
import type { Graph } from './records';

function projectFact(fact: Fact): Fact {
  return { ...fact, ...graphFact(fact.predicate) };
}

function projectEntity(entity: Entity): Entity {
  const { kindSources } = graphGlossary;
  const facts = entity.facts.map(projectFact);
  if (!Object.hasOwn(kindSources, entity.kind)) return { ...entity, facts };
  const kind = kindSources[entity.kind as keyof typeof kindSources];
  facts.push({ id: keyOf('fact', entity.id, 'TYPE', entity.kind), predicate: 'TYPE', role: 'format',
    value: entity.kind, evidence: entity.attestations });
  return { ...entity, kind, facts };
}

export function hasFormat(entity: Entity, format: string) {
  return entity.kind === 'REPORT' && entity.facts.some(f =>
    f.predicate === 'TYPE' && f.role === 'format' && f.value === format);
}

export function projectRelation<T extends Pick<Relation, 'kind' | 'from' | 'to'>>(edge: T) {
  const { relationSources } = graphGlossary;
  if (!Object.hasOwn(relationSources, edge.kind)) return edge;
  const mapping = relationSources[edge.kind as keyof typeof relationSources];
  return { ...edge, kind: mapping.kind, ...('reverse' in mapping && mapping.reverse && { from: edge.to, to: edge.from }) };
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

export function projectGraph<T extends Graph>(graph: T): T {
  const result = { ...graph, entities: graph.entities.map(projectEntity), relations: graph.relations.map(projectRelation) };
  validateProjection(result);
  return result;
}
