import { deepStrictEqual, ok } from 'node:assert';
import { mkdtempSync, symlinkSync, unlinkSync, rmdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { canonical, digest } from '../assembly/records';
import { factReadings, revelationSubjects } from '../experiments/glossaryViews';
import { sqliteWriter } from '../writers/sqlite';

function readPhone(path: string) {
  const dir = mkdtempSync(join(tmpdir(), 'namaq-views-'));
  const link = join(dir, 'content.sqlite');
  try {
    symlinkSync(resolve(path), link);
    try {
      return sqliteWriter.read(dir);
    } finally {
      unlinkSync(link);
    }
  } finally {
    rmdirSync(dir);
  }
}

function compare(path: string) {
  const graph = readPhone(path);
  const rows = graph.entities.flatMap(entity => [...factReadings(entity)].flatMap(([family, facts]) =>
    facts.map(fact => ({ entity: entity.id, kind: entity.kind, family, fact }))));
  const links = revelationSubjects(graph);
  const expected = {
    NAME: /^name\.(full|variant)$/,
    TYPE: /^(event\.(kind|type)|place\.type)$/,
    BIRTH_DATE: /^born\.(year|month|day)$/,
    DEATH_DATE: /^died\.(year|month|day)$/,
    EVENT_DATE: /^event\.(year|month|day)$/,
    COUNT: /^event\.force\.(muslims|others)$/,
    KILLED_COUNT: /^event\.killed\.(muslims|others)$/,
    CAPTURED_COUNT: /^event\.captives\.others$/,
  };
  ok(rows.length && links.length, 'Expected a populated phone graph');
  const grouped = Map.groupBy(rows, row => row.family);
  for (const [family, pattern] of Object.entries(expected)) {
    const original = graph.entities.flatMap(entity => entity.facts.filter(f => pattern.test(f.predicate))
      .map(fact => ({ entity: entity.id, kind: entity.kind, family, fact })));
    deepStrictEqual(rows.filter(row => row.family === family), original);
  }
  const ayat = new Set(graph.entities.filter(entity => entity.kind === 'AYAH').map(entity => entity.id));
  deepStrictEqual(links, graph.relations.filter(r => r.kind === 'REVEALED_ABOUT' || r.kind === 'REVEALED_ABOUT_EVENT')
    .map(edge => ayat.has(edge.from) ? { ayah: edge.from, subject: edge.to, edge } : { ayah: edge.to, subject: edge.from, edge }));
  const citations = new Map([
    ...graph.evidence.map(row => [row.evidence.id, row.hash] as const),
    ...graph.witnesses?.map(row => [row.id, row.hash] as const) ?? [],
  ]);
  const refs = [...rows.flatMap(row => row.fact.evidence), ...links.flatMap(row =>
    [...row.edge.evidence, ...row.edge.qualifiers.flatMap(f => f.evidence)])];
  const evidence = refs.map(ref => {
    const hash = citations.get(ref);
    ok(hash, 'Missing evidence ' + ref);
    return [ref, hash];
  });
  return {
    facts: rows.length, links: links.length, citations: refs.length,
    groups: Object.fromEntries([...grouped].map(([family, items]) => [family, items.length])),
    digest: digest(canonical({ rows, links, evidence })),
  };
}

const paths = process.argv.slice(2);
ok(paths.length, 'Pass one or more phone databases');
const [first, ...rest] = paths.map(compare);
for (const result of rest) deepStrictEqual(result, first);
console.log(JSON.stringify(first, null, 2));
