import { deepStrictEqual as equal,ok } from 'node:assert';
import { mkdirSync,mkdtempSync,statSync,writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { canonical,digest,type Graph } from '../assembly/records';
import { openPackage } from '../assembly/package';
import { jsonWriter } from '../writers/json';
import { sqliteWriter } from '../writers/sqlite';
import { previewDecisions,readerSelection,previewSubset } from '../assembly/readerSelection';
import { findStories } from './storyReader';
import { historyReader } from './historyReader';

type Selection=ReturnType<typeof readerSelection>;

async function roundTrip(dir:string,graph:Graph){
  const {entities,relations,evidence,...header}=graph;
  const hash=digest(canonical(graph));
  await sqliteWriter.write(dir,header,hash,[{kind:'entities',records:entities},{kind:'relations',records:relations},{kind:'evidence',records:evidence}]);
  const reopened=sqliteWriter.read(dir,hash);
  equal(digest(canonical(reopened)),hash);
  return {hash,bytes:statSync(join(dir,'content.sqlite')).size};
}

function indexes(dir:string,subset:Graph,result:Selection){
  const path=join(dir,'content.sqlite');
  const tables={
    recite:result.pools.recite.map((n,i)=>[String(i),n] as const),
    chapter:Object.entries(result.pools.sahihKitab).flatMap(([book,rows])=>rows.map(row=>[book+'/'+row[0]+'/'+row[1],row] as const)),
    directory:result.lineage.biographies.map(p=>[p.id,p] as const),
    timeline:result.history.reader.timeline.map(t=>[t.event,t] as const),
    feed:result.stories.reader.feed.map(f=>[f.event,f] as const),
    kunya:result.names.kunya.map(r=>[r.ref,r] as const),
    laqab:result.names.laqab.map(r=>[r.ref,r] as const),
    chain:result.chain.map(r=>[JSON.stringify([r.entry,r.id,r.at]),r] as const),
    quran:Object.entries(result.quran??{}),
    lexicon:Object.entries(result.lexicon??{}),
    nasabFill:result.lineage.nasabFill.map(id=>[id,id] as const),
    nasabFathers:result.lineage.nasabFathers.map(f=>[f.bare,f] as const),
    fatherKeys:Object.entries(result.lineage.fatherKeys),
    praise:result.praise.map(q=>[q.key,q] as const),
    quiz:result.quiz.map(q=>[q.key,q] as const),
    virtues:result.virtues.rows.map(v=>[v.id,v] as const),
  };
  const writer=new DatabaseSync(path);
  try{
    writer.exec('BEGIN; CREATE TABLE rehearsal(kind TEXT, position INTEGER, id TEXT, record TEXT NOT NULL, PRIMARY KEY(kind,id), UNIQUE(kind,position)) STRICT');
    const insert=writer.prepare('INSERT INTO rehearsal VALUES (?,?,?,?)');
    for(const [name,rows] of Object.entries(tables))rows.forEach(([id,row],i)=>insert.run(name,i,id,canonical(row)));
    writer.exec('COMMIT');
  }finally{writer.close();}
  const start=performance.now();
  const db=new DatabaseSync(path,{readOnly:true});
  try{
    const count=db.prepare("SELECT count(*) AS n FROM rehearsal WHERE kind='directory'").get()?.n;
    equal(count,tables.directory.length);
    const opened=performance.now();
    const search=findStories(db,'بدر');
    const searched=performance.now();
    const first=JSON.parse(String(db.prepare("SELECT record FROM rehearsal WHERE kind='quiz' ORDER BY position LIMIT 1").get()?.record));
    const asked=performance.now();
    equal(first.key,result.quiz[0].key);
    equal(search,result.stories.reader.search('بدر'));
    ok(search.length);
    for(const query of ['غزوة بدر','بَدْر','الخندق','عبارة لا تطابق أي قصة'])equal(findStories(db,query),result.stories.reader.search(query));
    const lookup=db.prepare('SELECT id,record FROM rehearsal WHERE kind=? ORDER BY position');
    for(const [name,rows] of Object.entries(tables))equal(lookup.all(name).map(r=>[r.id,r.record]),rows.map(([id,row])=>[id,canonical(row)]));
    const reader=historyReader(db);
    const seen=new Map<string,Set<string>>();
    for(const e of subset.entities){
      for(const link of reader.links(e.id)){
        if(!seen.has(link.id))seen.set(link.id,new Set());
        seen.get(link.id)!.add(link.direction);
      }
    }
    for(const r of subset.relations)equal(seen.get(r.id),new Set(['incoming','outgoing']));
    return {counts:Object.fromEntries(Object.entries(tables).map(([name,rows])=>[name,rows.length])),
      hash:digest(canonical(tables)),bytes:statSync(path).size,openMs:opened-start,searchMs:searched-opened,questionMs:asked-searched};
  }finally{db.close();}
}

async function rehearse(){
  const root='.cache/graph/evaluation';
  mkdirSync(root,{recursive:true});
  const dir=mkdtempSync(join(root,'offline-'));
  const {graph,build}=openPackage('.cache/graph/research/pages',jsonWriter,'research');
  const prod=readerSelection(graph,{target:'prod',publications:[],reviews:[]});
  equal(prod.quran,undefined);
  equal(prod.lexicon,undefined);
  for(const size of [prod.pools.recite.length,Object.keys(prod.pools.sahihKitab).length,prod.edges.size,prod.references.destinations.size,prod.stories.books.destinations.size,
    prod.stories.reader.feed.length,prod.history.reader.directory.length,prod.names.kunya.length,prod.names.laqab.length,prod.chain.length,prod.lineage.nasabFill.length,prod.lineage.nasabFathers.length,Object.keys(prod.lineage.fatherKeys).length,prod.praise.length,prod.quiz.length,prod.virtues.rows.length])equal(size,0);
  const policy=previewDecisions(graph);
  const selected=readerSelection(graph,policy);
  const subset=previewSubset(graph,selected);
  equal(subset.entities.map(e=>e.id),graph.entities.map(e=>e.id));
  equal(subset.relations.map(e=>e.id),graph.relations.map(e=>e.id));
  const omitted=graph.entities.flatMap((e,i)=>e.facts.filter(f=>!subset.entities[i].facts.includes(f)));
  const holds=new Set(selected.virtues.held.map(r=>r.id));
  for(const f of omitted)ok(f.predicate==='virtue'&&f.evidence.every(ref=>holds.has(ref)),f.id);
  const heldEdges=graph.relations.filter(e=>!selected.edges.has(e.id));
  const optional=new Set(subset.witnesses.filter(w=>'roots' in w.payload&&w.payload.book==='maqayis').map(w=>w.id));
  const optionalDir=join(dir,'maqayis');
  mkdirSync(optionalDir);
  const download=await roundTrip(optionalDir,{schema:1,target:'preview',projection:'books',
    entities:subset.entities.filter(e=>optional.has(e.attestations[0])),witnesses:subset.witnesses.filter(w=>optional.has(w.id)),relations:[],evidence:[]});
  subset.entities=subset.entities.filter(e=>!optional.has(e.attestations[0]));
  subset.witnesses=subset.witnesses.filter(w=>!optional.has(w.id));
  const base=await roundTrip(dir,subset);
  const result={build,entities:graph.entities.length,omitted:omitted.length,base,download,index:indexes(dir,subset,selected),relations:subset.relations.length,
    moments:subset.events.flatMap(e=>e.moments).length,qualifiers:subset.relations.flatMap(r=>r.qualifiers).length,held:heldEdges.length,referenceEntries:selected.references.destinations.size};
  writeFileSync(join(dir,'report.json'),JSON.stringify({result,heldEdges},null,2)+'\n');
  console.log({dir,...result});
}

if(process.argv[1]?.endsWith('/offline.ts'))void rehearse();
