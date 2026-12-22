import { DatabaseSync } from 'node:sqlite';
import { join } from 'node:path';
import { canonical, type Writer } from '../assembly/records';
import type { Fact, Some } from '../../../src/lib/knowledge/types';

const schema = `
PRAGMA foreign_keys=ON;
PRAGMA journal_mode=DELETE;
PRAGMA page_size=4096;
BEGIN IMMEDIATE;
PRAGMA defer_foreign_keys=ON;
CREATE TABLE metadata(header TEXT NOT NULL, build TEXT NOT NULL);
CREATE TABLE entity(id TEXT PRIMARY KEY, kind TEXT NOT NULL) STRICT;
CREATE TABLE relation(id TEXT PRIMARY KEY, kind TEXT NOT NULL, source TEXT REFERENCES entity NOT NULL, target TEXT REFERENCES entity NOT NULL) STRICT;
CREATE INDEX outgoing ON relation(source,kind);
CREATE INDEX incoming ON relation(target,kind);
CREATE INDEX by_kind ON relation(kind);
CREATE TABLE evidence(id TEXT PRIMARY KEY, record TEXT NOT NULL CHECK(json_valid(record))) STRICT;
CREATE TABLE fact(id TEXT PRIMARY KEY, subject TEXT REFERENCES entity, edge TEXT REFERENCES relation, ordinal INTEGER NOT NULL,
 predicate TEXT NOT NULL, value TEXT NOT NULL CHECK(json_valid(value)), CHECK((subject IS NULL) <> (edge IS NULL))) STRICT;
CREATE INDEX by_entity ON fact(subject,ordinal);
CREATE INDEX by_edge ON fact(edge,ordinal);
CREATE INDEX by_predicate ON fact(predicate);
CREATE TABLE citation(subject TEXT REFERENCES entity, edge TEXT REFERENCES relation, property TEXT REFERENCES fact,
 ordinal INTEGER NOT NULL, ref TEXT NOT NULL REFERENCES evidence,
 CHECK((subject IS NOT NULL)+(edge IS NOT NULL)+(property IS NOT NULL)=1)) STRICT;
CREATE UNIQUE INDEX attests ON citation(subject,ordinal);
CREATE UNIQUE INDEX supports ON citation(edge,ordinal);
CREATE UNIQUE INDEX states ON citation(property,ordinal);
CREATE INDEX by_ref ON citation(ref);
`;

export const sqliteWriter:Writer = {
  name:'sqlite',
  write(dir,header,build,stream) {
    const db = new DatabaseSync(join(dir,'content.sqlite'));
    try {
      db.exec(schema);
      const {witnesses,...metadata} = header;
      db.prepare('INSERT INTO metadata VALUES (?,?)').run(canonical(metadata),build);
      if (witnesses) {
        const insert = db.prepare('INSERT INTO evidence VALUES (?,?)');
        for (const witness of witnesses) insert.run(witness.id,canonical({witness}));
      }
      const entity = db.prepare('INSERT INTO entity VALUES (?,?)');
      const relation = db.prepare('INSERT INTO relation VALUES (?,?,?,?)');
      const evidence = db.prepare('INSERT INTO evidence VALUES (?,?)');
      const fact = db.prepare('INSERT INTO fact VALUES (?,?,?,?,?,?)');
      const cite = db.prepare('INSERT INTO citation VALUES (?,?,?,?,?)');
      function support(subject:string|null, edge:string|null, refs:Some<string>, facts:Fact[]) {
        refs.forEach((ref,i)=>cite.run(subject,edge,null,i,ref));
        facts.forEach((f,i)=>{
          fact.run(f.id,subject,edge,i,f.predicate,canonical(f.value));
          f.evidence.forEach((ref,j)=>cite.run(null,null,f.id,j,ref));
        });
      }
      for (const batch of stream) {
        if (batch.kind === 'entities') for (const e of batch.records) {
          entity.run(e.id,e.kind);
          support(e.id,null,e.attestations,e.facts);
        }
        if (batch.kind === 'relations') for (const r of batch.records) {
          relation.run(r.id,r.kind,r.from,r.to);
          support(null,r.id,r.evidence,r.qualifiers);
        }
        if (batch.kind === 'evidence') for (const r of batch.records) evidence.run(r.evidence.id,canonical(r));
      }
      db.exec('COMMIT');
    } finally { db.close(); }
  },
  read(dir,expectedBuild) {
    const db = new DatabaseSync(join(dir,'content.sqlite'),{readOnly:true});
    try {
      if (expectedBuild && db.prepare('SELECT build FROM metadata').get()?.build !== expectedBuild) throw new Error('build mismatch');
      if (db.prepare('PRAGMA integrity_check').get()?.integrity_check !== 'ok' ||
        db.prepare('PRAGMA foreign_key_check').all().length) throw new Error('invalid SQLite graph');
      const refs = (column:'subject'|'edge'|'property',id:string) => {
        const rows = db.prepare('SELECT ref FROM citation WHERE '+column+'=? ORDER BY ordinal').all(id);
        if (!rows.length) throw new Error('missing citation '+id);
        return [String(rows[0].ref),...rows.slice(1).map(row=>String(row.ref))] as const;
      };
      const facts = (column:'subject'|'edge',id:string) =>
        db.prepare('SELECT * FROM fact WHERE '+column+'=? ORDER BY ordinal').all(id).map(row=>({
          id:String(row.id),predicate:String(row.predicate),value:JSON.parse(String(row.value)),evidence:refs('property',String(row.id)),
        }));
      const records = db.prepare('SELECT record FROM evidence ORDER BY id').all().map(e=>JSON.parse(String(e.record)));
      const witnesses = records.flatMap(r=>r.witness ? [r.witness] : []);
      return {
        ...(witnesses.length && {witnesses}),
        ...JSON.parse(String(db.prepare('SELECT header FROM metadata').get()?.header)),
        entities:db.prepare('SELECT * FROM entity ORDER BY id').all().map(e=>({
          ...e,attestations:refs('subject',String(e.id)),facts:facts('subject',String(e.id)),
        })),
        relations:db.prepare('SELECT * FROM relation ORDER BY id').all().map(r=>({
          id:r.id,kind:r.kind,from:r.source,to:r.target,evidence:refs('edge',String(r.id)),qualifiers:facts('edge',String(r.id)),
        })),
        evidence:records.filter(r=>!r.witness),
      };
    } finally { db.close(); }
  },
};
