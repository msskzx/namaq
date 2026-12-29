import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { expect } from 'vitest';
import { canonical, digest, type Graph } from '../assembly/records';
import { sqliteWriter } from '../writers/sqlite';

export async function roundTrip(graph: Graph) {
  const dir = mkdtempSync(join(tmpdir(), 'namaq-graph-'));
  try {
    const { entities, relations, evidence, ...header } = graph;
    const build = digest(canonical(graph));
    await sqliteWriter.write(dir, header, build, [
      { kind: 'entities', records: entities }, { kind: 'relations', records: relations }, { kind: 'evidence', records: evidence },
    ]);
    const saved = sqliteWriter.read(dir, build);
    expect(saved).toEqual(graph);
    return saved;
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}
