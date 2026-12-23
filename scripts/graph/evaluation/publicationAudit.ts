import { readFileSync,readdirSync,writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { checkApproval,type HistoryBatch } from '../../../src/lib/history/batchSchema';
import { loadReviews } from '../../../src/lib/model/review';
import { select,type Policy } from '../../../src/lib/knowledge/publication';
import { openPackage,type Graph } from '../assembly/package';
import { jsonWriter } from '../writers/json';

type Row={scope:string;family:string;item:string;change:string;edges:string[]};

function counts(labels:string[]){
  return Object.fromEntries([...Map.groupBy(labels,label=>label)].map(([key,group])=>[key,group.length]));
}

export function auditPublication(graph:Graph,policy:Policy,rows:Row[]){
  if(graph.target!=='research'||policy.target!=='prod')throw Error('expected research graph and production policy');
  const records=graph.evidence.map(r=>r.evidence);
  const {selected,excluded}=select(records,policy);
  const preview=select(records,{...policy,target:'preview'});
  const visible=new Set(preview.selected.map(r=>r.evidence.id));
  const reasons=new Map<string,string>(excluded.map(r=>[r.id,r.reason]));
  for(const {evidence} of selected)reasons.set(evidence.id,'selected');
  for(const witness of graph.witnesses??[])reasons.set(witness.id,'research witness');
  const support=(id:string)=>{
    const reason=reasons.get(id);
    if(!reason)throw Error('unknown supporting evidence '+id);
    return {id,reason};
  };
  const relations=new Map(graph.relations.map(r=>[r.id,r]));
  const links=rows.filter(r=>r.scope==='Main links').map(({family,item,change,edges})=>{
    const paths=edges.map(id=>{
      const edge=relations.get(id);
      if(!edge)throw Error('unknown dashboard relation '+id);
      const refs=new Set([...edge.evidence,...edge.qualifiers.flatMap(f=>f.evidence)]);
      return {id,support:[...refs].map(support)};
    });
    if(!paths.length&&change!=='correction')throw Error('unaccounted dashboard link '+item);
    const reasons=new Set(paths.flatMap(p=>p.support.map(s=>s.reason)));
    const status=!paths.length?'correction':paths.some(p=>p.support.every(s=>s.reason==='selected'))?
      'direct evidence selected':reasons.has('research witness')?
        (reasons.size===1?'research witnesses only':'mixed support'):'assertion held';
    return {family,item,change,status,paths};
  });
  const assertions=graph.evidence.map(({evidence,hash})=>({
    ...support(evidence.id),previewSelected:visible.has(evidence.id),revision:hash,status:evidence.assertion.status,predicate:evidence.assertion.predicate,
  }));
  const summary={
    assertions:counts(assertions.map(a=>a.status)),decisions:counts(assertions.map(a=>a.reason)),
    previewSelected:visible.size,prodSelected:selected.length,witnesses:graph.witnesses?.length??0,links:counts(links.map(l=>l.status)),
  };
  return {summary,assertions,links};
}

function previousDecisions(){
  const root='data/history/batches';
  const batches=readdirSync(root,{withFileTypes:true}).filter(d=>d.isDirectory()).map(d=>{
    const batch:HistoryBatch=JSON.parse(readFileSync(join(root,d.name,'batch.json'),'utf8'));
    return {slug:batch.slug,...checkApproval(batch),reviews:counts(batch.claims.map(c=>c.reviewStatus??'NOT_REVIEWED'))};
  });
  return {batches,summary:{batches:batches.length,current:batches.filter(b=>b.approved).length,
    reviewedClaims:batches.reduce((sum,b)=>sum+(b.reviews.REVIEWED??0),0),modelReviews:loadReviews('.').length}};
}

if(process.argv[1]?.endsWith('/publicationAudit.ts')){
  const root='.cache/graph/evaluation';
  const dashboard=JSON.parse(readFileSync(join(root,'pages-coverage.json'),'utf8'));
  const {graph,build}=openPackage('.cache/graph/research/pages',jsonWriter,'research');
  if(dashboard.reuse!==build)throw Error('dashboard build mismatch');
  const file=process.argv[2];
  const policy:Policy=file?JSON.parse(readFileSync(file,'utf8')):{target:'prod',publications:[],reviews:[]};
  const result=auditPublication(graph,policy,dashboard.rows);
  const previous=previousDecisions();
  const report={main:dashboard.main,build,policy:file??'no carryover',previous,...result};
  writeFileSync(join(root,'publication-audit.json'),JSON.stringify(report,null,2)+'\n');
  console.log({build,policy:report.policy,previous:previous.summary,...result.summary});
}
