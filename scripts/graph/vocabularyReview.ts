import { arabicLetter } from '../../src/lib/glossary/schema';
import type { Fact } from '../../src/lib/knowledge/types';
import { execFileSync } from 'node:child_process';
import { readFileSync,renameSync,writeFileSync } from 'node:fs';
import { z } from 'zod';
import { classifications,vocabulary,typeOwners,type Group } from './extraction/vocabulary';
import { valueKey,type Vocabulary } from '../glossary/values';
import { readingOwners } from '../../src/lib/glossary/capabilities';
import { loadGlossary,sourceValues } from '../../src/lib/glossary/registry';
import { canonical,digest,openPackage,type Graph } from './assembly/package';
import { fingerprints,generateGlossary } from '../glossary/generate';
import { jsonWriter } from './writers/json';

const pages='.cache/graph/research/pages';
type Definitions=ReturnType<typeof loadGlossary>;

export function reviewQueue(groups:Group[],values:Vocabulary,entries=loadGlossary()){
  const properties=entries.filter(d=>d.kind==='property').filter(d=>Object.hasOwn(values,d.id));
  const endpoints=new Set(properties.flatMap(readingOwners));
  const {meaning,revisions}=fingerprints([...properties,...entries.filter(d=>endpoints.has(d.id))]);
  const pending=groups.flatMap(({predicate,role,value})=>{
    if(predicate!=='TYPE'||!Object.hasOwn(typeOwners,role))return [];
    const kind=entries.find(d=>d.id===typeOwners[role as keyof typeof typeOwners]);
    if(kind?.kind!=='entity')throw Error('Missing type owner '+role);
    return (kind.pendingTypes??[]).filter(term=>valueKey(role,term)===valueKey(role,value))
      .map(term=>({predicate,role,term,label:kind.types[term]}));
  });
  return {revision:digest(canonical({values,groups,meaning,revisions,pending})),groups,pending};
}

export function vocabularyReview(graph:Graph){
  const values=vocabulary();
  return reviewQueue(classifications(graph,values).groups,values);
}

const approval=z.object({revision:z.string(),approve:z.array(z.object({
  predicate:z.literal('TYPE'),role:z.enum(['action','place']),value:z.string(),label:z.string().trim().regex(arabicLetter).optional()
}).strict()).min(1)}).strict();

export function approveValues(values:Vocabulary,groups:Group[],input:unknown,entries:Definitions){
  const {approve,revision}=approval.parse(input);
  if(reviewQueue(groups,values,entries).revision!==revision)throw Error('stale vocabulary review');
  const updated=structuredClone(entries);
  for(const {predicate,role,value:proposed,label} of approve){
    const kind=updated.find(d=>d.id===typeOwners[role]);
    if(kind?.kind!=='entity')throw Error('Missing type owner '+role);
    const key=valueKey(role,proposed);
    const matches=Object.keys(kind.types).filter(term=>valueKey(role,term)===key);
    if(matches.length>1)throw Error('Ambiguous type '+proposed);
    const value=matches[0]??proposed;
    if(!groups.some(g=>g.predicate===predicate&&g.role===role&&g.value===proposed)||
      (matches.length&&!kind.pendingTypes?.includes(value)))throw Error('unexpected approval '+role+' '+value);
    const existing=Object.hasOwn(kind.types,value)?kind.types[value]:undefined;
    if(existing&&label&&existing!==label)throw Error('Conflicting Arabic label '+value);
    const wording=existing??label;
    if(!wording||!arabicLetter.test(wording))throw Error('Missing Arabic label '+value);
    if(value==='__proto__')throw Error('Invalid type '+value);
    kind.types[value]=wording;
    if(kind.pendingTypes)kind.pendingTypes=kind.pendingTypes.filter(term=>term!==value);
  }
  sourceValues(updated);
  return updated;
}

