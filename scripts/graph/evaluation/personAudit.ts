import { keyOf,resolveEvidence,UnresolvedMention } from '../../../src/lib/knowledge/evidence';
import { loadModel } from '../../../src/lib/model/load';
import { unitLookup } from '../../../src/lib/model/review';
import type { Graph } from '../assembly/records';

export function personAudit(graph:Graph,folders=loadModel('.')){
  const lookup=unitLookup(folders);
  const people=new Set(graph.entities.filter(e=>e.kind==='PERSON').map(e=>e.id));
  const indexed=new Map<string,string[]>();
  for(const {evidence:e} of graph.evidence)for(const m of [e.subject,e.object]){
    const i=m?.identification;
    if(!m||!i?.agent)continue;
    const key=keyOf(m.id,i.id,i.agent,i.status);
    const refs=indexed.get(key)??[];
    refs.push(e.id);
    indexed.set(key,refs);
  }
  return folders.flatMap(f=>f.units.flatMap(u=>u.identifications.flatMap(i=>{
    if(!i.agent||i.status==='REJECTED')return [];
    const unit=u.unit.id,mention=u.mentions.find(m=>m.id===i.mention)!;
    const refs=indexed.get(keyOf(keyOf('mention',unit,i.mention),i.id,i.agent,i.status))??[];
    const assertions=u.assertions.filter(a=>a.subject===i.mention||'object' in a.value&&a.value.object===i.mention);
    const reason=refs.length?'In graph evidence':!assertions.length?'No assertion uses the mention':
      assertions.map(a=>{
        if(a.status==='LEGACY'||a.status==='REJECTED')return a.status+' assertion';
        try{
          resolveEvidence({unit,assertion:a.id,predicate:a.predicate},lookup);
          return 'Outside the graph projection';
        }catch(error){
          if(!(error instanceof UnresolvedMention))throw error;
          return 'Assertion endpoint '+error.reason;
        }
      }).join(', ');
    return [{unit,mention:mention.id,exact:mention.exact,occurrence:mention.occurrence,agent:i.agent,
      identification:i.id,basis:i.basis,status:i.status,represented:people.has(keyOf('PERSON',i.agent)),refs,reason}];
  })));
}
