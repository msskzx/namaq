import { execFileSync } from 'node:child_process';
import { readFileSync,renameSync,writeFileSync } from 'node:fs';
import { z } from 'zod';
import { classifications,vocabulary,type Group } from './extraction/vocabulary';
import { controlledValues,type Vocabulary } from '../glossary/values';
import { loadGlossary,vocabularyPath } from '../../src/lib/glossary/registry';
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
  predicate:z.string(),value:z.string()
}).strict()).min(1)}).strict();

export function approveValues(values:Vocabulary,groups:Group[],input:unknown){
  const {approve,revision}=approval.parse(input);
  if(reviewQueue(groups,values).revision!==revision)throw Error('stale vocabulary review');
  const next=structuredClone(values);
  for(const {predicate,value} of approve){
    if(!groups.some(g=>g.predicate===predicate&&g.value===value)||next[predicate].includes(value))
      throw Error('unexpected approval '+predicate+' '+value);
    next[predicate].push(value);
    next[predicate].sort();
  }
  return controlledValues(loadGlossary(),next).values;
}

if(process.argv[1]?.endsWith('/vocabularyReview.ts')){
  const [file,base]=process.argv.slice(2);
  if(!file||!/^[0-9a-f]{40}$/.test(base))throw Error('Pass the approvals JSON and baseline commit');
  const {graph}=openPackage('.cache/graph/research/pages',jsonWriter,'research');
  const values=vocabulary();
  const {groups}=classifications(graph,values);
  const next=approveValues(values,groups,JSON.parse(readFileSync(file,'utf8')));
  const tmp=vocabularyPath+'.'+process.pid;
  writeFileSync(tmp,JSON.stringify(next,null,2)+'\n',{flag:'wx'});
  renameSync(tmp,vocabularyPath);
  const run=(...args:string[])=>execFileSync(process.execPath,['--max-old-space-size=8192','--import','tsx',...args],{stdio:'inherit'});
  run('scripts/glossary/generate.ts');
  run('scripts/graph/assembly/build.ts');
  run('scripts/graph/evaluation/coverage.ts',base,readFileSync('.cache/graph/research/pages/current','utf8').trim());
}
