import { ofBattle } from '../../../src/lib/model/types';
import { readFileSync,writeFileSync,mkdirSync } from 'node:fs';
import type { DatabaseSync } from 'node:sqlite';
import { dirname,join } from 'node:path';
import { isDeepStrictEqual } from 'node:util';
import type { AppBattle } from '../../../shared/battles/battle';
import type { AppPerson } from '../../../shared/tarajim';
import { withDatabase } from '../../../src/lib/model/buildDatabase';
import { appLinks } from '../../../src/lib/catalog/appLinks';
import { loadCatalog } from '../../../src/lib/catalog/loadCatalog';
import type { Relation } from '../../../src/lib/knowledge/types';
import { canonical,digest,openPackage } from '../assembly/package';
import { jsonWriter } from '../writers/json';

export function statedPlaces(db:DatabaseSync,battles:Set<string>):Written[]{
  return db.prepare("SELECT unit, assertion, event, place FROM event_fact WHERE fact='place' ORDER BY n").all().map(row=>({
    from:(battles.has(String(row.event))?'battle:':'event:')+row.event,
    t:'event.place',to:'place:'+row.place,src:[row.unit+'#'+row.assertion],
  }));
}

export type Written={from:string;t:string;to:string;src:readonly string[];at?:string;range?:readonly [string,string]};

export function battleAssertions(db:DatabaseSync,battles:Set<string>):Written[]{
  return db.prepare("SELECT * FROM model_event_tie WHERE status <> 'LEGACY' ORDER BY unit, assertion").all().map(row=>({
    from:(battles.has(String(row.event))?'battle:':'event:')+row.event,
    t:String(row.predicate),to:'person:'+row.agent,src:[row.unit+'#'+row.assertion],
  }));
}

export function rosterLinks(battle:Pick<AppBattle,'slug'|'present'|'martyrs'|'sides'>):Written[]{
  const from='battle:'+battle.slug,src=['battles.json#'+battle.slug];
  const present=[...battle.present,...(battle.sides??[]).flatMap(side=>side.present)];
  return [
    ...present.map(p=>({from,t:'PARTICIPATED_IN',to:'person:'+p.slug,src})),
    ...battle.martyrs.map(p=>({from,t:'KILLED_IN',to:'person:'+p.slug,src})),
  ];
}

const files=['data/links','data/events/stories','data/battles/battles','data/tarajim/people','tarajimTiePairs','data/hadith/bukhari','data/hadith/muslim','data/quran/qiraat','data/quran/tafsirSadi'];
const output='.cache/graph/evaluation/frozen';
async function freeze(root:string) {
  const dir=join(output,'main');
  mkdirSync(dir,{recursive:true});
  const hashes:Record<string,string>={};
  for (const file of files) {
    const bytes=readFileSync(join(root,'shared',file+'.json'));
    const name=file.split('/').at(-1)+'.json';
    hashes[name]=digest(bytes);
    writeFileSync(join(dir,name),bytes,{flag:'wx'});
  }
  for(const book of ['bukhari','muslim']) {
    const bytes=readFileSync(join(root,'data/hadith/sahih',book+'.json'));
    hashes[book+'Text.json']=digest(bytes);
    writeFileSync(join(dir,book+'Text.json'),bytes,{flag:'wx'});
  }
  const catalog=await loadCatalog(root);
  const {links,rows}=withDatabase(catalog,db=>{
    const links=appLinks(db);
    for(const view of ['model_event_tie','battle_roster']){
      const bytes=canonical(db.prepare('SELECT * FROM '+view+' ORDER BY event,agent').all());
      const name=view+'.json';
      hashes[name]=digest(bytes);
      writeFileSync(join(dir,name),bytes,{flag:'wx'});
    }
    const rows:Written[]=db.prepare('SELECT one,t,other,src,at FROM story_link').all().map(r=>({
      from:String(r.one),t:String(r.t),to:String(r.other),src:[String(r.src)],at:String(r.at),
    }));
    const ids=new Set(catalog.battles.map(b=>b.slug));
    rows.push(...statedPlaces(db,ids),...battleAssertions(db,ids));
    return {links,rows};
  });
  const battles:AppBattle[]=JSON.parse(readFileSync(join(dir,'battles.json'),'utf8'));
  rows.push(...battles.flatMap(rosterLinks));
  const people:AppPerson[]=JSON.parse(readFileSync(join(dir,'people.json'),'utf8'));
  for(const person of people) for(const absence of person.absentFrom) {
    if(!absence.slug) continue;
    rows.push({from:'battle:'+absence.slug,t:'ABSENT_FROM',to:'person:'+person.slug,src:[absence.id??('people.json#'+person.slug)]});
  }
  if (!isDeepStrictEqual(links,JSON.parse(readFileSync(join(dir,'links.json'),'utf8')))) throw Error('main navigation drift');
  const audit=JSON.stringify({rows,ranges:catalog.events.map(e=>[e.slug,e.ayat]),roster:catalog.battles.map(b=>[b.slug,b.participants])});
  writeFileSync(join(output,'audit.json'),audit,{flag:'wx'});
  writeFileSync(join(output,'main.json'),canonical({hashes,audit:digest(audit),lock:digest(readFileSync(join(root,'package-lock.json'))),inputs:digest(readFileSync(join(root,'data/inputs.lock.json')))}),{flag:'wx'});
}
export function id(raw:string) {
  const [kind,...rest]=raw.split(':');
  return JSON.stringify([kind==='battle'?'EVENT':kind.toUpperCase(),...(kind==='hadith'?rest:[rest.join(':')])]);
}
export function relationKind(kind:string) {
  return kind==='FOUGHT_AT'||kind==='TOOK_PLACE_AT'?'event.place':kind;
}

export function triple(row:Written) {
  const {t,from,to}=row;
  if (relationKind(t)==='event.place') return ['event.place',id(from),id(to)];
  if (t==='SPEAKS_IN') return [t,id(to),id(from)];
  if (t==='IN_EVENT') return ['INVOLVED_IN',id(to),id(from)];
  if (t==='REVEALED_ABOUT' && from.startsWith('event:')) return ['REVEALED_ABOUT_EVENT',id(to),id(from)];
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
export function verifyMain(path:string) {
  const dir=dirname(path);
  const {hashes,audit}=JSON.parse(readFileSync(path,'utf8'));
  for (const [file,hash] of Object.entries(hashes)) if(digest(readFileSync(join(dir,'main',file)))!==hash) throw Error('changed main asset '+file);
  const bytes=readFileSync(join(dir,'audit.json'));
  if(digest(bytes)!==audit) throw Error('changed audit');
  return JSON.parse(bytes.toString()).rows as Written[];
}
if(process.argv[1]?.endsWith('/compareMain.ts')) {
  const arg=(key:string)=>process.argv.find(x=>x.startsWith('--'+key+'='))?.slice(key.length+3);
  const root=arg('freeze');
  if(root) void freeze(root);
  else {
    const input=verifyMain(arg('main')!);
    const {graph,build}=openPackage(arg('graph')!,jsonWriter,'research');
    const result=compare(input,graph.relations);
    const linked=new Set(graph.relations.flatMap(e=>[e.from,e.to]));
    const isolated=graph.entities.filter(e=>!linked.has(e.id));
    const counts=Object.fromEntries(Object.entries(Object.groupBy(isolated,e=>e.kind)).map(([k,v])=>[k,v?.length]));
    writeFileSync(join(output,build+'.json'),JSON.stringify({...result,build,counts}));
    console.log(build,result.totals,counts);
  }
}
