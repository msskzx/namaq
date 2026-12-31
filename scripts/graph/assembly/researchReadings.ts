import { consolidateRelations, filterSupport } from './relations';
import { deepStrictEqual } from 'node:assert';
import { reviewedExcerpts } from '../discovery/excerpts';
import { projectExcerpts } from '../extraction/sourcedReadings';
import { ordered, type Graph } from './records';

export function sourcedReadings() {
  return projectExcerpts(reviewedExcerpts());
}

export function withResearchReadings(graph: Graph): Graph {
  return enrich(graph, sourcedReadings());
}

function enrich(graph: Graph, layer: Graph): Graph {
  if (graph.target !== 'research' || layer.target !== 'research') throw Error('Research only');
  const entities = new Map(graph.entities.map(e => [e.id, e]));
  for (const entity of layer.entities) {
    const prior = entities.get(entity.id);
    if (!prior) entities.set(entity.id, entity);
    else {
      if (prior.kind !== entity.kind) throw Error('Conflicting entity ' + entity.id);
      entities.set(entity.id, { ...prior, attestations: [...prior.attestations, ...entity.attestations],
        facts: [...prior.facts, ...entity.facts] });
    }
  }
  return ordered({ ...graph, projection: 'research-readings', entities: [...entities.values()],
    relations: consolidateRelations([...graph.relations, ...layer.relations]), witnesses: [...graph.witnesses ?? [], ...layer.witnesses ?? []] });
}

export function publicationInput(graph: Graph): Graph {
  if (graph.projection !== 'research-readings') return graph;
  const layer = sourcedReadings();
  const refs = new Set(layer.witnesses!.map(w => w.id));
  const additions = new Map(layer.entities.map(e => [e.id, e]));
  const entities = graph.entities.flatMap(entity => {
    const added = additions.get(entity.id);
    if (!added) return [entity];
    const [first, ...rest] = entity.attestations.filter(id => !refs.has(id));
    if (!first) return [];
    return [{ ...entity, attestations: [first, ...rest] as const,
      facts: entity.facts.filter(f => !f.evidence.some(ref => refs.has(ref))) }];
  });
  const source: Graph = { ...graph, projection: 'integrated', entities,
    relations: filterSupport(graph.relations,ref=>!refs.has(ref)),
    witnesses: graph.witnesses?.filter(w => !refs.has(w.id)) };
  deepStrictEqual(enrich(source, layer), graph);
  return source;
}
