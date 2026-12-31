import { filterSupport } from './relations';
import { keyOf } from '../../../src/lib/knowledge/evidence';
import { selectRevisions,type Policy } from '../../../src/lib/knowledge/publication';
import type { storyPublication } from './storyPublication';
import { canonical,digest,type Graph } from './records';

export function reportLinks(graph:Graph,stories:ReturnType<typeof storyPublication>,visible:ReadonlySet<string>,policy:Policy){
  if(graph.target!=='research'||stories.target!==policy.target)throw Error('report target mismatch');
  const active=new Map(stories.reader.stories.map(s=>[s.event,new Set(s.reports.map(r=>r.witness))]));
  const roles=Map.groupBy((graph.witnesses??[]).flatMap(({id,payload,hash})=>
    'story' in payload&&'person' in payload&&('action' in payload||'turn' in payload)?[{id,payload,hash}]:[]),r=>r.payload.story);
  const candidates=(graph.witnesses??[]).flatMap(({id,hash,payload:p})=>{
    if(!('origin' in p)||p.origin!=='catalog'||'pages' in p||!active.has(p.event)||active.get(p.event)?.has(id))return [];
    const book=stories.books.destinations.get(p.report);
    if(!book||!('hadith' in book.payload)||book.payload.source.hash!==p.sourceHash||
      book.payload.hadith.routes[p.route]?.text.slice(p.start,p.end)!==p.quote||digest(canonical(p))!==hash)return [];
    const proof=new Set([id]);
    for(const role of roles.get(p.id)??[]){
      const detail=role.payload;
      if(!visible.has(detail.person)||digest(canonical(detail))!==role.hash)return [];
      if('turn' in detail){
        const turn=p.moments[detail.moment]?.turns?.[detail.turn];
        if(!turn?.speaker?.person||keyOf('PERSON',turn.speaker.person)!==detail.person)return [];
      }else if(detail.start<p.start||detail.end>p.end||detail.start>=detail.end||detail.identity&&!visible.has(detail.identity))return [];
      proof.add(role.id);
    }
    const edges=filterSupport(graph.relations.filter(r=>
      (r.target===p.report||r.target===p.event)&&(r.source===p.event||visible.has(r.source))),ref=>proof.has(ref));
    if(!edges.some(r=>r.kind==='TOLD_IN'&&r.source===p.event&&r.target===p.report))return [];
    return [{id:keyOf('report-links',id),hash:digest(canonical({hash,book:book.hash,edges,roles:roles.get(p.id)})),edges,witness:id}];
  });
  const {selected,excluded}=selectRevisions(candidates,policy,r=>r);
  return {revisions:candidates.map(c=>({record:c.id,revision:c.hash})),excluded,
    edges:selected.flatMap(r=>r.record.edges),reports:selected.map(r=>r.record.witness)};
}
