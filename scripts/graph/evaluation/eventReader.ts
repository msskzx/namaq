import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { AppBattle,AppPersonLink } from '../../../shared/battles/battle';
import type { AppStory } from '../../../shared/stories/story';
import { keyOf } from '../../../src/lib/knowledge/evidence';
import { historyReader } from './historyReader';

type Row={scope:string;family:string;item:string;change:string;correctedPerson?:string;conflicting?:boolean};

export function compareEvents(db:DatabaseSync,battles:AppBattle[],stories:AppStory[],rows:Row[]){
  const reader=historyReader(db);
  function read(slug:string){
    return reader.event(keyOf('EVENT',slug))??{roster:[],years:[],moments:[],when:undefined};
  }
  let moments=0;
  const momentChanges=battles.flatMap(b=>{
    const event=keyOf('EVENT',b.slug);
    const records=read(b.slug).moments;
    if(records.length!==b.moments.length)return [b.slug];
    return records.flatMap(({id},i)=>{
      const current=reader.moment(event,id);
      const expected=b.moments[i];
      if(!current)return [id];
      const words=(parts:typeof current.quote)=>parts.map(p=>p.text).join(' ').replace(/\s+/gu,' ');
      moments++;
      return current.title===expected.title&&words(current.chain)===expected.isnad&&words(current.quote)===expected.quote&&
        words(current.grading)===expected.grading&&current.quote[0].url===expected.url&&
        JSON.stringify(current.people)===JSON.stringify(expected.people.map(p=>keyOf('PERSON',p.slug)))?[]:[id];
    });
  });
  const timeline=stories.flatMap(s=>{
    const {when}=read(s.slug);
    const actual=when?[when.kind==='before'?'before':when.year]:[];
    const expected=s.when?.pages??[];
    return JSON.stringify(actual)===JSON.stringify(expected)?[]:[{slug:s.slug,expected,actual}];
  });
  const years=battles.flatMap(b=>{
    const {years}=read(b.slug);
    const active=[...new Set(years.filter(r=>!r.setAside&&!r.disputed).map(r=>r.year))];
    const expected=b.year?[b.year.value]:[];
    return JSON.stringify(active)===JSON.stringify(expected)?[]:[{slug:b.slug,expected,active}];
  });
  return {stories:stories.length,placed:stories.filter(s=>s.when).length,timeline,battles:battles.length,
    dated:battles.filter(b=>b.year).length,years,moments,momentChanges,
    ...compareRosters({...reader,roster:event=>reader.event(event)?.roster??[]},battles,rows)};
}

type RosterReader=Pick<ReturnType<typeof historyReader>,'source'> & {
  links(id:string):{id:string;direction:string;other:string;ref:string}[];
  roster(event:string):NonNullable<ReturnType<ReturnType<typeof historyReader>['event']>>['roster'];
};

export function compareRosters(reader:RosterReader,battles:AppBattle[],rows:Row[]){
  const passages=new Set<string>();
  const dashboard=new Map(rows.filter(r=>r.scope==='Main links').map(r=>[keyOf(r.family,r.item),r]));
  const decisions:{event:string;person:string;reason:string;replacement?:string}[]=[];
  let compared=0;
  const roster=battles.flatMap(b=>{
    const event=keyOf('EVENT',b.slug);
    const actual=new Map(reader.roster(event).map(r=>[r.person,r]));
    const links=new Map(reader.links(event).map(l=>[l.id,l]));
    for(const row of actual.values()){
      const reverse=new Set(reader.links(row.person).filter(l=>l.other===event&&l.direction==='outgoing').map(l=>l.id));
      for(const id of row.edges){
        const link=links.get(id);
        if(!link||link.other!==row.person||link.direction!=='incoming'||!reverse.has(id))throw Error('broken battle link '+id);
        const source=reader.source(link.ref);
        if('evidence' in source?!source.evidence.statements.some(s=>s.quotes.length):
          !('passages' in source.witness.payload&&source.witness.payload.passages.length))throw Error('missing battle passage '+id);
        passages.add(link.ref);
      }
    }
    const discrepancies:{event:string;person:string;reason:string}[]=[];
    function check(p:AppPersonLink,killed:boolean,side:string|null=null){
      compared++;
      const item='battle:'+b.slug+' → person:'+p.slug;
      const reviewed=dashboard.get(keyOf(killed?'KILLED_IN':'PARTICIPATED_IN',item));
      const replacement=reviewed?.change==='correction'?reviewed.correctedPerson:undefined;
      const person=keyOf('PERSON',replacement??p.slug),row=actual.get(person);
      actual.delete(person);
      if(!row||row.killed!==killed||!killed&&row.side!==side){
        discrepancies.push({event:b.slug,person:p.slug,reason:row?'role differs':'absent from roster'});
        return;
      }
      if(replacement)decisions.push({event:b.slug,person:p.slug,reason:'corrected identity',replacement});
      if(row.disputed!==!!p.disputed){
        const difference={event:b.slug,person:p.slug,reason:'disputed attendance'};
        if(reviewed?.conflicting&&row.disputed)decisions.push(difference);
        else discrepancies.push(difference);
      }
    }
    for(const p of b.present)check(p,false);
    for(const p of b.martyrs)check(p,true);
    for(const group of b.sides??[])for(const p of group.present)check(p,false,keyOf('PERSON',group.beside.slug));
    for(const person of actual.keys())discrepancies.push({event:b.slug,person:JSON.parse(person)[1],reason:'extra'});
    return discrepancies;
  });
  return {compared,decisions,roster,rosterSources:passages.size};
}

if(process.argv[1]?.endsWith('/eventReader.ts')){
  const root='.cache/graph/research/pages';
  const build=readFileSync(join(root,'current'),'utf8').trim();
  const db=new DatabaseSync(join(root,build,'sqlite/content.sqlite'),{readOnly:true});
  try{
    const battles=JSON.parse(readFileSync('shared/data/battles/battles.json','utf8'));
    const stories=JSON.parse(readFileSync('shared/data/events/stories.json','utf8'));
    const coverage=JSON.parse(readFileSync('.cache/graph/evaluation/pages-coverage.json','utf8'));
    if(coverage.reuse!==build||db.prepare('SELECT build FROM metadata').get()?.build!==build)
      throw Error('refresh coverage for the current graph build');
    console.log(JSON.stringify({build,main:coverage.main,...compareEvents(db,battles,stories,coverage.rows)},null,2));
  }finally{db.close();}
}
