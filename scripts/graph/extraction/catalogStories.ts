import { savedStories } from './savedStories';
import { eventRoles,roleIndex } from './eventRoles';
import { speechTurns } from './speech';
import type { pageSelections } from './pageStories';
import { readFileSync } from 'node:fs';
import { findHadith, type SahihRoute } from '../../../shared/sahih';
import type { CatalogEvent, CatalogReport, CatalogTurn } from '../../../src/lib/catalog/types';
import { loadGlossary, readingChecklist } from '../../../src/lib/glossary/registry';
import { keyOf } from '../../../src/lib/knowledge/evidence';
import { sahihVolume } from '../../../src/lib/knowledge/domains/hadith';
import { canonical,digest,type Graph } from '../assembly/records';

function uniqueSpan(text:string,quote:string) {
  const start=text.indexOf(quote);
  if(!quote.trim()||start<0||text.lastIndexOf(quote)!==start) return;
  return {start,end:start+quote.length};
}

export function locateStory(routes:SahihRoute[],moments:CatalogReport['moments']) {
  if(!moments.length) throw Error('empty story');
  for(const m of moments) {
    if(m.turns&&m.turns.map(t=>t.text).join(' ')!==m.text) throw Error('turns differ from the printed moment');
    for(const turn of m.turns??[]) {
      if(turn.lead&&!turn.text.startsWith(turn.lead)) throw Error('invalid lead');
      if(turn.speaker?.person&&!turn.lead&&!turn.teller&&!turn.witness) throw Error('unattributed speaker');
    }
  }
  const matches=routes.flatMap(({text},route)=>{
    const spans:Array<{start:number;end:number} & Pick<CatalogReport['moments'][number],'people'|'turns'>>=[];
    for(const moment of moments) {
      const span=uniqueSpan(text,moment.text);
      const previous=spans.at(-1);
      if(!span||previous&&(span.start<previous.end||text.slice(previous.end,span.start).trim())) return [];
      spans.push({...span,people:moment.people,turns:moment.turns});
    }
    const start=spans[0].start,end=spans[spans.length-1].end;
    return [{route,start,end,quote:text.slice(start,end),moments:spans}];
  });
  if(matches.length!==1) throw Error('missing or ambiguous report route');
  return matches[0];
}

function pledgeBasis() {
  const path='data/history/sources/siyar-alam-al-nubala-risalah/v1/241.md';
  const text=readFileSync(path,'utf8');
  const end=text.indexOf('أخبرنا الخضر');
  const quote=text.slice(0,end).trim();
  if(end<0||!quote.includes('ليلة العقبة الأولى')||!quote.includes('أخرجاه عن قتيبة، عن الليث، عن يزيد بن أبي حبيب')) throw Error('missing pledge identification');
  return {path,hash:digest(text),quote};
}

function abuDharrReading(text:string) {
  const spans:[number,number,number,string,string][]=[
    [534,543,631,'abu-dharr-al-ghifari','أبو ذر'],
    [1256,1273,1313,'unays-ibn-junadah-al-ghifari','أنيس'],
    [4175,4196,4256,'abu-bakr-as-siddiq','أبو بكر'],
    [4485,4526,4705,'prophet-muhammad','رسول الله ﷺ'],
  ];
  const moments=spans.map(([start,leadEnd,end,person,name])=>{
    const turn:CatalogTurn={text:text.slice(start,end),lead:text.slice(start,leadEnd),speaker:{person,name},
      ...(person==='abu-dharr-al-ghifari'?{teller:true}:{})};
    return {start,end,people:[person],turns:[turn]};
  });
  return {route:0,start:160,end:text.length,quote:text.slice(160),moments};
}

