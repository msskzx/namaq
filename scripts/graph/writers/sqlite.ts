import { evidenceSchema, evidenceWriter } from './evidence';
import { resolvePassages, type PassageRow } from '../../../mobile/src/lib/graph/passages';
import { sahihSchema,readKitabs,writeKitabs,reportIndexes } from './sahih';
import { DatabaseSync } from 'node:sqlite';
import { join } from 'node:path';
import { canonical, type Graph, type Writer } from '../assembly/records';
import type { Fact, Some } from '../../../src/lib/knowledge/types';

import type { Witness } from '../assembly/books';
import { normalizeWord } from '../../../shared/quran/normalize';

export const foldDictionary=(text:string)=>normalizeWord(text).replace(/[ؤئء]/g,'ا');

function dictionaryRows({payload,id}:Witness){
  if(!('ordinal' in payload && 'roots' in payload))return;
  const {book,ordinal,heading,raw,roots}=payload;
  return {entry:[book,ordinal,heading,foldDictionary(heading),book==='mukhtar'?foldDictionary(raw):'',id],
    roots:roots.map(root=>[book,root,id])};
}

const schema = `
PRAGMA foreign_keys=ON;
PRAGMA journal_mode=DELETE;
PRAGMA page_size=16384;
BEGIN IMMEDIATE;
PRAGMA defer_foreign_keys=ON;
CREATE TABLE metadata(header TEXT NOT NULL, build TEXT NOT NULL);
CREATE TABLE entity(id TEXT PRIMARY KEY, kind TEXT NOT NULL) STRICT, WITHOUT ROWID;
CREATE TABLE event_reader(event TEXT PRIMARY KEY REFERENCES entity, record TEXT NOT NULL CHECK(json_valid(record))) STRICT;
CREATE TABLE story(event TEXT PRIMARY KEY REFERENCES entity, ordinal INTEGER UNIQUE NOT NULL, chapter TEXT NOT NULL,
 tags TEXT NOT NULL CHECK(json_valid(tags)), search TEXT NOT NULL, place TEXT CHECK(place IS NULL OR json_valid(place)), reports TEXT NOT NULL CHECK(json_valid(reports))) STRICT;
CREATE TABLE relation(id TEXT PRIMARY KEY, kind TEXT NOT NULL, source TEXT REFERENCES entity NOT NULL, target TEXT REFERENCES entity NOT NULL) STRICT;
CREATE INDEX outgoing ON relation(source,kind);
CREATE INDEX incoming ON relation(target,kind);
CREATE INDEX by_kind ON relation(kind);
CREATE TABLE mushaf_page(page INTEGER PRIMARY KEY, record TEXT NOT NULL CHECK(json_valid(record))) STRICT;
CREATE TABLE ayah(address TEXT PRIMARY KEY, surah INTEGER NOT NULL, verse INTEGER NOT NULL,
 page INTEGER NOT NULL REFERENCES mushaf_page, ref TEXT UNIQUE NOT NULL REFERENCES evidence, UNIQUE(surah,verse)) STRICT;
CREATE INDEX page_verses ON ayah(page,surah,verse);
CREATE TABLE dictionary_entry(book TEXT NOT NULL, ordinal INTEGER NOT NULL, heading TEXT NOT NULL,
 folded TEXT NOT NULL, search TEXT NOT NULL, ref TEXT UNIQUE NOT NULL REFERENCES evidence, PRIMARY KEY(book,ordinal)) STRICT;
CREATE INDEX dictionary_heading ON dictionary_entry(book,heading,ordinal);
CREATE TABLE dictionary_root(book TEXT NOT NULL, root TEXT NOT NULL, ref TEXT NOT NULL REFERENCES dictionary_entry(ref),
 PRIMARY KEY(book,root)) STRICT;
${evidenceSchema}
CREATE INDEX commentary_range ON evidence(
 json_extract(record,'$.witness.payload.surah'),json_extract(record,'$.witness.payload.from'),
 json_extract(record,'$.witness.payload.to'),json_extract(record,'$.witness.payload.ordinal'))
 WHERE json_extract(record,'$.witness.payload.first') IS NOT NULL;
${sahihSchema}
CREATE TABLE fact(id TEXT PRIMARY KEY, subject TEXT REFERENCES entity, edge TEXT REFERENCES relation, ordinal INTEGER NOT NULL,
 predicate TEXT NOT NULL, role TEXT, value TEXT NOT NULL CHECK(json_valid(value)), CHECK((subject IS NULL) <> (edge IS NULL))) STRICT;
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
      const {witnesses,stories,events,chapters,mushaf,...metadata} = header;
      if(mushaf){
        const page=db.prepare('INSERT INTO mushaf_page VALUES (?,?)');
        for(const row of mushaf.pages)page.run(row.page,canonical(row));
        const verse=db.prepare('INSERT INTO ayah VALUES (?,?,?,?,?)');
        for(const {payload,id} of witnesses??[])if('address' in payload){
          const [surah,n]=payload.address.split(':').map(Number);
          verse.run(payload.address,surah,n,payload.start.page,id);
        }
      }
      writeKitabs(db,chapters);
      reportIndexes(db,chapters,witnesses??[],true);
      if(events){
        const insert=db.prepare('INSERT INTO event_reader VALUES (?,?)');
        for(const {event,...record} of events)insert.run(event,canonical(record));
      }
      if(stories){
        const insert=db.prepare('INSERT INTO story VALUES (?,?,?,?,?,?,?)');
        stories.forEach(({event,chapter,tags,search,place,reports},i)=>insert.run(event,i,chapter,canonical(tags),search,place?canonical(place):null,canonical(reports)));
      }
      db.prepare('INSERT INTO metadata VALUES (?,?)').run(canonical({...metadata,...(mushaf&&{mushaf:{pinned:mushaf.pinned}})}),build);
      const evidence = evidenceWriter(db);
      if (witnesses) {
        const entry=db.prepare('INSERT INTO dictionary_entry VALUES (?,?,?,?,?,?)');
        const root=db.prepare('INSERT INTO dictionary_root VALUES (?,?,?)');
        for (const witness of witnesses) {
          evidence.book(witness);
          const rows=dictionaryRows(witness);
          if(!rows)continue;
          entry.run(...rows.entry);
          for(const row of rows.roots)root.run(...row);
        }
      }
      const entity = db.prepare('INSERT INTO entity VALUES (?,?)');
      const relation = db.prepare('INSERT INTO relation VALUES (?,?,?,?)');
      const fact = db.prepare('INSERT INTO fact VALUES (?,?,?,?,?,?,?)');
      const cite = db.prepare('INSERT INTO citation VALUES (?,?,?,?,?)');
      function support(subject:string|null, edge:string|null, refs:Some<string>, facts:Fact[]) {
        refs.forEach((ref,i)=>cite.run(subject,edge,null,i,ref));
        facts.forEach((f,i)=>{
          fact.run(f.id,subject,edge,i,f.predicate,f.role??null,canonical(f.value));
          f.evidence.forEach((ref,j)=>cite.run(null,null,f.id,j,ref));
        });
      }
      for (const batch of stream) {
        if (batch.kind === 'entities') for (const e of batch.records) {
          entity.run(e.id,e.kind);
          support(e.id,null,e.attestations,e.facts);
        }
        if (batch.kind === 'relations') for (const r of batch.records) {
          relation.run(r.id,r.kind,r.source,r.target);
          support(null,r.id,r.evidence,r.qualifiers);
        }
        if (batch.kind === 'evidence') for (const r of batch.records) evidence.assertion(r);
      }
      db.exec('COMMIT');
    } finally { db.close(); }
  },
  read(dir,expectedBuild) {
    return readGraphFile(join(dir,'content.sqlite'),expectedBuild);
  },
};

export function readGraphFile(path:string,expectedBuild?:string):Graph {
  const db = new DatabaseSync(path,{readOnly:true});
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
      db.prepare('SELECT id,predicate,role,value FROM fact WHERE '+column+'=? ORDER BY ordinal').all(id).map(row=>({
        id:String(row.id),predicate:String(row.predicate),...row.role!=null&&{role:String(row.role)},value:JSON.parse(String(row.value)),evidence:refs('property',String(row.id)),
      }));
    const resolve = resolvePassages(db.prepare('SELECT * FROM source_passage').all() as PassageRow[]);
    const records = db.prepare('SELECT record FROM source_record ORDER BY id').all().map(e=>resolve<{ witness: Witness } | Graph['evidence'][number]>(JSON.parse(String(e.record))));
    const events=db.prepare('SELECT event,record FROM event_reader ORDER BY event').all().map(row=>({
      event:String(row.event),...JSON.parse(String(row.record)),
    }));
    const stories=db.prepare('SELECT event,chapter,tags,search,place,reports FROM story ORDER BY ordinal').all().map(row=>({
      event:String(row.event),chapter:String(row.chapter),tags:JSON.parse(String(row.tags)),
      search:String(row.search),...row.place!==null&&{place:JSON.parse(String(row.place))},reports:JSON.parse(String(row.reports)),
    }));
    const witnesses = records.flatMap(r=>'witness' in r ? [r.witness] : []);
    const metadata=JSON.parse(String(db.prepare('SELECT header FROM metadata').get()?.header));
    const pages=db.prepare('SELECT * FROM mushaf_page ORDER BY page').all().map(row=>{
      const page=JSON.parse(String(row.record));
      if(page.page!==row.page)throw Error('invalid mushaf page');
      return page;
    });
    if(metadata.mushaf)metadata.mushaf.pages=pages;
    else if(pages.length)throw Error('unexpected mushaf');
    const verses=new Map(db.prepare('SELECT * FROM ayah').all().map(row=>[row.ref,row]));
    if(metadata.mushaf)for(const {payload,id} of witnesses)if('address' in payload){
      const verse=verses.get(id);
      if(verse?.address!==payload.address||verse?.page!==payload.start.page||
          verse?.surah+':'+verse?.verse!==payload.address)throw Error('wrong verse address');
      verses.delete(id);
    }
    if(verses.size)throw Error('extra verse address');
    const chapters=readKitabs(db);
    reportIndexes(db,chapters,witnesses,false);
    const entry=db.prepare('SELECT * FROM dictionary_entry WHERE ref=?');
    const root=db.prepare('SELECT ref FROM dictionary_root WHERE book=? AND root=?');
    let entries=0,roots=0;
    for(const witness of witnesses){
      const rows=dictionaryRows(witness);
      if(!rows)continue;
      entries++;
      if(canonical(Object.values(entry.get(witness.id)??{}))!==canonical(rows.entry))throw Error('invalid dictionary entry');
      for(const [book,key,ref] of rows.roots){
        roots++;
        if(root.get(book,key)?.ref!==ref)throw Error('invalid dictionary root');
      }
    }
    if(db.prepare('SELECT count(*) AS n FROM dictionary_entry').get()?.n!==entries ||
       db.prepare('SELECT count(*) AS n FROM dictionary_root').get()?.n!==roots)throw Error('unexpected dictionary rows');
    return {
      ...(chapters.length && {chapters}),
      ...(events.length && {events}),
      ...(stories.length && {stories}),
      ...(witnesses.length && {witnesses}),
      ...metadata,
      entities:db.prepare('SELECT id, kind FROM entity ORDER BY id').all().map(e=>({
        ...e,attestations:refs('subject',String(e.id)),facts:facts('subject',String(e.id)),
      })),
      relations:db.prepare('SELECT * FROM relation ORDER BY id').all().map(r=>({
        id:r.id,kind:r.kind,source:r.source,target:r.target,evidence:refs('edge',String(r.id)),qualifiers:facts('edge',String(r.id)),
      })),
      evidence:records.filter(r=>!('witness' in r)),
    };
  } finally { db.close(); }
}
