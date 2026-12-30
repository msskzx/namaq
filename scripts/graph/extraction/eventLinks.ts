import { ayahIndex } from '../../../src/lib/knowledge/domains/quran';
import readings from '../../../data/graph/readings/event-readings.json';
import { loadGlossary,readingChecklist } from '../../../src/lib/glossary/registry';
import { keyOf } from '../../../src/lib/knowledge/evidence';
import { sahihVolume } from '../../../src/lib/knowledge/domains/hadith';
import { findHadith } from '../../../shared/sahih';
import { canonical,digest,type Graph } from '../assembly/records';

export type EventSupport={
  id:string;predicate:'TOLD_IN'|'INVOLVED_IN'|'REVEALED_ABOUT';source:string;target:string;
  event:string;report:string;sourceHash:string;route:number;start:number;end:number;quote:string;
  role?:string;range?:[string,string];verseQuote?:string;
};

export function eventLinks(input=readings) {
  if(digest(canonical(input))!=='ae8ad5e5cc40e53a784f1e561cce897df1d319eeea19a57d75e63c17d1fc8f2e') throw Error('unreviewed event readings');
  const verses=ayahIndex();
  const entries=loadGlossary();
  const volume=sahihVolume('bukhari');
  if(input.book!=='bukhari'||input.hash!==volume.hash) throw Error('changed report edition');
  const graph:Graph={schema:1,target:'research',projection:'integrated',entities:[],relations:[],witnesses:[],evidence:[]};
  for(const row of input.events) {
    const hit=findHadith(volume.data,row.n);
    const report=hit&&volume.record(hit);
    const route=report?.hadith.routes[row.route];
    if(![row.from,row.to,row.route,row.n].every(Number.isSafeInteger)||!route||!report||row.from<0||row.to>route.text.length||row.from>=row.to) throw Error('invalid event report');
    const event=keyOf('EVENT',row.event);
    const base={event,report:report.id,route:row.route,sourceHash:volume.hash,start:row.from,end:row.to,quote:route.text.slice(row.from,row.to)};
    function part([start,end]:number[]) {
      if(!Number.isSafeInteger(start)||!Number.isSafeInteger(end)||start<row.from||end>row.to||start>=end) throw Error('invalid evidence selection');
      return route!.text.slice(start,end);
    }
    function add(predicate:EventSupport['predicate'],from:string,to:string,fields:Partial<Pick<EventSupport,'role'|'range'|'verseQuote'>>={}) {
      const {target}=readingChecklist(entries,predicate);
      if(target.kind!=='relation'||target.shape!==(predicate==='REVEALED_ABOUT'?'object':'reading')||!target.source.includes(JSON.parse(from)[0])||!target.target.includes(JSON.parse(to)[0])) throw Error('invalid glossary endpoints');
      const id=keyOf('EVENT_SUPPORT',predicate,from,to,base.report,String(base.route));
      const payload:EventSupport={id,predicate,source:from,target:to,...base,...fields};
      const ref=keyOf('canonical',id);
      graph.witnesses!.push({id:ref,hash:digest(canonical(payload)),payload});
      graph.relations.push({id:keyOf('edge',id),kind:predicate,source:from,target:to,evidence:[ref],qualifiers:[]});
      const entity=graph.entities.find(e=>e.id===event);
      if(!entity) graph.entities.push({id:event,kind:'EVENT',attestations:[ref],facts:[]});
      else entity.attestations=[...entity.attestations,ref];
    }
    add('TOLD_IN',event,report.id);
    for(const r of row.roles) add('INVOLVED_IN',keyOf('PERSON',r.person),event,{role:part(r.span)});
    for(const v of row.verses) {
      const verse=verses.get(v.from);
      if(!verse||v.from!==v.to||digest(verse.text)!==v.verseHash) throw Error('unverified verse range');
      add('REVEALED_ABOUT',keyOf('AYAH',v.from),event,{range:[v.from,v.to],verseQuote:part(v.span)});
    }
  }
  return graph;
}

export function isEventLink(edge: Graph['relations'][number]) {
  return edge.kind==='TOLD_IN'||edge.kind==='INVOLVED_IN'||
    (edge.kind==='REVEALED_ABOUT' && JSON.parse(edge.target)[0]==='EVENT' && edge.evidence.some(id=>id.startsWith('["canonical",')));
}

export function verifyEvents(graph:Graph) {
  const edges=graph.relations.filter(isEventLink);
  const supports=graph.witnesses?.filter(w=>w.payload.id&&JSON.parse(w.payload.id)[0]==='EVENT_SUPPORT')??[];
  if(!edges.length&&!supports.length) return;
  if(graph.target!=='research'||graph.projection!=='integrated') throw Error('research event only');
  const expected=eventLinks();
  const byId=(a:{id:string},b:{id:string})=>a.id.localeCompare(b.id);
  if(canonical(edges.sort(byId))!==canonical(expected.relations.sort(byId))||
    canonical(supports.sort(byId))!==canonical(expected.witnesses!.sort(byId))) throw Error('event evidence mismatch');
}
