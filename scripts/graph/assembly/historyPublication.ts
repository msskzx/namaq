import { derivedName } from '../resolution/relationshipNames';
import { filterSupport } from './relations';
import { readingSetAside } from '../../../src/lib/model/reportJudgment';
import {biographyEvidence} from '../../../shared/biographyEvidence';
import { readFileSync } from 'node:fs';
import { quizPassages } from './quizPassages';
import { loadIdentities } from '../../../src/lib/catalog/identity';
import { keyOf } from '../../../src/lib/knowledge/evidence';
import { select,selectRevisions,type Policy } from '../../../src/lib/knowledge/publication';
import { canonical,digest,type Graph } from './records';


type Stories={
  target:Policy['target'];
  revisions:{event:string;revision:string}[];
  reader:{stories:{event:string;reports:{witness:string}[]}[]};
};
const ties=new Set(['CHILD_OF','MARRIED','SIBLING_OF','PATERNAL_COUSIN','COMPANION_OF']);

export function historyWitnesses(graph:Graph,stories:Stories){
  const sources=new Map(graph.witnesses?.map(w=>[w.id,w]));
  const active=new Set(stories.reader.stories.flatMap(s=>s.reports.map(r=>r.witness)));
  const identities=new Set<string>();
  for(const {payload:p} of sources.values()){
    if('action' in p&&p.naming&&p.identity&&active.has(keyOf('canonical',p.story))){
      identities.add(keyOf('canonical',p.identity));
    }
  }
  return [...sources.values()].filter(({id,payload:p})=>'paragraphHash' in p||'place' in p&&'passage' in p||
    'action' in p&&p.naming&&p.identity&&active.has(keyOf('canonical',p.story))||identities.has(id));
}

