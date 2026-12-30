import type { DatabaseSync } from 'node:sqlite';
import { canonical, type Graph } from '../assembly/records';
import type { Witness } from '../assembly/books';
import { mapPassages } from '../../../mobile/src/lib/graph/passages';

export const evidenceSchema = `
CREATE TABLE source_data(id INTEGER PRIMARY KEY, data TEXT NOT NULL CHECK(json_valid(data))) STRICT;
CREATE TABLE passage(id INTEGER PRIMARY KEY, source INTEGER NOT NULL REFERENCES source_data,
  data TEXT NOT NULL CHECK(json_valid(data))) STRICT;
CREATE TABLE evidence(id TEXT PRIMARY KEY, record TEXT NOT NULL CHECK(json_valid(record)),
  source INTEGER GENERATED ALWAYS AS (json_extract(record,'$.sourceKey')) VIRTUAL REFERENCES source_data) STRICT;
CREATE INDEX evidence_source ON evidence(source);
CREATE VIEW source_record AS SELECT e.id, e.record AS stored,
  CASE WHEN e.source IS NULL THEN e.record ELSE
    json_patch(json_remove(e.record,'$.sourceKey'), (SELECT data FROM source_data WHERE id=e.source)) END AS record
  FROM evidence e;
CREATE VIEW source_passage AS SELECT p.id, json_insert(p.data,
  '$.source',s.data->'source', '$.printing',s.data->'printing',
  '$.work',s.data->'work', '$.witness',s.data->'witness') AS record
  FROM passage p JOIN source_data s ON s.id=p.source;
`;

function containsNull(value: unknown): boolean {
  return value === null || (typeof value === 'object' && Object.values(value).some(containsNull));
}

export function evidenceWriter(db: DatabaseSync) {
  const insert = db.prepare('INSERT INTO evidence VALUES (?,?)');
  const source = db.prepare('INSERT INTO source_data VALUES (?,?)');
  const passage = db.prepare('INSERT INTO passage VALUES (?,?,?)');
  const sources = new Map<string, number>();
  const passages = new Map<string, number>();

  function sourceKey(data: object) {
    const text = canonical(data);
    let key = sources.get(text);
    if (key === undefined) {
      key = sources.size + 1;
      source.run(key, text);
      sources.set(text, key);
    }
    return key;
  }

  function assertion(row: Graph['evidence'][number]) {
    const evidence = mapPassages(row.evidence, quote => {
      const { source, printing, witness, work, ...body } = quote;
      const key = sourceKey({ source, printing, witness, work });
      const text = canonical(body);
      const identity = key + ':' + text;
      let id = passages.get(identity);
      if (id === undefined) {
        id = passages.size + 1;
        passage.run(id, key, text);
        passages.set(identity, id);
      }
      return id;
    });
    insert.run(evidence.id, canonical({ ...row, evidence }));
  }

  function book(witness: Witness) {
    const payload = { ...witness.payload };
    const fields = Object.fromEntries(Object.entries(payload).filter(([key, value]) =>
      (key === 'edition' || key === 'readingSource' || (key === 'source' && !('target' in payload))) && !containsNull(value)));
    for (const key of Object.keys(fields)) Reflect.deleteProperty(payload, key);
    const key = Object.keys(fields).length ? sourceKey({ witness: { payload: fields } }) : undefined;
    insert.run(witness.id, canonical({ witness: { ...witness, payload }, sourceKey: key }));
  }

  return { assertion, book };
}
