import { graphGlossary } from '../../../shared/graphGlossary';
import type { Relation } from './types';

export function projectRelation<T extends Pick<Relation, 'kind' | 'from' | 'to'>>(edge: T) {
  const { relationSources } = graphGlossary;
  if (!Object.hasOwn(relationSources, edge.kind)) return edge;
  const mapping = relationSources[edge.kind as keyof typeof relationSources];
  return { ...edge, kind: mapping.kind, ...('reverse' in mapping && mapping.reverse && { from: edge.to, to: edge.from }) };
}