export function checkReplay(before:Graph,after:Graph,approved:Group[]){
  const evidence=new Map(after.evidence.map(row=>[row.evidence.id,row.hash]));
  for(const row of before.evidence){
    if(evidence.get(row.evidence.id)!==row.hash)throw Error('Changed or missing evidence '+row.evidence.id);
  }
  const witnesses=new Map(after.witnesses?.map(row=>[row.id,row]));
  const placeApproval=approved.some(group=>group.role==='place');
  for(const {id,hash,payload} of before.witnesses??[]){
    const next=witnesses.get(id);
    if(next?.hash===hash)continue;
    if(placeApproval&&next&&'place' in payload&&'place' in next.payload&&
      digest(canonical({...payload,rules:next.payload.rules}))===next.hash)continue;
    throw Error('Changed or missing witness '+id);
  }
  const nodes=new Map(after.entities.map(e=>[e.id,e]));
  const links=new Map(after.relations.map(r=>[r.id,r]));
  const retained=(before:readonly string[],after:readonly string[])=>before.every(id=>after.includes(id));
  function checkFacts(original:Fact[],current:Fact[]){
    const facts=new Map(current.map(f=>[f.id,f]));
    for(const fact of original){
      const next=facts.get(fact.id);
      if(!next||fact.predicate!==next.predicate||fact.role!==next.role||fact.value!==next.value||
        !retained(fact.evidence,next.evidence))throw Error('Lost fact or evidence '+fact.id);
    }
  }
  for(const r of before.relations){
    const next=links.get(r.id);
    if(!next||next.kind!==r.kind||next.source!==r.source||next.target!==r.target||
      !retained(r.evidence,next.evidence))throw Error('Lost relation or evidence '+r.id);
    checkFacts(r.qualifiers,next.qualifiers);
  }
  for(const entity of before.entities){
    const node=nodes.get(entity.id);
    if(!node||node.kind!==entity.kind||!retained(entity.attestations,node.attestations))
      throw Error('Lost entity or attestation '+entity.id);
    checkFacts(entity.facts,node.facts);
  }
  for(const {predicate,role,value,uses} of approved){
    const key=valueKey(predicate,value);
    for(const {entity,ref} of uses){
      const found=nodes.get(entity)?.facts.some(f=>
        f.predicate===predicate&&f.role===role&&
        valueKey(predicate,String(f.value))===key&&f.evidence.includes(ref));
      if(!found)throw Error('Missing approved reading '+entity+' '+value+' '+ref);
    }
  }
}

export function withRollback(files:string[],update:()=>void){
  const saved=files.map(file=>({file,original:readFileSync(file)}));
  try{
    update();
  }catch(error){
    const failures:unknown[]=[];
    for(const {file,original} of saved){
      try{writeFileSync(file,original);}
      catch(failure){failures.push(failure);}
    }
    if(failures.length)throw new AggregateError([error,...failures],'Vocabulary update and rollback failed');
    throw error;
  }
}

export function applyVocabulary(file:string,base:string,revision:string) {
  if(!file||!/^[0-9a-f]{40}$/.test(base))throw Error('Pass the approvals JSON and baseline commit');
  execFileSync('git',['diff','--quiet',base+'^{commit}','--','data/entities','data/catalog','data/graph','data/works','data/glossary']);
  const {graph}=openPackage(pages,jsonWriter,'research');
  const values=vocabulary();
  const {groups}=classifications(graph,values);
  const input=approval.parse(JSON.parse(readFileSync(file,'utf8')));
  if(input.revision!==revision)throw Error('stale vocabulary review');
  const next=approveValues(values,groups,input,loadGlossary());
  const approved=groups.filter(g=>input.approve.some(a=>a.predicate===g.predicate&&a.role===g.role&&a.value===g.value));
  const path='data/glossary/history/entities.json';
  const entities=next.filter(d=>d.kind==='entity'&&d.domain==='history');
  const rows=JSON.parse(readFileSync(path,'utf8')).map((record:{id:string})=>{
    const entry=entities.find(d=>d.id===record.id);
    if(entry?.kind!=='entity')throw Error('Missing type owner '+record.id);
    return {...record,types:entry.types,pendingTypes:entry.pendingTypes};
  });
  withRollback([path,'shared/graphGlossary.ts','src/lib/glossary/generated.ts',pages+'/current'],()=>{
    const tmp=path+'.'+process.pid;
    writeFileSync(tmp,JSON.stringify(rows,null,2)+'\n',{flag:'wx'});
    renameSync(tmp,path);
    generateGlossary();
    execFileSync(process.execPath,['--max-old-space-size=8192','--import','tsx','scripts/graph/cli.ts','build'],{stdio:'inherit'});
    const build=readFileSync(pages+'/current','utf8');
    checkReplay(graph,jsonWriter.read(pages+'/'+build+'/json',build),approved);
  });
}
