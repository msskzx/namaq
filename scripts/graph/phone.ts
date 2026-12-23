import {withSahihEdition} from '../../src/lib/catalog/sahihText';
import {sahihVolume} from '../../src/lib/knowledge/domains/hadith';
import {writePools} from './assembly/phonePools';
import {deepStrictEqual as equal} from 'node:assert';
import {tarjamaOf} from '../../src/lib/model/tarjama';
import {siyarPages} from '../../src/lib/model/siyarPages';
import {writeHistory} from './assembly/phoneHistory';
import {writeQuran} from './assembly/phoneQuran';
import {writeHadith} from './assembly/phoneHadith';
import {phoneBiographies} from './phoneBiographies';
import {researchReading,readAnnotations} from './extraction/historyRecovery';
import {mkdirSync,mkdtempSync,renameSync,rmSync} from 'node:fs';
import {join} from 'node:path';
import {DatabaseSync} from 'node:sqlite';
import {loadCatalog} from '../../src/lib/catalog/loadCatalog';
import {loadModel} from '../../src/lib/model/load';
import {joinName} from '../../src/lib/model/name';
import {presentPeople} from '../../src/lib/model/appPeople';
import type {ProfileEntry} from '../../src/lib/model/profile';
import type {PersonTie} from '../../src/lib/model/buildDatabase';
import {keyOf} from '../../src/lib/knowledge/evidence';
import {openPackage,verify} from './assembly/package';
import {enrich} from './assembly/build';
import {buildHistory} from './assembly/core';
import {canonical,digest,ordered,type Graph} from './assembly/records';
import {jsonWriter} from './writers/json';
import {sqliteWriter} from './writers/sqlite';
import {previewSubset,readerSelection,previewDecisions} from './assembly/readerSelection';

const slug=(id:string):string=>JSON.parse(id)[1];

async function presentation(graph:Graph,selection:ReturnType<typeof readerSelection>){
  const {folders}=await researchReading(loadModel('.'),readAnnotations());
  const directory=new Map(selection.history.reader.directory.map(row=>[row.id,row]));
  const claims=new Map(graph.evidence.map(row=>[row.evidence.id,row.evidence]));
  const entries=new Map<string,{subject:string;entry:ProfileEntry}>();
  const ties:PersonTie[]=[];
  function add(ref:string,subject:string,target?:string){
    const record=claims.get(ref);
    if(!record)return;
    const {unit,assertion,subject:owner,citations}=record;
    if(owner.key!==subject)throw Error('wrong owner '+ref);
    const {value,predicate}=assertion;
    if(predicate==='name.full'&&!directory.get(subject)?.accounts.some(a=>a.ref===ref))return;
    const spanIds='spans' in value?value.spans:[];
    const parts=spanIds.map(id=>{
      const quote=citations.find(q=>q.id===keyOf('span',unit.id,id));
      if(!quote)throw Error('missing span '+ref+' '+id);
      return quote.rendered;
    });
    const entry:ProfileEntry={unit:unit.id,assertionId:assertion.id,predicate,parts,
      text:predicate==='name.full'?joinName(parts):parts.join(' '),spanIds,statementIds:assertion.restsOn,
      status:assertion.status,identification:owner.identification?.status??'PROPOSED',origins:[],
      ...'parsed' in value&&{parsed:value.parsed},...'classified' in value&&{classified:value.classified},
      ...target&&{object:slug(target),objectMention:record.object?.mention.exact},
      ...'word' in value&&{word:value.word}};
    entries.set(ref,{subject:slug(subject),entry});
    if(target&&(predicate==='CHILD_OF'||predicate==='MARRIED'||predicate==='PATERNAL_COUSIN'||predicate==='SIBLING_OF')){
      ties.push({unit:unit.id,assertion:assertion.id,predicate,subject:slug(subject),object:slug(target)});
    }
  }
  for(const e of graph.entities)if(e.kind==='PERSON')for(const fact of e.facts)for(const ref of fact.evidence){
    const predicate=claims.get(ref)?.assertion.predicate;
    if(predicate===fact.predicate||predicate==='title'&&fact.predicate==='name.laqab')add(ref,e.id);
  }
  const shown=new Set(['CHILD_OF','SIBLING_OF','MARRIED','COMPANION_OF','PATERNAL_COUSIN','PARTICIPATED_IN','ABSENT_FROM','REVEALED_ABOUT','ABOUT_AYAH']);
  for(const edge of graph.relations)if(shown.has(edge.kind))for(const ref of edge.evidence)add(ref,edge.from,edge.to);
  const order=new Map(folders.flatMap(f=>f.units.flatMap(u=>u.assertions.map(a=>u.unit.id+'#'+a.id))).map((id,i)=>[id,i]));
  ties.sort((a,b)=>order.get(a.unit+'#'+a.assertion)!-order.get(b.unit+'#'+b.assertion)!);
  const profiles=new Map<string,ProfileEntry[]>();
  for(const folder of folders)for(const file of folder.units)for(const assertion of file.assertions){
    const row=entries.get(keyOf('assertion',file.unit.id,assertion.id));
    if(row)profiles.set(row.subject,[...profiles.get(row.subject)??[],row.entry]);
  }
  for(const [id,{accounts}] of directory){
    const rows=profiles.get(slug(id))!;
    const names=accounts.map(a=>entries.get(a.ref)!.entry);
    profiles.set(slug(id),[...names,...rows.filter(e=>e.predicate!=='name.full')]);
  }
  const people=presentPeople(profiles,ties,folders,await loadCatalog());
  if(people.length!==directory.size||people.some(p=>directory.get(keyOf('PERSON',p.slug))?.unit!==p.entry.unit))throw Error('biography selection mismatch');
  return people;
}

