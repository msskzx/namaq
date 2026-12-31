import { readingSetAside } from '../../../src/lib/model/reportJudgment';
import { readFileSync } from 'node:fs';
import { keyOf } from '../../../src/lib/knowledge/evidence';
import { readYearHeading } from '../../../src/lib/model/dateReader';
import { ofBattle } from '../../../src/lib/model/types';
import { STORY_WHEN } from '../../../src/lib/catalog/storyWhen';
import { siraHeading } from './siraChapters';
import { battleMoments } from './battleMoments';
import { graphRoster } from './graphRoster';
import { digest,type Graph } from './records';

type YearReading={year:number|string;ref:string;disputed:boolean;setAside:boolean};
type Placement=
  | {kind:'before'}
  | {kind:'event'|'battle';event:string;year:number}
  | {kind:'siyar';year:number;path:string;hash:string;start:number;end:number;quote:string}
  | {kind:'bab';year:number;hadith:number;quote:string};

function placement(slug:string,years:Map<string,YearReading[]>):Placement|undefined{
  const when=STORY_WHEN[slug];
  if(!when||when.kind==='before')return when;
  if(when.kind==='bab'){
    const quote=siraHeading(when.hadith);
    if(!quote||readYearHeading(quote)!==when.year)throw Error('changed Bukhari heading '+slug);
    return {...when,quote};
  }
  if(when.kind==='siyar'){
    const {year,volume,page,quote}=when;
    const path='data/history/sources/siyar-alam-al-nubala-risalah/v'+volume+'/'+page+'.md';
    const body=readFileSync(path,'utf8'),start=body.indexOf(quote);
    if(start<0||start!==body.lastIndexOf(quote)||readYearHeading(quote)!==year)throw Error('changed Siyar date '+slug);
    return {kind:when.kind,year,path,hash:digest(body),start,end:start+quote.length,quote};
  }
  const event=keyOf('EVENT',when.slug);
  const open=years.get(event)?.filter(r=>!r.setAside)??[];
  if(!open.length||typeof open[0].year!=='number'||open.some(r=>r.disputed||r.year!==open[0].year))throw Error('unresolved story year '+slug);
  return {kind:when.kind,event,year:open[0].year};
}

export function eventRosters(graph:Graph){
  const entities=new Set(graph.entities.map(e=>e.id));
  const ties=Map.groupBy(graph.relations.filter(r=>ofBattle(r.kind)),r=>keyOf(r.target,r.source));
  const rosters=Map.groupBy(graphRoster(graph),r=>keyOf('EVENT',r.event));
  return new Map([...rosters].map(([event,rows])=>{
    const roster=rows.map(r=>{
      const person=keyOf('PERSON',r.agent);
      const edges=(ties.get(keyOf(event,person))??[]).map(e=>e.id).sort();
      const side=r.side?keyOf('PERSON',r.side):null;
      if(side&&!entities.has(side))throw Error('unresolved side '+side);
      return {person,side,killed:!!r.killed,disputed:!!r.disputed,edges};
    });
    return [event,roster];
  }));
}

export function eventIndex(graph:Graph){
  if(graph.target!=='research')throw Error('research events only');
  const entities=new Map(graph.entities.map(e=>[e.id,e]));
  const evidence=new Map(graph.evidence.map(r=>[r.evidence.id,r.evidence]));
  const years=new Map<string,YearReading[]>();
  for(const entity of graph.entities){
    const readings:YearReading[]=[];
    for(const fact of entity.facts){
      if(fact.predicate!=='EVENT_DATE'||fact.role!=='year')continue;
      const year=fact.value;
      if(typeof year!=='number'&&typeof year!=='string')throw Error('invalid year '+entity.id);
      for(const ref of fact.evidence){
        const claim=evidence.get(ref);
        if(!claim)throw Error('missing year evidence '+ref);
        readings.push({year,ref,disputed:claim.assertion.status==='DISPUTED',setAside:readingSetAside(claim)});
      }
    }
    if(readings.length)years.set(entity.id,readings);
  }
  const rosters=eventRosters(graph);
  const stories=new Set(graph.stories?.map(s=>s.event));
  const moments=graph.projection==='integrated'?battleMoments(new Set(entities.keys())):undefined;
  const ids=new Set([...years.keys(),...rosters.keys(),...stories,...moments?.keys()??[]]);
  return [...ids].sort().map(event=>{
    const roster=rosters.get(event)??[];
    const when=stories.has(event)?placement(JSON.parse(event)[1],years):undefined;
    return {event,roster,moments:moments?.get(event)??[],years:years.get(event)??[],...(when&&{when})};
  });
}

export type EventIndex=ReturnType<typeof eventIndex>;
