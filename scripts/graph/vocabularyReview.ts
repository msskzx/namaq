import { execFileSync } from 'node:child_process';
import { readFileSync,renameSync,writeFileSync } from 'node:fs';
import { z } from 'zod';
import { classifications,vocabulary,type Group } from './extraction/vocabulary';
import { controlledValues,valueKey,type Vocabulary } from '../glossary/values';
import { loadGlossary,typeOwners,type TypeDefinitions } from '../../src/lib/glossary/registry';
import { canonical,digest,openPackage,type Graph } from './assembly/package';
import { fingerprints } from '../glossary/generate';
import { jsonWriter } from './writers/json';

export function reviewQueue(groups:Group[],values:Vocabulary,entries=loadGlossary()){
  const properties=entries.filter(d=>d.kind==='property').filter(d=>Object.hasOwn(values,d.id));
  const endpoints=new Set(properties.flatMap(d=>d.from));
  const {meaning,revisions}=fingerprints([...properties,...entries.filter(d=>endpoints.has(d.id))]);
  return {revision:digest(canonical({values,groups,meaning,revisions})),groups};
}

export function vocabularyReview(graph:Graph){
  const values=vocabulary();
  return reviewQueue(classifications(graph,values).groups,values);
}

const approval=z.object({revision:z.string(),approve:z.array(z.object({
  predicate:z.enum(['event.type','place.type']),value:z.string(),label:z.string().trim().regex(/\p{Script=Arabic}/u).optional()
}).strict()).min(1)}).strict();

export function approveValues(values:Vocabulary,groups:Group[],input:unknown,definitions:TypeDefinitions){
  const {approve,revision}=approval.parse(input);
  if(reviewQueue(groups,values).revision!==revision)throw Error('stale vocabulary review');
  const next=structuredClone(values);
  const updated=structuredClone(definitions);
  for(const {predicate,value:proposed,label} of approve){
    const kind=updated.kinds[typeOwners[predicate]];
    const key=valueKey(predicate,proposed);
    const value=Object.keys(kind.types).find(term=>valueKey(predicate,term)===key)??proposed;
    if(!groups.some(g=>g.predicate===predicate&&g.value===proposed)||next[predicate].includes(value))
      throw Error('unexpected approval '+predicate+' '+value);
    const existing=Object.hasOwn(kind.types,value)?kind.types[value]:undefined;
    if(existing&&label&&existing!==label)throw Error('Conflicting Arabic label '+value);
    const wording=existing??label;
    if(!wording||!/\p{Script=Arabic}/u.test(wording))throw Error('Missing Arabic label '+value);
    if(value==='__proto__')throw Error('Invalid type '+value);
    kind.types[value]=wording;
    if(kind.graphOnly)kind.graphOnly=kind.graphOnly.filter(term=>term!==value);
    next[predicate].push(value);
    next[predicate].sort();
  }
  controlledValues(loadGlossary(),next);
  return updated;
}

export function applyVocabulary(file:string,base:string,revision:string) {
  if(!file||!/^[0-9a-f]{40}$/.test(base))throw Error('Pass the approvals JSON and baseline commit');
  const {graph}=openPackage('.cache/graph/research/pages',jsonWriter,'research');
  const values=vocabulary();
  const {groups}=classifications(graph,values);
  if (reviewQueue(groups,values).revision!==revision) throw Error('stale vocabulary review');
  const path='data/glossary/graph.json';
  const definitions=JSON.parse(readFileSync(path,'utf8'));
  const next=approveValues(values,groups,JSON.parse(readFileSync(file,'utf8')),definitions);
  const sections=Object.entries(next).map(([section,entries])=>{
    const rows=Object.entries(entries).map(([key,value])=>'    '+JSON.stringify(key)+': '+JSON.stringify(value));
    return '  '+JSON.stringify(section)+': {\n'+rows.join(',\n')+'\n  }';
  });
  const tmp=path+'.'+process.pid;
  writeFileSync(tmp,'{\n'+sections.join(',\n')+'\n}\n',{flag:'wx'});
  renameSync(tmp,path);
  const run=(...args:string[])=>execFileSync(process.execPath,['--max-old-space-size=8192','--import','tsx',...args],{stdio:'inherit'});
  run('scripts/graph/cli.ts','glossary','--generate');
  run('scripts/graph/cli.ts','build');
  run('scripts/graph/cli.ts','coverage',base,readFileSync('.cache/graph/research/pages/current','utf8').trim());
}
