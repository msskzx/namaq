import { execFileSync } from 'node:child_process';
import { readFileSync,renameSync,writeFileSync } from 'node:fs';
import { z } from 'zod';
import { classifications,vocabulary,vocabularyPath,type Vocabulary,type Group } from './extraction/vocabulary';
import { canonical,digest,openPackage,type Graph } from './assembly/package';
import { jsonWriter } from './writers/json';

export function reviewQueue(groups:Group[],values:Vocabulary){
  return {revision:digest(canonical({values,groups})),groups};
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
  return next;
}

if(process.argv[1]?.endsWith('/vocabularyReview.ts')){
  const file=process.argv[2];
  if(!file)throw Error('Pass the approvals JSON exported from the dashboard');
  const {graph}=openPackage('.cache/graph/research/pages',jsonWriter,'research');
  const values=vocabulary();
  const {groups}=classifications(graph,values);
  const next=approveValues(values,groups,JSON.parse(readFileSync(file,'utf8')));
  const tmp=vocabularyPath+'.'+process.pid;
  writeFileSync(tmp,JSON.stringify(next,null,2)+'\n',{flag:'wx'});
  renameSync(tmp,vocabularyPath);
  for(const args of [['scripts/graph/assembly/build.ts'],['scripts/graph/evaluation/coverage.ts']])
    execFileSync(process.execPath,['--max-old-space-size=8192','--import','tsx',...args],{stdio:'inherit'});
}
