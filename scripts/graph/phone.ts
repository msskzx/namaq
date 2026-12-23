import {tarjamaOf} from '../../src/lib/model/tarjama';
import {siyarPages} from '../../src/lib/model/siyarPages';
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
import {openPackage} from './assembly/package';
import {canonical,digest,type Graph} from './assembly/records';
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
  for(const edge of graph.relations)for(const ref of edge.evidence)add(ref,edge.from,edge.to);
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

async function buildPhone(){
  const {graph,build}=openPackage('.cache/graph/research/pages',jsonWriter,'research');
  const selection=readerSelection(graph,previewDecisions(graph));
  const subset=previewSubset(graph,selection);
  const people=new Set(subset.entities.filter(e=>e.kind==='PERSON').map(e=>e.id));
  const relations=subset.relations.filter(r=>people.has(r.from)&&['CHILD_OF','SIBLING_OF','MARRIED','COMPANION_OF','PATERNAL_COUSIN','PARTICIPATED_IN','ABSENT_FROM','REVEALED_ABOUT','ABOUT_AYAH'].includes(r.kind));
  const targets=new Set(relations.map(r=>r.to));
  const entities=subset.entities.filter(e=>people.has(e.id)||targets.has(e.id)).map(e=>people.has(e.id)?e:{...e,facts:[]});
  const refs=new Set([...entities.flatMap(e=>[...e.attestations,...e.facts.flatMap(f=>f.evidence)]),...relations.flatMap(r=>[...r.evidence,...r.qualifiers.flatMap(q=>q.evidence)])]);
  const evidence=subset.evidence.filter(row=>refs.has(row.evidence.id));
  const witnesses=subset.witnesses.filter(w=>refs.has(w.id));
  const {schema,projection,target}=subset;
  const header={schema,projection,target,witnesses};
  const selected={...header,entities,relations,evidence};
  const profiles=await presentation(selected,selection);
  const edition=siyarPages();
  const readings=profiles.map(p=>[keyOf('PERSON',p.slug),tarjamaOf(p,edition)] as const);
  const root='.cache/graph/phone';
  mkdirSync(root,{recursive:true});
  const dir=mkdtempSync(join(root,'build-'));
  try{
    await sqliteWriter.write(dir,header,digest(canonical({build,profiles,readings})),[{kind:'entities',records:entities},{kind:'relations',records:relations},{kind:'evidence',records:evidence}]);
    const path=join(dir,'content.sqlite');
    const db=new DatabaseSync(path);
    try{
      db.exec('BEGIN; ALTER TABLE entity ADD COLUMN siyar TEXT CHECK(siyar IS NULL OR json_valid(siyar))');
      const insert=db.prepare('UPDATE entity SET siyar=? WHERE id=?');
      for(const [id,entry] of readings)if(entry&&insert.run(JSON.stringify(entry),id).changes!==1)throw Error('missing book entry '+id);
      db.exec('COMMIT');
      await phoneBiographies(db,profiles);
    }finally{db.close();}
    renameSync(path,join(root,'namaq.db'));
    console.log({target,build,profiles:profiles.length,relations:relations.length});
  }finally{rmSync(dir,{recursive:true,force:true});}
}
void buildPhone();