export function storySelections(events:readonly CatalogEvent[]) {
  const books={bukhari:sahihVolume('bukhari'),muslim:sahihVolume('muslim')};
  return events.flatMap(event=>{
    const reports:{source:{slug:string;hadith:number};catalog?:CatalogReport}[]=[];
    for(const catalog of event.reports??[]) {
      if('hadith' in catalog.source) reports.push({source:catalog.source,catalog});
    }
    if(event.slug==='islam-of-abu-dharr') reports.push({source:{slug:'sahih-muslim',hadith:2473}});
    return reports.flatMap(({source,catalog})=>{
      const book=source.slug==='sahih-al-bukhari'?'bukhari':source.slug==='sahih-muslim'?'muslim':undefined;
      if(!book) throw Error('unsupported collection '+source.slug);
      const volume=books[book],hit=findHadith(volume.data,source.hadith),record=hit&&volume.record(hit);
      if(!record||record.hadith.n!==source.hadith) throw Error('unverified story report '+event.slug);
      const manual=!catalog;
      const selected=manual?abuDharrReading(record.hadith.routes[0].text):locateStory(record.hadith.routes,catalog.moments);
      const route=record.hadith.routes[selected.route];
      const verses=(event.ayat??[]).flatMap(v=>v.evidence.flatMap(e=>{
        if(!('hadith' in e)||e.source!==source.slug||e.hadith!==source.hadith) return [];
        const span=uniqueSpan(route.text,e.quote);
        if(!span) throw Error('ambiguous verse evidence '+event.slug);
        return [{...span,quote:e.quote,kind:v.kind,from:v.from,to:v.to,about:v.about,attribution:v.report}];
      }));
      const eventId=keyOf('EVENT',event.slug);
      const basis=event.slug==='first-pledge-of-aqaba'&&book==='bukhari'&&source.hadith===3893?pledgeBasis():undefined;
      return [{id:keyOf('CATALOG_STORY',eventId,record.id),event:eventId,report:record.id,name:event.name,
        origin:'catalog' as const,sourceHash:volume.hash,...selected,verses,basis,
        chainText:manual?route.text.slice(0,185):catalog.isnad,manual}];
    });
  }).sort((a,b)=>a.id.localeCompare(b.id,'en'));
}

export type CatalogStory=ReturnType<typeof storySelections>[number] | ReturnType<typeof pageSelections>[number];

export function catalogLayer(stories:CatalogStory[],known:Set<string>) {
  const graph:Graph={schema:1,target:'research',projection:'integrated',entities:[],relations:[],witnesses:[],evidence:[]};
  const entries=loadGlossary();
  const seen=new Set<string>();
  const roles=roleIndex(stories);
  for(const payload of stories) {
    const {id,event,report}=payload,ref=keyOf('canonical',id);
    if(seen.has(id)||!('pages' in payload)&&!known.has(report)) throw Error('duplicate or missing story report '+id);
    seen.add(id);
    graph.witnesses!.push({id:ref,hash:digest(canonical(payload)),payload});
    const entity=graph.entities.find(e=>e.id===event);
    if(entity) entity.attestations=[...entity.attestations,ref];
    else graph.entities.push({id:event,kind:'EVENT',attestations:[ref],facts:[]});
    function link(kind:string,from:string,to:string,evidence=ref) {
      const {target}=readingChecklist(entries,kind);
      if(target.kind!=='relation'||target.shape!==(kind==='REVEALED_ABOUT'?'classified':'reading')||!target.from.includes(JSON.parse(from)[0])||
        !target.to.includes(JSON.parse(to)[0])) throw Error('invalid story endpoints');
      const edge=keyOf('catalog',kind,from,to);
      const prior=graph.relations.find(e=>e.id===edge);
      if(!prior) graph.relations.push({id:edge,kind,from,to,evidence:[evidence],qualifiers:[]});
      else if(!prior.evidence.includes(evidence)) prior.evidence=[...prior.evidence,evidence];
    }
    if(!('pages' in payload)) link('TOLD_IN',event,report);
    for(const support of [...speechTurns(payload),...eventRoles(payload,roles.get(id)??[])]) {
      const evidence=keyOf('canonical',support.id);
      graph.witnesses!.push({id:evidence,hash:digest(canonical(support)),payload:support});
      const person=graph.entities.find(e=>e.id===support.person);
      if(person) person.attestations=[...person.attestations,evidence];
      else graph.entities.push({id:support.person,kind:'PERSON',attestations:[evidence],facts:[]});
      if('action' in support) {
        link('INVOLVED_IN',support.person,event,evidence);
      } else {
        link('SPEAKS_IN',support.person,event,evidence);
        if(!('pages' in payload)) link('SPEAKS_IN',support.person,report,evidence);
      }
    }
    for(const v of payload.verses) {
      const [s,a]=v.from.split(':').map(Number),[t,b]=v.to.split(':').map(Number);
      if(!Number.isSafeInteger(a)||!Number.isSafeInteger(b)||s!==t||a<1||b<a||b-a>=known.size) throw Error('invalid story verse range');
      for(let n=a;n<=b;n++){
        const verse=keyOf('AYAH',s+':'+n);
        if(!known.has(verse)) throw Error('missing story verse '+verse);
        if(v.kind==='REVEALED_ABOUT'&&v.about)link('REVEALED_ABOUT',keyOf('PERSON',v.about),verse);
        link(v.kind==='RECITED'?'RECITED_IN':'REVEALED_ABOUT_EVENT',verse,event);
      }
    }
  }
  return graph;
}

