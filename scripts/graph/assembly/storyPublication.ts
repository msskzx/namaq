import { hasFormat } from './projection';
import { storyMatch } from '../../../shared/stories/storyMatch';
import { bookPublication } from './bookPublication';
import { holdsTerms } from '../../../shared/quran/searchAll';
import { keyOf } from '../../../src/lib/knowledge/evidence';
import { selectRevisions,type Policy } from '../../../src/lib/knowledge/publication';
import { canonical,digest,type Graph } from './records';
import type { StoryIndex } from './stories';

export function storyPublication(graph:Graph,policy:Policy){
  if(graph.target!=='research'||!graph.stories)throw Error('expected research stories');
  const witnesses=new Map(graph.witnesses?.map(w=>[w.id,w]));
  const entities=new Map(graph.entities.map(e=>[e.id,e]));
  const edges=new Map(graph.relations.filter(r=>r.kind==='TOLD_IN').map(r=>[keyOf(r.source,r.target),r]));
  const missing:{event:string;witness:string}[]=[];
  function verified(id:string){
    const w=witnesses.get(id);
    if(w&&digest(canonical(w.payload))!==w.hash)throw Error('invalid witness '+id);
    return w;
  }
  function resolve(event:string,{witness,moments}:StoryIndex[number]['reports'][number]){
    const reading=verified(witness);
    const p=reading?.payload;
    const entity=entities.get(event);
    if(!reading||!p||!('origin' in p)||p.origin!=='catalog'||p.event!==event||
      entity?.kind!=='EVENT'||!entity.attestations.includes(witness))return;
    const spans=moments.map(({id,title,start,end},i)=>{
      if(p.moments[i]?.start!==start||p.moments[i].end!==end)throw Error('invalid span '+id);
      return {id,title,start,end,text:p.quote.slice(start-p.start,end-p.start)};
    });
    if(!spans.length||spans.length!==p.moments.length)throw Error('incomplete report '+witness);
    const report={witness,name:p.name,report:p.report,route:p.route,chainText:p.chainText,moments:spans};
    if('pages' in p)return {report:{...report,source:p.source,grading:p.grading},support:[reading.hash]};
    const endpoint=entities.get(p.report);
    const book=verified(keyOf('canonical',p.report));
    const edge=edges.get(keyOf(event,p.report));
    if(!book||!endpoint||!hasFormat(endpoint,'HADITH')||!endpoint.attestations.includes(book.id)||!edge?.evidence.length||edge.qualifiers.length)return;
    const source=book.payload;
    if(!('hadith' in source)||source.id!==p.report||source.source.hash!==p.sourceHash||
      source.hadith.routes[p.route]?.text.slice(p.start,p.end)!==p.quote)return;
    const refs=edge.evidence.filter(id=>id===witness).map(id=>verified(id)?.hash);
    if(!refs.length||refs.includes(undefined))return;
    return {report:{...report,source:{edition:source.edition,number:source.hadith.n,pages:source.hadith.routes[p.route].pages}},
      support:[reading.hash,book.hash,edge.id,...refs],link:{id:edge.id,source:event,target:p.report}};
  }
  const candidates=graph.stories.flatMap(story=>{
    const resolved=story.reports.flatMap(r=>{
      const result=resolve(story.event,r);
      if(result)return [result];
      missing.push({event:story.event,witness:r.witness});
      return [];
    });
    if(!resolved.length||resolved.length!==story.reports.length)return [];
    const id=keyOf('story-publication',story.event);
    const hash=digest(canonical({story,support:resolved.map(r=>r.support)}));
    return [{id,hash,story,reads:resolved.map(r=>r.report),links:resolved.flatMap(r=>r.link?[r.link]:[])}];
  });
  const revisions=candidates.map(({id,hash,story})=>({record:id,revision:hash,event:story.event}));
  const books=bookPublication(graph,policy);
  const {selected,excluded}=selectRevisions(candidates,policy,r=>r);
  const available=selected.filter(({record})=>{
    if(record.links.every(l=>books.destinations.has(l.target)))return true;
    excluded.push({id:record.id,reason:'missing attestation'});
    return false;
  });
  const stories=available.map(({record:{story,reads},review})=>({
    event:story.event,chapter:story.chapter,search:story.search,tags:story.tags,reports:reads,reviewed:!!review,
  }));
  const links=available.flatMap(({record})=>record.links);
  const feed=stories.map(({event,reports})=>({event,witness:reports[0].witness}));
  const sequenceInputs=stories.flatMap(({event,reports:[first]})=>first.moments.length>1?
    [{event,witness:first.witness,moments:first.moments.map(m=>m.id)}]:[]);
  function search(query:string){
    return stories.filter(s=>storyMatch(s.event,s.search,query)).map(({event,reports:[first]})=>({
      event,witness:first.witness,moment:first.moments.find(m=>holdsTerms(m.title,query))?.id,
    }));
  }
  return {target:policy.target,books,revisions,missing,excluded,reader:{stories,feed,sequenceInputs,search,
    byEvent:Map.groupBy(links,l=>l.source),byReport:Map.groupBy(links,l=>l.target)}};
}
