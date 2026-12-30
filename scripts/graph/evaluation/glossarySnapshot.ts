import { ok, strictEqual } from 'node:assert';
import { createHash } from 'node:crypto';
import { revision } from '../../../src/lib/knowledge/closure';
import { canonical, digest as hash, type Graph } from '../assembly/records';

export function verifySources(graph: Graph) {
  for (const row of graph.evidence) strictEqual(row.hash, revision(row.evidence), row.evidence.id);
  for (const row of graph.witnesses ?? []) strictEqual(row.hash, hash(canonical(row.payload)), row.id);
}

type SnapshotInput = Pick<Graph, "entities" | "relations" | "evidence"> & { witnesses?: { id: string; hash: string }[] };

export function glossarySnapshot(graph: SnapshotInput) {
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
  for (const entity of graph.entities) {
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
  for (const edge of graph.relations) {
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
