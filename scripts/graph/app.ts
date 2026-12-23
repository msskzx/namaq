import { revision } from '../../src/lib/knowledge/closure';
import { keyOf, resolveEvidence, UnresolvedMention } from '../../src/lib/knowledge/evidence';
import { unitLookup } from '../../src/lib/model/review';
import type { WorkFolder } from '../../src/lib/model/types';
import type { Graph } from './assembly/package';

export function graphInputs(folders: WorkFolder[], graph: Graph) {
  const lookup = unitLookup(folders);
  const records = new Map(graph.evidence.map(row => [row.evidence.id, row]));
  const projected = new Set([
    ...graph.entities.flatMap(e => e.facts.flatMap(f => f.evidence)),
    ...graph.relations.flatMap(r => r.evidence),
  ]);
  const retained: { id: string; reason: string }[] = [];
  const units = folders.map(folder => ({ ...folder, units: folder.units.map(file => ({
    ...file,
    assertions: file.assertions.map(assertion => {
      const unit = file.unit.id;
      const id = keyOf('assertion', unit, assertion.id);
      const row = records.get(id);
      if (assertion.status === 'LEGACY' || assertion.status === 'REJECTED') {
        retained.push({ id, reason: assertion.status });
        return assertion;
      }
      try {
        const current = resolveEvidence({ unit, assertion: assertion.id, predicate: assertion.predicate }, lookup);
        if (!row || !projected.has(id)) throw Error('Missing graph fact or relation ' + id);
        if (revision(current) !== row.hash || revision(row.evidence) !== row.hash) throw Error('Stale graph evidence ' + id);
        records.delete(id);
        return row.evidence.assertion;
      } catch (error) {
        if (row || !(error instanceof UnresolvedMention)) throw error;
        retained.push({ id, reason: error.reason });
        return assertion;
      }
    }),
  })) }));
  return { units, retained, researchOnly: [...records.keys()] };
}
