import { arabicLetter } from '../../src/lib/glossary/schema';
import type { Fact } from '../../src/lib/knowledge/types';
import { graphFact } from '../../shared/graphGlossary';
import { execFileSync } from 'node:child_process';
import { readFileSync,renameSync,writeFileSync } from 'node:fs';
import { z } from 'zod';
import { classifications,vocabulary,type Group } from './extraction/vocabulary';
import { controlledValues,valueKey,type Vocabulary } from '../glossary/values';
import { loadGlossary,typeOwners,type TypeDefinitions } from '../../src/lib/glossary/registry';
import { canonical,digest,openPackage,type Graph } from './assembly/package';
import { fingerprints,generateGlossary } from '../glossary/generate';
import { jsonWriter } from './writers/json';

const path='data/glossary/graph.json';
const pages='.cache/graph/research/pages';
type ReviewDefinitions=TypeDefinitions & {source:Record<string,ReturnType<typeof graphFact>>};
const definitions=():ReviewDefinitions=>JSON.parse(readFileSync(path,'utf8'));

export function reviewQueue(groups:Group[],values:Vocabulary,entries=loadGlossary(),graph=definitions()){
  const properties=entries.filter(d=>d.kind==='property').filter(d=>Object.hasOwn(values,d.id));
  const endpoints=new Set(properties.flatMap(d=>d.from));
  const {meaning,revisions}=fingerprints([...properties,...entries.filter(d=>endpoints.has(d.id))]);
  const pending=groups.flatMap(({predicate,value})=>{
    if(predicate!=='event.type'&&predicate!=='place.type')return [];
    const {types,graphOnly=[]}=graph.kinds[typeOwners[predicate]];
    return graphOnly.filter(term=>valueKey(predicate,term)===valueKey(predicate,value))
      .map(term=>({predicate,term,label:types[term]}));
  });
  const projections=Object.fromEntries(groups.map(({predicate})=>[predicate,graph.source[predicate]]));
  return {revision:digest(canonical({values,groups,meaning,revisions,pending,projections})),groups,pending};
}

export function vocabularyReview(graph:Graph){
  const values=vocabulary();
  return reviewQueue(classifications(graph,values).groups,values);
}

const approval=z.object({revision:z.string(),approve:z.array(z.object({
  predicate:z.enum(['event.type','place.type']),value:z.string(),label:z.string().trim().regex(arabicLetter).optional()
}).strict()).min(1)}).strict();

export function approveValues(values:Vocabulary,groups:Group[],input:unknown,definitions:ReviewDefinitions){
  return approvedDefinitions(values,groups,approval.parse(input),definitions);
}

function approvedDefinitions(values:Vocabulary,groups:Group[],{approve,revision}:z.infer<typeof approval>,definitions:ReviewDefinitions){
  if(reviewQueue(groups,values,loadGlossary(),definitions).revision!==revision)throw Error('stale vocabulary review');
  const next=structuredClone(values);
  const updated=structuredClone(definitions);
  for(const {predicate,value:proposed,label} of approve){
    const kind=updated.kinds[typeOwners[predicate]];
    const key=valueKey(predicate,proposed);
    const matches=Object.keys(kind.types).filter(term=>valueKey(predicate,term)===key);
    if(matches.length>1)throw Error('Ambiguous type '+proposed);
    const value=matches[0]??proposed;
    if(!groups.some(g=>g.predicate===predicate&&g.value===proposed)||next[predicate].includes(value))
      throw Error('unexpected approval '+predicate+' '+value);
    const existing=Object.hasOwn(kind.types,value)?kind.types[value]:undefined;
    if(existing&&label&&existing!==label)throw Error('Conflicting Arabic label '+value);
    const wording=existing??label;
    if(!wording||!arabicLetter.test(wording))throw Error('Missing Arabic label '+value);
    if(value==='__proto__')throw Error('Invalid type '+value);
    kind.types[value]=wording;
    if(kind.graphOnly)kind.graphOnly=kind.graphOnly.filter(term=>term!==value);
    next[predicate].push(value);
    next[predicate].sort();
  }
  controlledValues(loadGlossary(),next);
  return updated;
}

export function checkReplay(before:Graph,after:Graph,approved:Group[]){
  const evidence=new Map(after.evidence.map(row=>[row.evidence.id,row.hash]));
  for(const row of before.evidence){
    if(evidence.get(row.evidence.id)!==row.hash)throw Error('Changed or missing evidence '+row.evidence.id);
  }
  const witnesses=new Map(after.witnesses?.map(row=>[row.id,row]));
  const placeApproval=approved.some(group=>group.predicate==='place.type');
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
    if(!next||next.kind!==r.kind||next.from!==r.from||next.to!==r.to||
      !retained(r.evidence,next.evidence))throw Error('Lost relation or evidence '+r.id);
    checkFacts(r.qualifiers,next.qualifiers);
  }
  for(const entity of before.entities){
    const node=nodes.get(entity.id);
    if(!node||node.kind!==entity.kind||!retained(entity.attestations,node.attestations))
      throw Error('Lost entity or attestation '+entity.id);
    checkFacts(entity.facts,node.facts);
  }
  for(const {predicate,value,uses} of approved){
    const projected=graphFact(predicate);
    const key=valueKey(predicate,value);
    for(const {entity,ref} of uses){
      const found=nodes.get(entity)?.facts.some(f=>
        f.predicate===projected.predicate&&f.role===projected.role&&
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
  const next=approvedDefinitions(values,groups,input,definitions());
  const approved=groups.filter(g=>input.approve.some(a=>a.predicate===g.predicate&&a.value===g.value));
  const sections=Object.entries(next).map(([section,entries])=>{
    const rows=Object.entries(entries).map(([key,value])=>'    '+JSON.stringify(key)+': '+JSON.stringify(value));
    return '  '+JSON.stringify(section)+': {\n'+rows.join(',\n')+'\n  }';
  });
  withRollback([path,'shared/graphGlossary.ts','src/lib/glossary/generated.ts',pages+'/current'],()=>{
    const tmp=path+'.'+process.pid;
    writeFileSync(tmp,'{\n'+sections.join(',\n')+'\n}\n',{flag:'wx'});
    renameSync(tmp,path);
    generateGlossary();
    execFileSync(process.execPath,['--max-old-space-size=8192','--import','tsx','scripts/graph/cli.ts','build'],{stdio:'inherit'});
    const build=readFileSync(pages+'/current','utf8');
    checkReplay(graph,jsonWriter.read(pages+'/'+build+'/json',build),approved);
  });
}
