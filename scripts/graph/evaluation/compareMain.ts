import { reportId } from '../../../shared/graphIds';
import { ofBattle } from '../../../src/lib/model/types';
import type { DatabaseSync } from 'node:sqlite';
import type { AppBattle } from '../../../shared/battles/battle';
import type { Relation } from '../../../src/lib/knowledge/types';
import { canonical } from '../assembly/records';

export function statedPlaces(db:DatabaseSync,battles:Set<string>):Written[]{
  return db.prepare("SELECT unit, assertion, event, place FROM event_fact WHERE fact='HAPPENED_AT' ORDER BY n").all().map(row=>({
    source:(battles.has(String(row.event))?'battle:':'event:')+row.event,
    t:'HAPPENED_AT',target:'place:'+row.place,src:[row.unit+'#'+row.assertion],
  }));
}

export type Written={source:string;t:string;target:string;src:readonly string[];at?:string;range?:readonly [string,string]};

export function storyLinks(db:DatabaseSync):Written[]{
  return db.prepare('SELECT one,t,other,src,at FROM story_link ORDER BY one,t,other,src,at').all().map(r=>({
    source:String(r.one),t:String(r.t),target:String(r.other),src:[String(r.src)],at:String(r.at),
  }));
}

export function battleAssertions(db:DatabaseSync,battles:Set<string>):Written[]{
  return db.prepare('SELECT * FROM model_event_tie ORDER BY unit, assertion').all().map(row=>({
    source:(battles.has(String(row.event))?'battle:':'event:')+row.event,
    t:String(row.predicate),target:'person:'+row.agent,src:[row.unit+'#'+row.assertion],
  }));
}

export function rosterLinks(battle:Pick<AppBattle,'slug'|'present'|'martyrs'|'sides'>):Written[]{
  const from='battle:'+battle.slug,src=['phone:battle#'+battle.slug];
  const present=[...battle.present,...(battle.sides??[]).flatMap(side=>side.present)];
  return [
    ...present.map(p=>({source:from,t:'PARTICIPATED_IN',target:'person:'+p.slug,src})),
    ...battle.martyrs.map(p=>({source:from,t:'KILLED_IN',target:'person:'+p.slug,src})),
  ];
}

export function id(raw:string) {
  const [kind,...rest]=raw.split(':');
  if(kind==='hadith'||kind==='utterance')return reportId(...rest);
  return JSON.stringify([kind==='battle'?'EVENT':kind.toUpperCase(),rest.join(':')]);
}

export function triple(row:Written) {
  const {t,source:from,target:to}=row;
  if (t==='SPEAKS_IN') return [t,id(to),id(from)];
  if (t==='IN_EVENT') return ['INVOLVED_IN',id(to),id(from)];
  if (t==='REVEALED_ABOUT' && to.startsWith('ayah:')) return [t,id(to),id(from)];
  if (ofBattle(t)) return [t,id(to),id(from)];
  if (t==='RECITED') return ['RECITED_IN',id(to),id(from)];
  return [t,id(from),id(to)];
}
export function compare(input:Written[],edges:Relation[]) {
  const index=new Map<string,Relation[]>();
  for(const edge of edges) {
    const key=canonical([edge.kind,edge.source,edge.target]);
    if(!index.has(key)) index.set(key,[]);
    index.get(key)!.push(edge);
  }
  const seen=new Set<string>();
  const rows=input.map(row=>{
    const matches=index.get(canonical(triple(row)))??[];
    for(const edge of matches) seen.add(edge.id);
    const held=row.src.includes('legacy-unreviewed');
    return {...row,edges:matches.map(e=>e.id),support:matches.flatMap(e=>e.evidence),qualifiers:matches.flatMap(e=>e.qualifiers),
      outcome:matches.length?'partial':held?'withheld':'missing',reason:matches.length?'compare source and qualifications':held?'unreviewed source':'no matching relation'};
  });
  const logical=new Map(rows.map(r=>[canonical(triple(r)),r]));
  const totals:Record<string,{links:number;matched:number}>={};
  for (const row of logical.values()) {
    const count=totals[row.t]??={links:0,matched:0};
    count.links++;
    if(row.edges.length) count.matched++;
  }
  return {rows,totals,extra:edges.filter(e=>!seen.has(e.id))};
}
