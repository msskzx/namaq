import { reportId, keyOf } from '../../../src/lib/knowledge/evidence';
import { selectRevisions,type Policy } from '../../../src/lib/knowledge/publication';
import type { storyPublication } from './storyPublication';
import { canonical,digest,type Graph } from './records';

export function eventPublication(graph:Graph,stories:ReturnType<typeof storyPublication>,people:ReadonlySet<string>,
  claims:ReadonlySet<string>,policy:Policy){
  if(graph.target!=='research'||stories.target!==policy.target)throw Error('event target mismatch');
  const books=stories.books.destinations;
  const selected=new Set(stories.reader.stories.map(s=>s.event));
  const reports=new Set(stories.reader.stories.flatMap(s=>s.reports.map(r=>r.witness)));
  const indexed=new Set(graph.stories?.map(s=>s.event));
  const witnesses=(graph.witnesses??[]).filter(({payload:p})=>'paragraphs' in p||'passages' in p||
    'predicate' in p&&'report' in p&&'event' in p);
  const {selected:readings,excluded}=selectRevisions(witnesses,policy,w=>{
    if(digest(canonical(w.payload))!==w.hash)throw Error('changed event support '+w.id);
    return w;
  });
  const supports=new Set<string>();
  for(const {record:{id,payload:p}} of readings){
    if('predicate' in p&&'report' in p&&'event' in p){
      const source=books.get(p.report)?.payload;
      if(!source||!('hadith' in source)||source.source.hash!==p.sourceHash||
        source.hadith.routes[p.route]?.text.slice(p.start,p.end)!==p.quote)continue;
    }
    if('passages' in p&&p.source.startsWith('hadith:')){
      const [,book,n]=p.source.split(':');
      if(n==='chapter'?stories.books.excluded.length>0:!books.has(reportId(book,n)))continue;
    }
    supports.add(id);
  }
  const available=(id:string)=>supports.has(id)||claims.has(id)||reports.has(id);
  const events=new Map(graph.entities.flatMap(e=>{
    if(e.kind!=='EVENT'||indexed.has(e.id)&&!selected.has(e.id)||!e.attestations.some(available))return [];
    return [[e.id,e.facts.filter(f=>f.evidence.every(available))]] as const;
  }));
  const endpoint=(id:string)=>people.has(id)||events.has(id)||books.has(id);
  const links=graph.relations.filter(r=>endpoint(r.source)&&endpoint(r.target)&&(events.has(r.source)||events.has(r.target))&&
    r.evidence.every(available)&&r.evidence.some(id=>claims.has(id)||supports.has(id))&&
    r.qualifiers.every(q=>q.evidence.every(available)));
  const moments=(graph.events??[]).flatMap(({event,moments})=>moments.flatMap(moment=>{
    if(!moment.people.every(id=>people.has(id)))return [];
    return [{id:keyOf('battle-moment',event,moment.id),hash:digest(canonical({event,moment})),event,moment}];
  }));
  const chosen=selectRevisions(moments.filter(m=>events.has(m.event)),policy,m=>m);
  return {events,links,supports,excluded:[...excluded,...chosen.excluded],
    moments:Map.groupBy(chosen.selected.map(r=>r.record),r=>r.event),
    revisions:[...witnesses,...moments].map(({id,hash})=>({record:id,revision:hash}))};
}