export function additions(base:Graph,stories:CatalogStory[]) {
  const layer=catalogLayer(stories,new Set(base.entities.map(e=>e.id)));
  const key=({kind,from,to}:Graph['relations'][number])=>canonical([kind,from,to]);
  const prior=new Set(base.relations.map(key));
  layer.relations=layer.relations.filter(e=>!prior.has(key(e)));
  return layer;
}

export function verifyCatalog(graph:Graph) {
  const stories=(graph.witnesses??[]).flatMap(({payload:p})=>'origin' in p&&p.origin==='catalog'?[p]:[]);
  const catalog=(e:Graph['relations'][number])=>e.id.startsWith('["catalog",');
  const edges=graph.relations.filter(catalog);
  const support=graph.witnesses?.filter(w=>'story' in w.payload)??[];
  if(!stories.length&&!edges.length&&!support.length) return graph;
  stories.sort((a,b)=>a.id.localeCompare(b.id,'en'));
  const pages=stories.filter(p=>'pages' in p);
  const saved=savedStories(pages.length>0).sort((a,b)=>a.id.localeCompare(b.id,'en'));
  if(graph.target!=='research'||graph.projection!=='integrated'||canonical(stories)!==canonical(saved))
    throw Error('unverified catalog selections');
  const core={...graph,relations:graph.relations.filter(e=>!catalog(e))};
  const expected=additions(core,stories);
  const entities=new Map(graph.entities.map(e=>[e.id,e]));
  if(edges.some(e=>!entities.has(e.from)||!entities.has(e.to)))throw Error('catalog binding mismatch: missing endpoint');
  const byId=(a:{id:string},b:{id:string})=>a.id.localeCompare(b.id,'en');
  if(canonical(support.sort(byId))!==canonical(expected.witnesses!.filter(w=>'story' in w.payload).sort(byId)))
    throw Error('story evidence mismatch');
  if(expected.entities.some(e=>e.attestations.some(ref=>!entities.get(e.id)?.attestations.includes(ref)))||
    canonical(expected.relations.sort(byId))!==canonical(edges.sort(byId))) throw Error('catalog binding mismatch');
  return core;
}

export function* storyReferences(graph:Graph) {
  for(const {payload:p} of graph.witnesses??[]) if('origin' in p&&p.origin==='catalog') {
    const {event,report,route}=p;
    for(const m of p.moments) {
      const location={event,report,route,start:m.start,end:m.end};
      for(const slug of m.people) yield {...location,kind:'mention' as const,person:keyOf('PERSON',slug)};
      for(const [turn,t] of (m.turns??[]).entries()) if(t.speaker?.person)
        yield {...location,kind:'speaker' as const,person:keyOf('PERSON',t.speaker.person),turn,
          text:t.text,lead:t.lead,teller:t.teller,witness:t.witness};
    }
    for(const v of p.verses) if(v.about&&v.kind==='REVEALED_ABOUT') {
      const [s,a]=v.from.split(':').map(Number);
      for(let n=a;n<=Number(v.to.split(':')[1]);n++)
        yield {event,report,route,start:v.start,end:v.end,kind:'about' as const,person:keyOf('PERSON',v.about),verse:keyOf('AYAH',s+':'+n)};
    }
  }
}
