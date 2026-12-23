import {deepStrictEqual as equal,ok} from 'node:assert';
import {readFileSync} from 'node:fs';
import type {DatabaseSync} from 'node:sqlite';
import type {AppPerson} from '../../../shared/tarajim';
import type {AppLife} from '../../../shared/events/life';
import type {PeoplePairs} from '../../../shared/peoplePairs';
import {lineOf,meetingOf} from '../../../shared/tarajimLine';
import {peopleGraph,pairTie} from '../../../shared/tarajimGraph';
import {keyOf} from '../../../src/lib/knowledge/evidence';
import {historyReader} from './historyReader';
import {biography} from './biography';

export function checkDirectory(db:DatabaseSync,people:AppPerson[]){
  const reader=historyReader(db);
  const direct=db.prepare("SELECT id FROM entity WHERE kind='PERSON'").all().flatMap(row=>{
    const profile=reader.biography(JSON.parse(String(row.id))[1]);
    return profile?[profile]:[];
  });
  equal(direct.map(p=>p.id).sort(),people.map(p=>keyOf('PERSON',p.slug)).sort());
  const profiles=new Map(direct.map(p=>[p.id,p]));
  const rows=db.prepare("SELECT record FROM rehearsal WHERE kind='directory' ORDER BY position").all();
  const directory=rows.map(r=>biography(JSON.parse(String(r.record)),reader));
  const id=(slug:string)=>keyOf('PERSON',slug);
  equal(directory.map(p=>p.id),people.map(p=>id(p.slug)));
  let accounts=0,speakers=0;
  const changed:string[]=[];
  for(const [i,p] of people.entries()){
    const profile=directory[i];
    const fromGraph=profiles.get(profile.id)!;
    const passages=(r:{ref:string;passages:{id:string}[]})=>[r.ref,r.passages.map(q=>q.id)];
    equal(fromGraph.readings.map(passages).sort(),profile.readings.map(passages).sort(),p.slug);
    ok(fromGraph.readings.some(r=>r.own&&r.unit===p.entry.unit&&r.number===p.entry.number),p.slug);
    equal([profile.name,profile.unit,profile.number],[p.name,p.entry.unit,p.entry.number],p.slug);
    equal(profile.heading.text,p.fullName?.text,p.slug);
    const pages=(refs:{volume:number;page:string}[])=>refs.map(r=>[r.volume,r.page]);
    equal(pages(profile.heading.refs),pages(p.fullName!.refs),p.slug);
    const names=[p.fullName!,...p.otherNames??[]];
    equal(profile.readings.length,names.length,p.slug);
    for(const [at,fact] of names.entries()){
      accounts++;
      const r=profile.readings[at];
      if(at)equal(r.label,fact.text,p.slug);
      equal(r.by,fact.by??[],p.slug);
      speakers+=r.by.length;
      equal(r.anonymous,!!fact.anonymous,p.slug);
      equal(r.disputed,!!fact.disputed,p.slug);
      const ref=at?r.ref:profile.heading.ref;
      const source=reader.source(ref);
      ok('evidence' in source);
      equal(source.evidence.unit.id+'#'+source.evidence.assertion.id,fact.id,p.slug);
      for(const page of fact.refs)ok(source.evidence.citations.some(c=>c.volume===page.volume&&c.page===page.page),p.slug);
    }
    if(JSON.stringify(profile.line)!==JSON.stringify(lineOf(p,people).map(n=>n.bare)))changed.push(p.slug);
  }
  equal(changed,['thawban-al-nabawi']);
  const bySlug=new Map(people.map(p=>[p.slug,p]));
  const lines=new Map(directory.map(p=>[p.id,p.line.map(bare=>({bare}))]));
  const pairs:PeoplePairs=JSON.parse(readFileSync('shared/peoplePairs.json','utf8'));
  const graph=peopleGraph(people);
  const kinds={parent:'CHILD_OF',child:'CHILD_OF',spouse:'MARRIED',sibling:'SIBLING_OF',cousin:'PATERNAL_COUSIN',companion:'COMPANION_OF',accompanied:'COMPANION_OF'};
  let questions=0;
  for(const [a,others] of Object.entries(pairs.nasab))for(const b of others){
    const steps=pairTie(graph,a,b);
    ok(steps);
    for(const step of steps)ok(reader.links(id(step.from)).some(l=>l.other===id(step.to)&&l.kind===kinds[step.kind]),a+','+b);
    const first=lineOf(bySlug.get(a)!,people),second=lineOf(bySlug.get(b)!,people);
    equal(meetingOf(lines.get(id(a))!,lines.get(id(b))!),meetingOf(first,second),a+','+b);
    questions++;
  }
  for(const pair of pairs.meet)for(const slug of pair.split(','))ok(lines.has(id(slug)),pair);
  const life:AppLife=JSON.parse(readFileSync('shared/data/events/life.json','utf8'));
  const removed:string[]=[];
  const events=new Map(Object.entries(life).map(([slug,entries])=>{
    const edges=reader.links(id(slug)).filter(l=>['INVOLVED_IN','PARTICIPATED_IN','KILLED_IN','INJURED_IN'].includes(l.kind));
    return [slug,new Set(entries.flatMap(e=>{
      const event=keyOf('EVENT',e.slug);
      if(edges.some(l=>l.other===event))return [event];
      removed.push(slug+','+e.slug);
      return [];
    }))];
  }));
  equal(removed.sort(),['abdur-rahman-ibn-awf,salamah-at-dhu-qarad','jabir-ibn-abdullah,al-isra-wal-miraj']);
  const lost=pairs.lives.filter(pair=>{
    const [a,b]=pair.split(',');
    return ![...events.get(a)!].some(e=>events.get(b)!.has(e));
  });
  equal(lost,['jabir-ibn-abdullah,anas-ibn-malik']);
  return {accounts,speakers,changed,questions,meet:pairs.meet.length,life:Object.values(life).flat().length,removed,comparisons:pairs.lives.length,lost};
}
