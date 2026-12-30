import type { Payload } from './books';
import { graphGlossary } from '../../../shared/graphGlossary';
import { keyOf } from '../../../src/lib/knowledge/evidence';
import type { Entity, Fact } from '../../../src/lib/knowledge/types';
import type { Graph } from './records';

export function bookEntity(payload: Payload, ref: string): Entity {
  const { id } = payload;
  const [kind] = JSON.parse(id);
  const entity: Entity = { id, kind, attestations: [ref], facts: [] };
  if (kind === 'REPORT') {
    const format = 'hadith' in payload ? 'HADITH' : 'first' in payload ? 'COMMENTARY' : 'excerpts' in payload ? 'UTTERANCE' : undefined;
    if (!format) throw Error('missing report format ' + id);
    entity.facts.push({ id: keyOf('fact', id, 'TYPE', format), predicate: 'TYPE', role: 'format',
      value: format, evidence: entity.attestations });
  }
  return entity;
}

export function hasFormat(entity: Entity, format: string) {
  return entity.kind === 'REPORT' && entity.facts.some(f =>
    f.predicate === 'TYPE' && f.role === 'format' && f.value === format);
}

function acceptsFact(kind: string, fact: Fact) {
  const {facts}=graphGlossary;
  if (!Object.hasOwn(facts,fact.predicate)) return false;
  const rule=facts[fact.predicate as keyof typeof facts];
  if (!rule.source.some(owner=>owner===kind)) return false;
  if (fact.role===undefined) return true;
  if ('roleOwners' in rule) return Object.entries(rule.roleOwners).some(([role,owner])=>role===fact.role&&owner===kind);
  return 'roles' in rule && rule.roles.some(role=>role===fact.role);
}

export function validateProjection(graph: Graph) {
  const { kinds, relations } = graphGlossary;
  const endpoints = new Map(graph.entities.map(e => [e.id, e.kind]));
  for (const entity of graph.entities) {
    const kind = entity.kind as keyof typeof kinds;
    if (!Object.hasOwn(kinds, kind)) throw Error('Unknown graph kind ' + entity.id);
    for (const fact of entity.facts) {
      if (!acceptsFact(kind,fact) ||
          (fact.predicate === 'TYPE' && !Object.hasOwn(kinds[kind].types, String(fact.value)))) {
        throw Error('Invalid graph fact ' + fact.id);
      }
    }
  }
  for (const edge of graph.relations) {
    const rule = relations[edge.kind as keyof typeof relations];
    if (!Object.hasOwn(relations,edge.kind) || !rule.source.some(k => k === endpoints.get(edge.source)) || !rule.target.some(k => k === endpoints.get(edge.target))) {
      throw Error('Invalid graph endpoints ' + edge.id);
    }
    for (const qualifier of edge.qualifiers) {
      if (!('qualifiers' in rule) || !rule.qualifiers.some(id=>id===qualifier.predicate) ||
          !acceptsFact('RELATION',qualifier) ||
          (qualifier.predicate === 'context' && endpoints.get(String(qualifier.value)) !== 'EVENT')) {
        throw Error('Invalid graph qualifier ' + qualifier.id);
      }
    }
  }
}
