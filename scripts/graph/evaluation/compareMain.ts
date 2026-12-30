import { ofBattle } from '../../../src/lib/model/types';
import type { DatabaseSync } from 'node:sqlite';
import type { AppBattle } from '../../../shared/battles/battle';
import type { Relation } from '../../../src/lib/knowledge/types';
import { canonical } from '../assembly/records';

export function statedPlaces(db:DatabaseSync,battles:Set<string>):Written[]{
  return db.prepare("SELECT unit, assertion, event, place FROM event_fact WHERE fact='place' ORDER BY n").all().map(row=>({
    from:(battles.has(String(row.event))?'battle:':'event:')+row.event,
    t:'event.place',to:'place:'+row.place,src:[row.unit+'#'+row.assertion],
  }));
}

export type Written={from:string;t:string;to:string;src:readonly string[];at?:string;range?:readonly [string,string]};

export function storyLinks(db:DatabaseSync):Written[]{
  return db.prepare('SELECT one,t,other,src,at FROM story_link ORDER BY one,t,other,src,at').all().map(r=>({
    from:String(r.one),t:String(r.t),to:String(r.other),src:[String(r.src)],at:String(r.at),
  }));
}

export function battleAssertions(db:DatabaseSync,battles:Set<string>):Written[]{
  return db.prepare('SELECT * FROM model_event_tie ORDER BY unit, assertion').all().map(row=>({
    from:(battles.has(String(row.event))?'battle:':'event:')+row.event,
    t:String(row.predicate),to:'person:'+row.agent,src:[row.unit+'#'+row.assertion],
  }));
}

export function rosterLinks(battle:Pick<AppBattle,'slug'|'present'|'martyrs'|'sides'>):Written[]{
  const from='battle:'+battle.slug,src=['phone:battle#'+battle.slug];
  const present=[...battle.present,...(battle.sides??[]).flatMap(side=>side.present)];
  return [
    ...present.map(p=>({from,t:'PARTICIPATED_IN',to:'person:'+p.slug,src})),
    ...battle.martyrs.map(p=>({from,t:'KILLED_IN',to:'person:'+p.slug,src})),
  ];
}

export function id(raw:string) {
  const [kind,...rest]=raw.split(':');
  return JSON.stringify([kind==='battle'?'EVENT':kind.toUpperCase(),...(kind==='hadith'?rest:[rest.join(':')])]);
}
export function relationKind(kind:string) {
  return kind==='event.place'?'HAPPENED_AT':kind;
}

export function triple(row:Written) {
  const {t,from,to}=row;
  if (relationKind(t)==='HAPPENED_AT') return ['HAPPENED_AT',id(from),id(to)];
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
    const key=canonical([relationKind(edge.kind),edge.from,edge.to]);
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
    const count=totals[relationKind(row.t)]??={links:0,matched:0};
    count.links++;
    if(row.edges.length) count.matched++;
  }
  return {rows,totals,extra:edges.filter(e=>!seen.has(e.id))};
}