export function historyPublication(graph:Graph,stories:Stories,policy:Policy){
  if(graph.target!=='research'||stories.target!==policy.target)throw Error('history target mismatch');
  const assertions=select(graph.evidence.map(r=>r.evidence),policy);
  const claims=new Map(assertions.selected.map(s=>[s.evidence.id,s]));
  const mentions=selectRevisions(historyWitnesses(graph,stories),policy,w=>{
    const hash=digest(canonical(w.payload));
    if(hash!==w.hash)throw Error('changed mention '+w.id);
    return {id:w.id,hash};
  });
  const names=new Map(mentions.selected.map(s=>[s.record.id,s]));
  for(const [id,{record:{payload:p}}] of names){
    if('action' in p&&p.identity&&!names.has(keyOf('canonical',p.identity)))names.delete(id);
  }
  const attached=new Set<string>();
  function source(ref:string){
    if(!attached.has(ref))throw Error('unselected history source '+ref);
    const claim=claims.get(ref);
    if(claim)return {evidence:claim.evidence,reviewed:!!claim.review};
    const mention=names.get(ref);
    if(!mention)throw Error('unselected history source '+ref);
    return {witness:mention.record,reviewed:!!mention.review};
  }
  const identities=loadIdentities();
  const passages=quizPassages(policy);
  const people=new Map(graph.entities.filter(e=>e.kind==='PERSON').flatMap(e=>{
    const facts=e.facts.flatMap(f=>{
      const evidence=f.evidence.filter(id=>claims.has(id)||names.has(id));
      if(evidence.length===f.evidence.length)return [f];
      if(!derivedName(f)||!evidence.length)return [];
      const [first,...rest]=evidence;
      return [{...f,evidence:[first,...rest] as const}];
    });
    const usable=(predicate:string,role?:string)=>facts.some(f=>f.predicate===predicate&&f.role===role&&f.evidence.every(id=>
      claims.get(id)?.evidence.assertion.status!=='DISPUTED'));
    const full=usable('NAME','full');
    const attributedOnly=!full&&!usable('KUNYA');
    if(!facts.some(f=>f.predicate==='NAME'&&f.role==='full'||f.predicate==='KUNYA'))return [];
    const sex=new Set(facts.filter(f=>f.predicate==='SEX').map(f=>f.value));
    const accounts=facts.filter(f=>f.predicate==='NAME'&&f.role==='full').flatMap(f=>f.evidence.flatMap(ref=>{
      const account=biographyEvidence(e.id,claims.get(ref)?.evidence);
      return account?[{...account,value:f.value}]:[];
    })).sort((a,b)=>{
      const x=a.quotes[0],y=b.quotes[0];
      return x.volume-y.volume||Number(x.page)-Number(y.page)||Number(JSON.parse(x.anchor)[1])-Number(JSON.parse(y.anchor)[1]);
    });
    if(accounts.length>1&&accounts.every(a=>a.unit===accounts[0].unit)){
      const unit=accounts[0].unit;
      if(!/^siyar-[a-z0-9-]+$/.test(unit))throw Error('invalid biography unit '+unit);
      const authored:{assertions:{id:string}[]}=JSON.parse(readFileSync('data/works/siyar-alam-al-nubala/units/'+unit+'.json','utf8'));
      const order=authored.assertions.map(a=>keyOf('assertion',unit,a.id));
      if(accounts.some(a=>!order.includes(a.ref)))throw Error('missing authored name '+unit);
      accounts.sort((a,b)=>order.indexOf(a.ref)-order.indexOf(b.ref));
    }
    const entry=accounts.find(a=>a.own);
    const name=identities.get(JSON.parse(e.id)[1])?.name.replace(/[ً-ْٰـ]/g,'');
    const profile=entry&&name&&usable('SEX')&&sex.size===1?
      {name,unit:entry.unit,number:entry.number,accounts}:undefined;
    for(const f of facts)for(const id of f.evidence)attached.add(id);
    const address=passages.selected.get(e.id);
    const quizName=name&&address?.value==='MALE'&&!sex.size&&!attributedOnly?{name,sex:address.value,sources:address.sources}:undefined;
    return [[e.id,{profile,quizName,attributedOnly,facts}]] as const;
  }));
  const directory=[...people].flatMap(([id,{profile}])=>profile?[{id,...profile}]:[])
    .sort((a,b)=>a.name.localeCompare(b.name,'ar')||a.unit.localeCompare(b.unit));
  const selected=filterSupport(graph.relations,id=>claims.has(id));
  const links=selected.filter(r=>ties.has(r.kind)&&people.has(r.source)&&people.has(r.target));
  for(const r of links)for(const id of r.evidence)attached.add(id);
  const outgoing=Map.groupBy(links,r=>r.source);
  const incoming=Map.groupBy(links,r=>r.target);
  const events=new Map(graph.events?.map(e=>[e.event,e]));
  const places=new Map(graph.entities.flatMap(e=>{
    if(e.kind!=='PLACE'||!e.facts.some(f=>f.predicate==='NAME'&&f.role==='full')||
      e.facts.some(f=>f.evidence.some(ref=>!names.has(ref))))return [];
    for(const fact of e.facts)for(const id of fact.evidence)attached.add(id);
    return [[e.id,e] as const];
  }));
  const battlePlaces=filterSupport(selected.filter(r=>r.kind==='HAPPENED_AT'),
    ref=>claims.get(ref)?.evidence.assertion.status!=='DISPUTED').flatMap(r=>{
    if(r.qualifiers.length)return [];
    const facts=places.get(r.target)?.facts;
    if(!facts)return [];
    for(const ref of r.evidence)attached.add(ref);
    return [{event:r.source,place:r.target,edge:r.id,refs:r.evidence,facts}];
  });
  const placeTies=selected.filter(r=>(people.has(r.source)||places.has(r.source))&&places.has(r.target));
  for(const r of placeTies)for(const id of r.evidence)attached.add(id);
  const yearAccounts=new Map<string,NonNullable<Graph['events']>[number]['years']>();
  const battleYears=new Map([...events.values()].flatMap(({event,years})=>{
    const open=years.filter(y=>!y.setAside);
    const year=open[0]?.year;
    if(!open.length||years.some(y=>!claims.has(y.ref)))return [];
    yearAccounts.set(event,years);
    for(const y of years)attached.add(y.ref);
    if(typeof year!=='number'||open.some(y=>y.disputed||y.year!==year))return [];
    return [[event,{year,years}]] as const;
  }));
  const storyHashes=new Map(stories.revisions.map(r=>[r.event,r.revision]));
  const held:string[]=[];
  const candidates=stories.reader.stories.flatMap(({event})=>{
    const when=events.get(event)?.when;
    if(!when)return [];
    const story=storyHashes.get(event);
    if(!story)throw Error('missing story revision '+event);
    const years='event' in when?events.get(when.event)?.years??[]:[];
    const open=years.filter(y=>!y.setAside);
    if('event' in when&&(!open.length||open.some(y=>y.disputed||y.year!==when.year)||
      years.some(y=>!claims.has(y.ref)||readingSetAside(claims.get(y.ref)!.evidence)!==y.setAside))){
      held.push(event);
      return [];
    }
    const evidence=years.map(y=>({...y,hash:claims.get(y.ref)!.hash}));
    const id=keyOf('story-placement',event);
    return [{id,hash:digest(canonical({story,when,evidence})),event,when,years}];
  });
  const placements=selectRevisions(candidates,policy,c=>c);
  const timeline=placements.selected.map(({record:{event,when,years},review})=>({event,when,years,reviewed:!!review}));
  for(const row of timeline)for(const y of row.years)attached.add(y.ref);
  return {target:policy.target,held,passageRevisions:passages.revisions,revisions:candidates.map(c=>({record:c.id,revision:c.hash})),excluded:placements.excluded,
    reader:{passages:passages.selected,people,places,directory,timeline,yearAccounts,battleYears,battlePlaces,placeTies,source,
      properties(id:string){
        return (people.get(id)?.facts??[]).flatMap(f=>f.evidence.map(ref=>({id:f.id,predicate:f.predicate,role:f.role,value:f.value,ref})));
      },
      links(id:string){
        return [...outgoing.get(id)??[],...incoming.get(id)??[]].map(r=>{
          const accounts=r.evidence.map(ref=>({ref,attributedOnly:!!(people.get(r.source)?.attributedOnly||
            people.get(r.target)?.attributedOnly||claims.get(ref)?.evidence.assertion.status==='DISPUTED'),
            qualifiers:r.qualifiers.filter(q=>q.evidence.includes(ref))}));
          return {id:r.id,kind:r.kind,accounts,attributedOnly:accounts.some(a=>a.attributedOnly),
            other:r.source===id?r.target:r.source,direction:r.source===id?'outgoing':'incoming'};
        });
      },
    }};
}