async function inputGraph(){
  if(process.argv.includes('--snapshot'))return openPackage('.cache/graph/research/pages',jsonWriter,'research');
  const graph=ordered(enrich(await buildHistory(),true));
  verify(graph,graph);
  return {graph,build:digest(canonical(graph))};
}

async function buildPhone(){
  const {graph,build}=await inputGraph();
  const selection=readerSelection(graph,previewDecisions(graph));
  const subset=previewSubset(graph,selection);
  const {entities,relations,evidence,...header}=subset;
  equal(entities.map(e=>e.id),graph.entities.map(e=>e.id));
  equal(relations.map(e=>e.id),graph.relations.map(e=>e.id));
  const profiles=await presentation(subset,selection);
  const edition=siyarPages();
  const readings=profiles.map(p=>[keyOf('PERSON',p.slug),tarjamaOf(p,edition)] as const);
  const root='.cache/graph/phone';
  mkdirSync(root,{recursive:true});
  const dir=mkdtempSync(join(root,'build-'));
  try{
    const fingerprint=digest(canonical({build,profiles,readings}));
    await sqliteWriter.write(dir,header,fingerprint,[{kind:'entities',records:entities},{kind:'relations',records:relations},{kind:'evidence',records:evidence}]);
    equal(digest(canonical(sqliteWriter.read(dir,fingerprint))),digest(canonical(subset)));
    const path=join(dir,'content.sqlite');
    const db=new DatabaseSync(path);
    try{
      db.exec('PRAGMA foreign_keys=ON; BEGIN; ALTER TABLE entity ADD COLUMN siyar TEXT CHECK(siyar IS NULL OR json_valid(siyar))');
      const insert=db.prepare('UPDATE entity SET siyar=? WHERE id=?');
      for(const [id,entry] of readings)if(entry&&insert.run(JSON.stringify(entry),id).changes!==1)throw Error('missing book entry '+id);
      db.exec('COMMIT');
      await phoneBiographies(db,profiles);
      db.exec('BEGIN');
      writeQuran(db);
      writeHadith(db);
      await writeHistory(db,subset,selection);
      await writePools(db,selection);
      db.exec('COMMIT');
      equal(db.prepare('PRAGMA foreign_key_check').all(),[]);
      equal(db.prepare('PRAGMA quick_check').get()?.quick_check,'ok');
    }finally{db.close();}
    renameSync(path,join(root,'namaq.db'));
    console.log({target:header.target,build,entities:entities.length,profiles:profiles.length,relations:relations.length});
  }finally{rmSync(dir,{recursive:true,force:true});}
}
void withSahihEdition(name=>sahihVolume(name).data,buildPhone);
