import { hasFormat } from '../assembly/projection';
import { readingDefinitions } from '../../../src/lib/glossary/registry';
import { ofBattle } from '../../../src/lib/model/types';
import { attendanceConflict,attendanceKinds } from '../extraction/historyLinks';
import { valueKey } from '../../glossary/values';
import { vocabularyReview } from '../vocabularyReview';
import { relationshipNames } from '../resolution/relationshipNames';
import { researchIdentities,reviewedMatches } from './identityMatches';
import { personAudit } from './personAudit';
import { nameKey } from '../resolution/identity';
import { nameFromMention } from '../../../src/lib/model/name';
import { entityGaps } from './entityGaps';
import linkHolds from '../../../data/graph/holds/history-link-holds.json';
import eventHolds from '../../../data/graph/holds/event-type-holds.json';
import personHolds from '../../../data/graph/holds/person-holds.json';
import { reviewedIds,sourceBaseline,sourceGraph,sourceOf,type Source } from './sourceCoverage';
import { candidatePassages,scanPeople } from '../extraction/people';
import { nameCandidates } from './nameCandidates';
import { execFileSync } from 'node:child_process';
import { mkdirSync,readFileSync,writeFileSync } from 'node:fs';
import { join } from 'node:path';
import type { AppBattle } from '../../../shared/battles/battle';
import { BATTLES } from '../../../shared/history';
import { allPeople } from '../../../shared/peopleDirectory';
import { baseline,status } from '../lock';
import type { AppPerson } from '../../../shared/tarajim';
import { loadIdentities } from '../../../src/lib/catalog/identity';
import { loadCatalog } from '../../../src/lib/catalog/loadCatalog';
import { titleCoverage } from './titleCoverage';
import { withDatabase } from '../../../src/lib/model/buildDatabase';
import { battleAssertions,storyLinks,rosterLinks,id,triple,statedPlaces,type Written } from './compareMain';
import { canonical,digest,openPackage,type Graph } from '../assembly/package';
import { holds,roleIndex } from '../extraction/eventRoles';
import { storyReferences } from '../extraction/catalogStories';
import { initialGraph } from '../assembly/core';
import { enrich } from '../assembly/build';
import { publicationInput } from '../assembly/researchReadings';
import { decisions as reviewDecisions,readAnnotations,recoverEvidence } from '../extraction/historyRecovery';
import { reconciliation } from './reconcile';
import { packageIdentity,verify } from '../assembly/package';
import { writers } from '../writers';
import { jsonWriter } from '../writers/json';

const output='.cache/graph/evaluation';
const baselineInputs=['data/entities','data/catalog','data/graph/decisions/history','data/works'];
const key=(kind:string,from:string,to:string)=>canonical([kind,...(['MARRIED','SIBLING_OF','PATERNAL_COUSIN'].includes(kind)?[from,to].sort():[from,to])]);
const relation=(row:Written)=>key(...triple(row) as [string,string,string]);

export function profileEvent(slug:string,events:Set<string>,battles:Set<string>){
  return (events.has(slug)&&!battles.has(slug)?'event:':'battle:')+slug;
}

type Profile=Pick<AppPerson,'slug'|'battles'|'absentFrom'|'ayat'|'parents'|'children'|'spouses'|'siblings'|'cousins'|'companionOf'>;

export function baselineRows(people:Profile[],battles:Pick<AppBattle,'slug'|'present'|'martyrs'|'sides'>[],catalog:Awaited<ReturnType<typeof loadCatalog>>) {
  const eventIds=new Set(catalog.events.map(e=>e.slug));
  const battleIds=new Set(catalog.battles.map(b=>b.slug));
  const rows=withDatabase(catalog,db=>[
    ...statedPlaces(db,battleIds),...battleAssertions(db,battleIds),
    ...storyLinks(db),
  ]);
  rows.push(...battles.flatMap(rosterLinks));
  for(const p of people) {
    for(const [t,list] of [['PARTICIPATED_IN',p.battles],['ABSENT_FROM',p.absentFrom]] as const)
      for(const b of list) if(b.slug) rows.push({source:profileEvent(b.slug,eventIds,battleIds),t,target:'person:'+p.slug,src:[b.id??'phone:person#'+p.slug]});
    for(const a of p.ayat) if(a.value) rows.push({source:'person:'+p.slug,t:a.kind==='ABOUT'?'ABOUT_AYAH':a.kind,target:'ayah:'+a.value,src:[a.id??'phone:person#'+p.slug]});
  }
  const ties=[['parents','CHILD_OF'],['children','CHILD_OF'],['spouses','MARRIED'],['siblings','SIBLING_OF'],
    ['cousins','PATERNAL_COUSIN'],['companionOf','COMPANION_OF']] as const;
  for(const p of people)for(const [field,t] of ties)for(const link of p[field]){
    if(link.slug===p.slug)continue;
    const [a,b]=field==='children'?[link.slug,p.slug]:[p.slug,link.slug];
    rows.push({source:'person:'+a,t,target:'person:'+b,src:[link.id??'phone:person#'+p.slug]});
  }
  return rows;
}

export function index(graph:Graph) {
  const edges=new Map<string,string[]>(),context=new Map<string,Set<string>>();
  const refs=new Map<string,Set<string>>();
  const claims=new Map(graph.evidence.map(({evidence})=>[evidence.id,evidence]));
  const reviewed=reviewedIds(graph);
  for(const e of graph.relations) {
    const k=key(e.kind,e.source,e.target);
    edges.set(k,[...edges.get(k)??[],e.id]);
    const support=refs.get(k)??new Set<string>();
    for(const ref of e.evidence)support.add(ref);
    refs.set(k,support);
  }
  for(const ref of storyReferences(graph)) {
    const k=ref.kind==='mention'?key('INVOLVED_IN',ref.person,ref.event):
      ref.kind==='speaker'?key('SPEAKS_IN',ref.person,ref.event):key('REVEALED_ABOUT',ref.verse,ref.person);
    const [type,book,n,start,end]=JSON.parse(ref.report);
    const source=type==='PAGE'?book+' vol. '+n+' pp. '+start+'–'+end:book+' '+n+', route '+(ref.route+1);
    const basis=ref.kind!=='speaker'?'':ref.witness?
      ref.witness.source+' '+ref.witness.volume+'/'+ref.witness.page:ref.teller?'first-person teller':'named lead';
    const targets=[k];
    if(ref.kind==='speaker'&&type==='REPORT') targets.push(key('SPEAKS_IN',ref.person,ref.report));
    for(const target of targets) {
      if(!context.has(target)) context.set(target,new Set());
      context.get(target)!.add(source+', offsets '+ref.start+'–'+ref.end+
        (ref.kind==='speaker'?', turn '+(ref.turn+1)+' · '+basis:''));
    }
  }
  type Reading={basis:string;citation:string;passage:string;criterion?:string;predicate?:string};
  const linkReadings=new Map<string,Reading[]>();
  function append(k:string,reading:Reading){
    linkReadings.set(k,[...linkReadings.get(k)??[],reading]);
  }

  for(const {kind,source:from,target:to,evidence,qualifiers} of graph.relations){
    if(kind!=='HAPPENED_AT' && !ofBattle(kind))continue;
    for(const ref of evidence){
      const record=claims.get(ref);
      if(!record)continue;
      for(const {report,quotes} of record.statements){
        const frame=record.citations.filter(c=>report.frame?.includes(c.selector.id)).map(c=>c.raw);
        for(const q of quotes)append(key(kind,from,to),{
          predicate:kind,basis:[...frame,...(ofBattle(kind)?[record.assertion.status,...qualifiers.filter(q=>q.evidence.includes(ref)).map(q=>q.predicate+' «'+q.value+'»')]:[])].join(' '),
          citation:(sourceOf(q.witness.slug)==='siyar'?'Siyar':q.witness.slug)+' '+q.volume+'/'+q.page,
          passage:q.raw
        });
      }
    }
  }
  function readingsFor(k:string){
    const [kind,from,to]=JSON.parse(k);
    if(attendanceKinds.includes(kind)&&attendanceConflict(p=>edges.has(key(p,from,to)))){
      const readings=attendanceKinds.flatMap(p=>linkReadings.get(key(p,from,to))??[]);
      return {conflicting:true,readings,basis:'Sources disagree about attendance. Each account retains its attribution.'};
    }
    const readings=linkReadings.get(k);
    return {conflicting:false,readings,basis:readings?.map(r=>r.basis).join(' ')};
  }
  for(const {payload:p} of graph.witnesses??[]){
    if('passages' in p){
      append(key(p.predicate,p.person,p.event),{predicate:p.predicate,basis:p.role,criterion:p.criterion,
        citation:p.passages.map(t=>sourceOf(p.source)==='sahih'?t.anchor:'Siyar '+t.anchor).join(', '),passage:p.passages.map(t=>t.passage).join('\n')});
    }
    if('origin' in p&&p.origin==='catalog')for(const v of p.verses){
      if(v.kind!=='REVEALED_ABOUT'||!v.about)continue;
      const [s,a]=v.from.split(':').map(Number);
      const quote=v.quote;
      const range=v.from===v.to?v.from:v.from+'–'+v.to;
      const extras='evidence' in v?v.evidence.flatMap(e=>
        'volume' in e&&e.volume&&e.source==='siyar-alam-al-nubala-risalah'&&e.quote!==quote?
          ['Siyar '+e.volume+'/'+e.page+' · '+e.quote]:[]):[];
      for(let n=a;n<=Number(v.to.split(':')[1]);n++){
        const k=key('REVEALED_ABOUT',id('ayah:'+s+':'+n),id('person:'+v.about));
        if(edges.has(k))append(k,{basis:p.name+' · Revelation attributed in the report for '+range,
          citation:JSON.parse(p.report).slice(1).join(' '),passage:[quote,...extras].join('\n')});
      }
    }
  }
  const reviews=new Map<string,{decision:string;reason:string;citation:string;passage:string}>();
  const stories=(graph.witnesses??[]).flatMap(({payload:p})=>'origin' in p&&p.origin==='catalog'?[p]:[]);
  const decisions=roleIndex(stories);
  for(const story of stories) for(const row of decisions.get(story.id)??[]) {
    const k=key('INVOLVED_IN',id('person:'+row.person),story.event);
    const start=story.moments[row.moment].start,end=story.moments[row.through??row.moment].end;
    if(!!row.role!==edges.has(k)) throw Error('role decision mismatch '+k);
    const chain=row.hold==='narrator'&&'chainText' in story?story.chainText:undefined;
    const citation=row.source+(chain?' · narration chain and offsets ':' · offsets ')+start+'–'+end+(row.identity?' · identity in '+row.identity:'');
    reviews.set(k,{decision:row.hold??row.criterion??'role',reason:row.role??holds[row.hold!],citation,
      passage:(chain?chain+'\n':'')+story.quote.slice(start-story.start,end-story.start)});
  }
  const payloads=new Map(graph.witnesses?.map(w=>[w.id,w.payload]));
  function supportFor(ids:readonly string[]){
    const records=ids.flatMap(ref=>claims.get(ref)??[]);
    const citations=records.flatMap(e=>e.statements.flatMap(s=>s.quotes.map(q=>q.witness.slug+' '+q.volume+'/'+q.page)));
    for(const ref of ids){
      const p=payloads.get(ref);
      if(!p)continue;
      if('passages' in p)for(const t of p.passages)citations.push(p.source+' '+t.anchor);
      if('paragraphHash' in p)citations.push(p.source+' '+p.anchor);
      const report='story' in p?payloads.get(canonical(['canonical',p.story])):p;
      if(report&&'report' in report){
        const [type,book,n,start,end]=JSON.parse(report.report);
        citations.push(type==='PAGE'?book+' vol. '+n+' pp. '+start+'–'+end:book+' '+n);
      }
    }
    return {
      proposed:records.some(r=>r.assertion.status==='PROPOSED'),
      disputed:records.some(r=>r.assertion.status==='DISPUTED'),
      reviewed:ids.some(ref=>reviewed.has(ref)),
      citations:[...new Set(citations)]
    };
  }
  function support(k:string){
    const info=supportFor([...refs.get(k)??[]]);
    if(reviews.get(k)?.decision==='role')info.proposed=true;
    return {logicalKey:k,...info};
  }
  return {edges,context,reviews,readingsFor,support,supportFor,entities:new Set(graph.entities.map(e=>e.id))};
}

type Decision={triple?:string;disposition:string;keys:string[]};
type Row={
  logicalKey?:string;
  reverseEndpoints?:boolean;
  propertyStatus?:{proposed:boolean;disputed:boolean;reviewed:boolean};
  citations?:string[];
  elsewhere?:string[];
  reviewed?:boolean;
  disputed?:boolean;conflicting?:boolean;correctedPerson?:string;modelRole?:'INVOLVED_IN';storyCorrection?:'Narration only'|'Incidental mention';classification?:{name:string;state:'assigned'|'suggested'|'deferred'|'unread';detail:string};hasPin?:boolean;properties?:string[];nameAudit?:{derived:boolean;disputedClaims:string[];reason:string;name:string;spans:string[]};canonicalItem?:string;identityChange?:'record'|'correction';replacement?:boolean;gap?:string;readings?:{predicate?:string;citation:string;passage:string;basis:string;reused:boolean;criterion?:string}[];personOrigin?:'legacy'|'fresh'|'candidate'|'unlocated';candidate?:{anchor:string;quote:string};evidence?:readonly string[];proposed?:boolean;scope:string;family:string;item:string;source:string;before:boolean;after:boolean;reason:string;missing:string[];context:boolean;edges:string[];review?:{decision:string;citation:string;passage:string};locations?:string[];missingBefore?:string[]};

export function compareRows(scope:string,rows:Written[],before:ReturnType<typeof index>,after:ReturnType<typeof index>,decisions:Decision[]):Row[] {
  const groups=Object.groupBy(rows,relation);
  return Object.entries(groups).map(([k,group])=>{
    const r=group![0], [kind,from]=triple(r);
    const source=[...new Set(group!.flatMap(x=>[...x.src,...x.at?[x.at]:[]]))];
    const missing=[r.source,r.target].filter(end=>!after.entities.has(id(end)));
    const edges=after.edges.get(k)??[],context=after.context.has(k);
    const review=decisions.filter(d=>d.triple===k);
    const notes=[...new Set(review.map(d=>d.disposition==='unsupported model predicate'?'Legacy claim has no assertion mapping for '+kind:d.disposition))];
    const held=source.includes('legacy-unreviewed');
    const reading=after.readingsFor(k);
    const hold=edges.length?undefined:linkHolds.find(h=>key(h.predicate,id('person:'+h.person),id('event:'+h.event))===k);
    const correctedPerson=hold?.correctedPerson;
    const excluded=r.t==='IN_EVENT'&&!edges.length?after.reviews.get(k)?.decision:undefined;
    const alternateRole=hold&&!correctedPerson&&kind==='PARTICIPATED_IN'
      ?after.readingsFor(key('INVOLVED_IN',id(r.target),id(r.source))).readings:undefined;
    const alternative=correctedPerson?after.readingsFor(key(kind,id('person:'+correctedPerson),id(r.source))).readings:alternateRole;
    const reason=reading?.basis??(hold?hold.basis:edges.length?before.edges.has(k)?'Existing graph edge':r.t==='SPEAKS_IN'?'Attributed speech in a report about the event':'Reused catalog selection':
      context?r.t==='SPEAKS_IN'?'Named turn retained. No separate speaker edge':
        r.t==='IN_EVENT'?'Mention retained. A role requires a separate reading':'Named in verse evidence. No person assertion':
      notes.length?notes.join(' / '):held?'Unreviewed legacy source':
      ['SAID','ABOUT','SAID_AT'].includes(r.t)?missing.some(s=>s.startsWith('utterance:'))?'No utterance projection':'Utterance present. Relationship pending review':
      kind==='HAPPENED_AT'?missing.some(m=>m.startsWith('place:'))?'Missing place':'Place present. Battle location needs separate evidence':r.t==='IN_MOMENT'?'No battle moment projection':
      source.some(s=>s.startsWith('siyar-'))&&!source.some(s=>s.startsWith('hadith:'))?'Siyar page selection outside Sahih adapter':
      r.t==='IN_EVENT'?'Catalog person claim without a projected role':
      kind==='PARTICIPATED_IN'||kind==='ABSENT_FROM'?'Roster or profile has no matching projected attendance assertion':
      'No matching assertion in selected inputs');
    return {scope,family:linkFamily(r.t,r.source),item:r.source+' → '+r.target,reverseEndpoints:from!==id(r.source),
      source:[...new Set([...source,...review.flatMap(d=>d.keys)])].join(', '),before:before.edges.has(k),after:!!edges.length,context,edges,missing,missingBefore:[r.source,r.target].filter(end=>!before.entities.has(id(end))),locations:[...after.context.get(k)??[]],
      correctedPerson:alternative?correctedPerson:undefined,modelRole:alternateRole?'INVOLVED_IN':undefined,
      storyCorrection:excluded==='narrator'?'Narration only':excluded==='incidental'?'Incidental mention':undefined,
      conflicting:reading.conflicting,
      readings:(reading.readings??alternative)?.map(r=>({...r,reused:!alternative})),
      ...after.support(k),
      review:after.reviews.get(k),reason:after.reviews.get(k)?.reason??(held&&!edges.length&&notes.length?'Unreviewed legacy source. '+reason:reason)};
  });
}

function label(value:string) {
  const [kind,...parts]=JSON.parse(value);
  return [kind.toLowerCase(),...parts].join(':');
}

export function difference(r:Row,additional=false){
  if(r.scope==='Main links'&&!r.after){
    if(r.modelRole)return 'improved';
    if(r.storyCorrection||r.correctedPerson)return 'correction';
  }
  if(additional)return 'added';
  if(!r.after)return 'missing';
  if(r.family==='IN_EVENT'&&r.scope==='Main links')return 'equivalent';
  return r.identityChange??'matched';
}

export function markOtherSources(scoped:Row[],full:Row[]){
  const supported=new Map(full.filter(r=>r.logicalKey&&r.after).map(r=>[r.logicalKey,r]));
  for(const r of scoped){
    if(r.after||!r.logicalKey)continue;
    const match=supported.get(r.logicalKey);
    if(!match)continue;
    const citations=[...match.citations??[]];
    if(match.scope==='Titles')citations.push(...match.locations??[]);
    if(!citations.length&&match.review)citations.push(match.review.citation);
    r.elsewhere=citations.length?[...new Set(citations)]:match.edges;
    r.reason='No match in this source. The full graph has support elsewhere.';
  }
}

export function comparisonRows(rows:Row[],extra:Row[],full:Row[]=rows){
  const replacements=new Set<string>();
  function replacement(r:Row){
    if(r.scope!=='Main links'||r.after||(!r.modelRole&&!r.correctedPerson))return;
    const [event,person]=r.item.split(' → ');
    const subject=r.correctedPerson?'person:'+r.correctedPerson:person;
    const newItem=subject+' → '+label(id(event));
    const newFamily=r.modelRole??r.family;
    replacements.add(key(newFamily,id(subject),id(event)));
    return {newItem,newFamily};
  }
  if(full!==rows)for(const row of full)replacement(row);
  const baseline=rows.map(r=>({...r,change:difference(r),...replacement(r)}));
  const additions=extra.filter(r=>{
    if(r.scope!=='Main links')return true;
    const [from,to]=r.item.split(' → ');
    return !replacements.has(r.logicalKey??key(r.family,id(from),id(to)));
  });
  return {rows:baseline,extra:additions.map(r=>({...r,change:difference(r,true)}))};
}

function linkFamily(predicate:string,subject:string){
  return predicate==='REVEALED_ABOUT'?predicate+' · '+subject.split(':')[0]:predicate;
}

export function additions(input:Written[],entities:Map<string,string>,graph:Graph,after:ReturnType<typeof index>) {
  const formats=new Map(graph.entities.flatMap(e=>{
    const format=e.facts.find(f=>f.predicate==='TYPE'&&f.role==='format')?.value;
    return e.kind==='REPORT'&&typeof format==='string'?[[e.id,format] as const]:[];
  }));
  const display=(id:string)=>formats.has(id)?[formats.get(id)!.toLowerCase(),...JSON.parse(id).slice(1)].join(':'):label(id);
  const main=new Set(input.map(relation)),known=new Set([...entities.keys()].map(id));
  const extra:Row[]=[];
  const outside:Record<string,number>={};
  const skip=(family:string)=>{outside[family]=(outside[family]??0)+1};
  const evidence=new Map(graph.relations.map(e=>[e.id,e.evidence]));
  for(const [k,edges] of after.edges) {
    if(main.has(k)) continue;
    const [family,from,to]=JSON.parse(k);
    if(family==='HAS_READING') {skip(family);continue}
    const locations=[...after.context.get(k)??[]];
    const reading=after.readingsFor(k);
    const review=after.reviews.get(k);
    const speaker=family==='SPEAKS_IN'&&formats.get(to)==='HADITH';
    if(speaker&&!locations.length) throw Error('missing speaker location');
    extra.push({...after.support(k),scope:'Main links',family:linkFamily(family,display(to)),item:display(from)+' → '+display(to),
      source:speaker?'Attributed speech in this hadith':'Research graph',before:false,after:true,
      context:!!locations.length,review,conflicting:reading.conflicting,readings:reading.readings?.map(r=>({...r,reused:false})),reason:review?.reason??reading?.basis??'No corresponding link in the baseline',missing:[],edges,locations,
      evidence:[...new Set(edges.flatMap(edge=>evidence.get(edge)!))]});
  }
  for(const e of graph.entities) {
    if(known.has(e.id)) continue;
    const family=hasFormat(e,'UTTERANCE')?'UTTERANCE':e.kind;
    if(!['PERSON','EVENT','PLACE','UTTERANCE'].includes(family)) {skip(String(e.facts.find(f=>f.predicate==='TYPE'&&f.role==='format')?.value??family));continue}
    extra.push({scope:'Entities',family:family.toLowerCase(),item:display(e.id),source:'Research graph',
      before:false,after:true,context:false,reason:'No corresponding ID in the baseline',missing:[],edges:[],evidence:e.attestations});
  }
  return {extra,outside};
}

export function coverageOwners(){
  const owners=new Map<string,string>();
  for(const d of readingDefinitions()){
    owners.set(d.id.toUpperCase(),d.domain);
    if(d.kind==='entity')for(const type of Object.keys(d.types))if(!owners.has(type))owners.set(type,d.domain);
  }
  return owners;
}

export function domainFor(family:string,owners:Map<string,string>) {
  const name=family.split(' · ')[0].toUpperCase();
  const aliases:Record<string,string>={IN_EVENT:'INVOLVED_IN',RECITED:'RECITED_IN',
    ABOUT:'ABOUT_PERSON',SAID_AT:'SAID_DURING',IN_MOMENT:'EVENT'};
  const predicate=aliases[name]??name;
  const owner=owners.get(predicate);
  if(!owner) throw Error('unmapped comparison family '+family);
  return owner;
}

export function containsName(passage:string,name:string){
  const key=nameKey(name),text=' '+nameKey(passage)+' ';
  return key.includes(' ')&&[key,'و'+key,'ف'+key].some(form=>text.includes(' '+form+' '));
}

export function propertyDetails(facts:Graph['entities'][number]['facts'],
  claims:ReadonlyMap<string,Graph['evidence'][number]['evidence']>,reviewed:ReadonlySet<string>,refs?:ReadonlySet<string>){
  const properties:string[]=[];
  const status={proposed:false,disputed:false,reviewed:false};
  for(const fact of facts){
    const evidence=fact.evidence.filter(ref=>!refs||refs.has(ref));
    if(!evidence.length)continue;
    const label=[fact.predicate,fact.role,fact.value].filter(v=>v!==undefined).join(' · ');
    const records=evidence.flatMap(ref=>claims.get(ref)??[]).filter(({assertion})=>{
      return assertion.predicate===fact.predicate&&assertion.role===fact.role;
    });
    if(!records.length)properties.push(label);
    for(const record of records){
      const {assertion,unit}=record;
      const heading='yearFrom' in assertion.value && assertion.value.yearFrom?' · chapter heading':'';
      const decisions=record.reportJudgments?.filter(j=>j.effect==='SET_ASIDE').map(j=>{
        const reach={all:'all support routes',partial:'some support routes',unresolved:'support unresolved'}[j.reach];
        const target='report' in j?'report '+j.report+' ('+reach+')':'this reading';
        const quotes=j.verdict.quotes.map(q=>q.volume+'/'+q.page+' «'+q.raw+'»').join(' ');
        return ' · Author set aside '+target+' '+quotes;
      }).join('');
      const checked=reviewed.has(record.id);
      status.proposed ||= assertion.status==='PROPOSED';
      status.disputed ||= assertion.status==='DISPUTED';
      status.reviewed ||= checked;
      properties.push(label+' · '+assertion.status+(checked?' · Reviewed':'')+heading+' · '+unit.id+'#'+assertion.id+
        (decisions??''));
    }
  }
  return {properties,propertyStatus:status.proposed||status.disputed||status.reviewed?status:undefined};
}

export function placeDetails(items:Row[],graph:Graph,{supportFor}=index(graph)){
  const witnesses=new Map(graph.witnesses?.map(w=>[w.id,w.payload]));
  const statements=new Map(graph.evidence.map(r=>[r.evidence.id,r.evidence]));
  const places=new Map(graph.entities.filter(e=>e.kind==='PLACE').map(e=>[e.id,e]));
  for(const row of items){
    if(row.scope!=='Entities'||row.family!=='place'||!row.after)continue;
    const place=places.get(id(row.item))!;
    const coordinates=new Set(place.facts.map(f=>f.predicate));
    row.hasPin=coordinates.has('LATITUDE')&&coordinates.has('LONGITUDE');
    row.readings=place.attestations.flatMap(ref=>{
      const p=witnesses.get(ref);
      const e=statements.get(ref);
      if(e)return e.statements.flatMap(s=>s.quotes.map(q=>({
        citation:(sourceOf(q.witness.slug)==='siyar'?'Siyar':q.witness.slug)+' '+q.volume+'/'+q.page,passage:q.raw,basis:e.assertion.predicate,reused:true,
      })));
      if(!p||!('place' in p))return [];
      return [{citation:p.citation,passage:p.passage,basis:p.basis,reused:p.reused}];
    });
    if(!row.readings.length)throw Error('missing place evidence '+row.item);
    row.evidence=place.attestations;
    const catalog=place.attestations.some(ref=>{
      const p=witnesses.get(ref);
      return p&&'place' in p&&p.reused&&p.source!=='geonames';
    });
    row.reason=catalog?'Matched the catalog place through its cited geography text. The original edition was not independently checked.':
      'Named in a cited passage. No coordinates required.';
    if(row.readings.some(r=>r.citation.startsWith('Siyar ')))row.reason+=' Identified in Siyar.';
    if(row.readings.some(r=>r.basis.startsWith('Estimated')))row.reason+=' Approximate map pin.';
    Object.assign(row,supportFor(place.attestations));
    row.proposed ||= row.readings.some(r=>!r.reused);
  }
}

export function eventStatus(name:string,assigned:string[],suggested:string[],reason?:string):NonNullable<Row['classification']>{
  if(assigned.length)return {name,state:'assigned',detail:assigned.join(', ')};
  if(suggested.length)return {name,state:'suggested',detail:suggested.join(', ')};
  if(reason)return {name,state:'deferred',detail:reason};
  return {name,state:'unread',detail:'No classification reviewed yet.'};
}

type Build={graph:Graph;build:string};

function comparisonBuild(graph:Graph):Build{
  verify(graph);
  return {graph,build:digest(canonical(packageIdentity(graph,writers)))};
}

async function phoneBaseline() {
  const state=status();
  if(!state.verified)throw Error('Coverage requires a verified phone database. '+state.actions.join('. '));
  const phone=baseline()!.phone.selection;
  const {openContent,phoneDb}=await import('../openContent');
  if(phoneDb.prepare('SELECT build FROM metadata').get()?.build!==phone)throw Error('Phone selection changed during coverage');
  await openContent();
  const people=allPeople();
  const catalog=await loadCatalog();
  const input=baselineRows(people,BATTLES,catalog);
  return {people,catalog,input,phone};
}

async function compareBuild(phase:'pages'|'reuse',main:string,base:Build,reuse:Build,decisions:Decision[],baselineData:Awaited<ReturnType<typeof phoneBaseline>>) {
  const before=index(base.graph),after=index(reuse.graph);
  const {people,catalog,input,phone}=baselineData;
  const rows=compareRows('Main links',input,before,after,decisions);
  const entities=new Map<string,string>();
  const endpoints=new Map<string,Set<string>>();
  for(const r of input)for(const end of [r.source,r.target]){
    const refs=endpoints.get(end)??new Set<string>();
    for(const ref of r.src)refs.add(ref);
    endpoints.set(end,refs);
  }
  for(const [end,refs] of endpoints)entities.set(end,[...refs].join(', '));
  for(const slug of loadIdentities().keys()) entities.set('person:'+slug,'data/entities/people/'+slug+'.json');

  for(const [type,list] of [['event',catalog.events],['battle',catalog.battles],['place',catalog.places??[]],['utterance',catalog.utterances]] as const)
    for(const {slug} of list) entities.set(type+':'+slug,(type==='utterance'?'data/catalog/':'data/entities/')+type+'s/'+slug+'.ts');
  const profiles=new Set(people.map(p=>'person:'+p.slug));
  const eventReports=new Set(catalog.events.filter(e=>e.reports?.length).map(e=>'event:'+e.slug));
  for(const [item,source] of entities) {
    const family=item.split(':')[0],present=after.entities.has(id(item));
    const why:Record<string,string>={event:eventReports.has(item)?'Only non-Sahih reports available':'No report selection to project',
      person:'Identity exists without a selected graph attestation',battle:'No projected assertion attests this battle',place:'No place projection',
      utterance:'No utterance projection'};
    rows.push({scope:'Entities',family:profiles.has(item)?'person · profile':family,item,source,before:before.entities.has(id(item)),after:present,
      reason:present?before.entities.has(id(item))?'Existing node':family==='person'?'Identified in a selected report':'Reused catalog event':why[family]??'No matching canonical ID',missing:[],context:false,edges:[]});
  }

  const identities=loadIdentities();
  const {lookup,matches}=researchIdentities(reuse.graph,identities);
  const compared=new Map(entities);
  for(const [item,match] of matches)if(match.replacement)compared.set(match.canonicalItem,entities.get(item)!);
  const {extra,outside}=additions(input,compared,reuse.graph,after);
  const graphNames=new Map(reuse.graph.entities.filter(e=>e.kind==='PERSON').map(e=>[e.id,e.facts.find(f=>f.predicate==='NAME'&&f.role==='full'||f.predicate==='KUNYA')?.value]));
  const direct=new Map<string,{citation:string;passage:string;decision:string}>();
  const reports=new Map(reuse.graph.witnesses?.map(w=>[w.payload.id,w.payload]));
  for(const {payload:p} of reuse.graph.witnesses??[]){
    if(!('action' in p)||!p.identity)continue;
    const report=reports.get(p.identity);
    if(!report||!('hadith' in report))continue;
    if(!p.naming)continue;
    const person=JSON.parse(p.person)[1],name=nameFromMention(p.naming.exact,person);
    if(lookup(name).size!==1||!lookup(name).has(person))continue;
    if(report.hadith.routes.some(r=>r.text.includes(p.naming!.context)))
      direct.set(p.person,{citation:JSON.parse(p.identity).slice(1).join(':'),passage:p.naming.context,decision:'identity'});
  }
  const roles=new Set(reuse.graph.witnesses?.filter(w=>'action' in w.payload).map(w=>w.id));
  const roleOnly=new Set(reuse.graph.entities.filter(e=>e.attestations.length&&e.attestations.every(ref=>roles.has(ref))).map(e=>e.id));
  const personRoles=new Map(rows.filter(r=>r.scope==='Main links'&&r.review&&r.after)
    .map(r=>[r.item.split(' → ')[1],r]));
  for(const r of rows) {
    if(r.scope==='Entities'&&roleOnly.has(id(r.item))) {
      const role=personRoles.get(r.item);
      if(!role) throw Error('missing role for '+r.item);
      const evidence=direct.get(id(r.item));
      if(evidence){
        r.review=evidence;
        r.proposed=false;
        r.reason='Named directly in '+evidence.citation+'. The event role is a separate decision.';
        continue;
      }
      r.proposed=role.proposed;
      r.review=role.review;
      r.reason='Identified through an event role in '+role.item.split(' → ')[0];
    }
  }
  const priorMatches=reviewedMatches(base.graph);
  for(const row of rows){
    const match=matches.get(row.item);
    if(row.scope!=='Entities'||!match)continue;
    const target=rows.find(r=>r.scope==='Entities'&&r.item===match.canonicalItem);
    if(match.replacement?!!target:!target?.after||target.proposed||target.canonicalItem)throw Error('unconfirmed identity '+match.canonicalItem);
    Object.assign(row,match,{before:priorMatches.has(row.item),after:true});
  }
  if(phase==='pages'){
    const gap=entityGaps(catalog);
    for(const r of rows)if(r.scope==='Entities'&&!r.after&&!r.item.startsWith('person:'))Object.assign(r,gap(r.item));
    const holds=new Map(Object.entries(personHolds));
    const missing=rows.filter(r=>r.scope==='Entities'&&r.family.startsWith('person')&&!r.after);
    const names=new Map(missing.map(r=>[r.item,identities.get(r.item.slice(7))!.name]));
    const matches=nameCandidates(names,candidatePassages(scanPeople('incremental').pages));
    for(const r of missing){
      const found=matches.get(r.item);
      r.gap='identity';
      r.personOrigin=found?'candidate':'unlocated';
      r.reason=names.get(r.item)+' · '+(found?'Check identity in context and exclude transmission-only mentions.':'No multiword name match in the scanned candidates. Check variants and source scope.');
      if(holds.has(r.item.slice(7)))r.reason=names.get(r.item)+' · '+holds.get(r.item.slice(7));
      if(found){
        const [anchor,quote]=found.entries().next().value!;
        r.candidate={anchor,quote};
        r.locations=[...found.keys()].map(key=>'Siyar '+key);
      }
    }
    const readings=new Map(reuse.graph.witnesses?.flatMap(({payload:p})=>'paragraphs' in p?[[p.event,p] as const]:[]));
    for(const row of rows){
      if(row.scope!=='Entities'||!['event','battle'].includes(row.family)||!row.after)continue;
      const reading=readings.get(id(row.item));
      if(!reading)continue;
      row.reason=reading.name+' · Siyar · '+reading.basis;
      row.readings=reading.paragraphs.map(({anchor,passage})=>({
        citation:'Siyar '+anchor,passage,basis:reading.basis,reused:false
      }));
    }
    for(const row of rows){
      if(row.scope!=='Entities'||row.family!=='utterance'||!row.after)continue;
      const p=reports.get(id(row.item));
      if(!p||!('excerpts' in p))throw Error('missing utterance evidence '+row.item);
      row.reason='Reused '+p.utteranceKind.toLowerCase()+' from Siyar. Attribution and occasion are separate links.';
      row.readings=p.excerpts.flatMap((spans,i)=>spans.map(s=>({
        citation:'Siyar '+s.volume+'/'+s.range+' · '+s.claim,passage:s.text,reused:true,
        basis:'Excerpt '+(i+1)+' of '+p.excerpts.length+' · source characters ['+s.start+', '+s.end+')'
      })));
    }
    const mentions=Object.groupBy(reuse.graph.witnesses?.flatMap(({payload:p})=>'paragraphHash' in p?[p]:[])??[],p=>p.person);
    for(const r of rows){
      if(r.scope!=='Entities'||!r.item.startsWith('person:'))continue;
      const selected=mentions[(r.replacement?r.canonicalItem!:r.item).slice(7)];
      if(!selected)continue;
      if(!r.after)throw Error('missing proposed person '+r.item);
      r.readings=selected.map(p=>({citation:'Siyar '+p.anchor+(p.nextHash?'–p'+(Number(p.anchor.split('-p')[1])+1):'')+' · '+p.exact+(p.legacyClaim?' · '+p.legacyClaim:''),
        passage:[p.quote,p.continuation].filter(Boolean).join('\n'),basis:['name' in p?p.name:undefined,p.basis,p.kunya?.support].filter(Boolean).join(' · '),reused:!!p.legacyClaim}));
      r.personOrigin=selected.some(p=>p.legacyClaim)?'legacy':'fresh';
      const accepted=selected.find(p=>p.status==='accepted');
      r.proposed=!r.before&&!accepted;
      if(r.replacement)continue;
      if(accepted?.resolution==='name'&&accepted.reportedVariant){
        r.reason='The source gives two readings for one person. '+accepted.name+' أو '+accepted.reportedVariant+' · '+accepted.basis;
        continue;
      }
      r.reason=(accepted?.resolution==='context'?'Resolved by family context. ':accepted?.resolution==='name'?'Uncontested name. ':accepted?.nextHash?'Accepted across a heading and its continuation. ':accepted?'Accepted by the three-generation rule. ':r.before?'Additional evidence for an existing ID. ':'Proposed identity. ')+(accepted??selected[0]).basis;
    }
  }
  const hadithSpeakers=extra.filter(r=>r.family==='SPEAKS_IN'&&r.item.includes(' → hadith:')).map(r=>({...r,scope:'Hadith speakers',family:r.item.split('hadith:')[1].split(':')[0]}));
  const owners=coverageOwners();
  const assign=(r:Row)=>({...r,domain:domainFor(r.family,owners)});
  placeDetails([...rows,...extra],reuse.graph,after);
  const graphNodes=new Map(reuse.graph.entities.map(e=>[e.id,e]));
  const claims=new Map(reuse.graph.evidence.map(e=>[e.evidence.id,e.evidence]));
  const reviewed=reviewedIds(reuse.graph);
  const properties=(r:Row,refs?:Set<string>)=>propertyDetails(graphNodes.get(id(r.canonicalItem??r.item))?.facts??[],claims,reviewed,refs);
  for(const r of [...rows,...extra])if(r.scope==='Entities'&&r.after)Object.assign(r,properties(r));
  function compareTitles(book?:Source){
    const previous=new Set(titleCoverage(base.graph,[],book).extra.map(r=>r.logicalKey));
    const titles=titleCoverage(reuse.graph,people,book);
    for(const row of [...titles.rows,...titles.extra])row.before=previous.has(row.logicalKey);
    return titles;
  }
  const titles=compareTitles();
  rows.push(...titles.rows);
  extra.push(...titles.extra);
  const displayNames:Record<string,string>={};
  for(const [slug,person] of identities)displayNames['person:'+slug]=person.name;
  for(const {slug,name} of catalog.events)displayNames['event:'+slug]=name;
  for(const {slug,name} of catalog.battles)displayNames['battle:'+slug]=displayNames['event:'+slug]=name;
  for(const e of graphNodes.values())if(e.kind==='PERSON'){
    const name=e.facts.find(f=>f.predicate==='NAME'&&f.role==='full')??e.facts.find(f=>f.predicate==='KUNYA');
    if(name)displayNames[label(e.id)]??=String(name.value);
  }
  const report={displayNames,...(phase==='pages'?{vocabulary:dashboardVocabulary(vocabularyReview(reuse.graph))}:{}),main,phone,base:base.build,reuse:reuse.build,phase,rows:rows.map(assign),hadithSpeakers,extra:extra.map(assign),outside,inventory:Object.entries(outside).map(([kind,count])=>({kind,count,domain:domainFor(kind,owners)}))};
  const sources=[];
  if(phase==='pages'){
    const baseline=sourceBaseline(input,catalog,people);
    for(const book of ['sahih','siyar'] as Source[]){
      const expected=baseline(book);
      const scoped=sourceGraph(reuse.graph,book);
      const refs=new Set([
        ...scoped.evidence.map(r=>r.evidence.id),
        ...scoped.witnesses?.map(w=>w.id)??[]
      ]);
      const selected=index(scoped),original=index(sourceGraph(base.graph,book));
      const nameWitnesses=new Set(reuse.graph.witnesses?.filter(w=>'paragraphHash' in w.payload).map(w=>w.id));
      const onlyRoles=new Set(scoped.entities.filter(e=>e.attestations.some(k=>refs.has(k)&&roles.has(k))&&
        e.attestations.every(k=>!refs.has(k)||roles.has(k)||nameWitnesses.has(k))).map(e=>e.id));
      const scopedRows=compareRows('Main links',expected.links,original,selected,[]);
      const sourceName=book==='sahih'?'Sahih':'Siyar';
      for(const row of scopedRows){
        if(!row.after&&row.family==='PARTICIPATED_IN')row.reason='Full comparison · '+row.reason;
      }
      for(const r of rows){
        if(r.scope!=='Entities'||!expected.entities.has(r.item))continue;
        const present=selected.entities.has(id(r.canonicalItem??r.item));
        const matched=original.entities.has(id(r.canonicalItem??r.item));
        const item:Row={
          scope:r.scope,family:r.family,item:r.item,source:[...expected.entities.get(r.item)!].join(', '),
          canonicalItem:r.canonicalItem,identityChange:r.identityChange,replacement:r.replacement,
          before:matched,after:present,...present&&properties(r,refs),
          reason:present?'Attested in '+sourceName+' or linked by a cited relationship.':'No matching ID in '+sourceName+'.',
          missing:[],context:false,edges:[]
        };
        if(present&&book==='siyar'&&r.readings?.some(t=>t.citation.startsWith('Siyar '))){
          item.readings=r.readings.filter(t=>t.citation.startsWith('Siyar '));
          item.personOrigin=r.personOrigin;
          item.proposed=r.proposed;
          item.reason=item.readings[0].basis;
        }
        const role=scopedRows.find(link=>link.review&&link.after&&link.item.endsWith(' → '+r.item));
        let named=book==='sahih'&&present?direct.get(id(r.item)):undefined;
        if(book==='sahih'&&present&&!named&&role?.review&&onlyRoles.has(id(r.item))){
          const slug=r.item.slice(7),name=graphNames.get(id(r.item));
          if(typeof name==='string'&&lookup(name).size===1&&lookup(name).has(slug)&&containsName(role.review.passage,name)){
            named={...role.review,decision:'identity'};
          }
        }
        item.review=named??(present&&role&&onlyRoles.has(id(r.item))?role.review:undefined);
        if(named)item.reason='Named directly in '+named.citation+'. The event role is a separate decision.';
        if(item.review&&!named&&role){
          item.proposed=role.proposed;
          item.reason='Identified through an event role in '+role.item.split(' → ')[0];
        }
        if(!present&&r.after){
          const node=graphNodes.get(id(r.canonicalItem??r.item));
          const other=after.supportFor(node?.attestations??[]).citations;
          item.elsewhere=other.length?other:['Full graph · '+(r.canonicalItem??r.item)];
        }
        scopedRows.push(item);
      }
      const historical=new Set(scoped.witnesses?.filter(w=>'passages' in w.payload).map(w=>w.id));
      const extra=additions(input,compared,scoped,selected).extra;
      for(const r of extra)if(r.scope==='Entities'){
        Object.assign(r,properties(r,refs));
        r.evidence=r.evidence?.filter(ref=>refs.has(ref));
        if(r.family==='person'&&!r.evidence?.length){
          const roles=scoped.relations.filter(e=>e.source===id(r.item)&&e.evidence.some(ref=>historical.has(ref)));
          r.evidence=roles.flatMap(e=>e.evidence.filter(ref=>historical.has(ref)));
          r.readings=roles.flatMap(e=>selected.readingsFor(key(e.kind,e.source,e.target)).readings??[])
            .map(t=>({...t,reused:false}));
        }
      }
      placeDetails([...scopedRows,...extra],scoped,selected);
      const titles=compareTitles(book);
      scopedRows.push(...titles.rows);
      extra.push(...titles.extra);
      markOtherSources(scopedRows,rows);
      sources.push({...report,vocabulary:undefined,phase:book,rows:scopedRows.map(assign),extra:extra.map(assign),outside:{},inventory:[],hadithSpeakers:[]});
    }
  }
  for(const [scope,items] of Object.entries(Object.groupBy(rows,r=>r.scope))) {
    for(const [name,list] of Object.entries({Total:items,...Object.groupBy(items!,r=>r.family)}))
      console.log(scope,name,list!.length,list!.filter(r=>r.before).length,list!.filter(r=>r.after).length,list!.filter(r=>!r.after&&r.context).length);
  }
  if(phase==='pages'){
    const other=new Map(catalog.events.filter(e=>e.type==='OTHER').map(e=>['event:'+e.slug,e.name]));
    const holds=new Map(Object.entries(eventHolds));
    const byRef=new Map(reuse.graph.witnesses?.map(w=>[w.id,w.payload]));
    const suggestions=report.vocabulary?.groups.filter(g=>g.predicate==='TYPE'&&g.role==='action')??[];
    for(const row of report.rows){
      const name=other.get(row.item);
      if(row.scope!=='Entities'||!name)continue;
      const key=id(row.item);
      const facts=graphNodes.get(key)?.facts.filter(f=>f.predicate==='TYPE'&&(f.role==='action'||f.role==='expedition'))??[];
      const pending=suggestions.filter(g=>g.uses.some(u=>u.entity===key));
      row.classification=eventStatus(name,facts.map(f=>String(f.value)),pending.map(g=>g.value),holds.get(row.item.slice(6)));
      if(row.readings?.length)continue;
      const refs=new Set([...facts.flatMap(f=>f.evidence),...pending.flatMap(g=>g.uses.filter(u=>u.entity===key).map(u=>u.ref))]);
      row.readings=(graphNodes.get(key)?.attestations??[]).flatMap(ref=>{
        if(refs.size&&!refs.has(ref))return [];
        const p=byRef.get(ref);
        if(!p||!('origin' in p)||p.origin!=='catalog')return [];
        return [{citation:JSON.parse(p.report).slice(1).join(' '),passage:p.quote,basis:'Catalog report',reused:true}];
      });
    }
    const audit=relationshipNames(reuse.graph);
    for(const row of report.rows){
      if(row.scope!=='Entities'||!row.item.startsWith('person:')||row.canonicalItem||!row.after)continue;
      const result=audit.get(id(row.item));
      if(result)row.nameAudit={disputedClaims:result.disputedClaims,derived:!!result.facts.length,reason:result.reason,
        name:String(result.facts[0]?.value??('Registry · '+identities.get(row.item.slice(7))!.name)),spans:result.facts.length?result.support:result.spans};
    }
  }
  const witnesses=new Map(reuse.graph.witnesses?.map(w=>[w.id,w.payload]));
  for(const view of [report,...sources]){
    for(const row of [...view.rows,...view.extra]){
      if(row.readings?.length||!row.evidence?.length||row.review)continue;
      const inScope=(source:string)=>view.phase==='pages'||view.phase==='reuse'||sourceOf(source)===view.phase;
      const citations=row.evidence.flatMap(ref=>claims.get(ref)?.citations??[]);
      row.readings=citations.filter(c=>inScope(c.witness.slug))
        .map(c=>({citation:c.witness.slug+' '+c.volume+'/'+c.page,passage:c.raw,basis:row.reason,reused:false}));
      for(const ref of row.evidence){
        const p=witnesses.get(ref);
        if(!p)continue;
        if('paragraphHash' in p&&inScope(p.source)){
          row.readings.push({citation:'Siyar '+p.anchor,passage:p.quote,basis:p.basis,reused:false});
          continue;
        }
        const story='turn' in p?witnesses.get(canonical(['canonical',p.story])):p;
        if(!story||!('report' in story)||!('quote' in story))continue;
        const [kind,book,n]=JSON.parse(story.report);
        if(kind!=='REPORT'||!inScope('hadith:'+book+':'+n))continue;
        const moment='turn' in p&&'moments' in story?story.moments[p.moment]:undefined;
        const passage=moment?story.quote.slice(moment.start-story.start,moment.end-story.start):story.quote;
        row.readings.push({citation:book+' '+n,passage,basis:row.reason,reused:false});
      }
    }
    Object.assign(view,comparisonRows(view.rows,view.extra,rows));
  }
  return {report,sources,decisions:phase==='pages'?personAudit(reuse.graph):[]};
}

export function markGains<T extends Pick<Row,'scope'|'family'|'item'|'after'|'logicalKey'>>(full:T[],subset:T[]) {
  const identity=(r:T)=>canonical([r.scope,r.logicalKey??[r.family,r.item]]);
  const previous=new Map(subset.map(r=>[identity(r),r.after]));
  if(previous.size!==subset.length||previous.size!==full.length) throw Error('different baseline sizes');
  return full.map(r=>{
    const key=identity(r),matched=previous.get(key);
    if(!previous.delete(key)) throw Error('inconsistent source comparison '+r.item);
    return {...r,gained:r.after&&!matched,lost:!!matched&&!r.after};
  });
}

export function dashboardVocabulary(queue:ReturnType<typeof vocabularyReview>){
  const labels=new Map(queue.pending.map(p=>[valueKey(p.role,p.term),p.label]));
  return {...queue,groups:queue.groups.map(group=>({
    ...group,label:labels.get(valueKey(group.role,group.value)),
  }))};
}

async function run() {
  const [main,candidate,...extra]=process.argv.slice(2);
  if(!/^[0-9a-f]{40}$/.test(main)||!/^[0-9a-f]{64}$/.test(candidate)||extra.length)throw Error('Expected a baseline commit and build ID');
  execFileSync('git',['diff','--exit-code','--quiet',main,'--',...baselineInputs]);
  const baselineData=await phoneBaseline();
  const research=openPackage('.cache/graph/research/pages',jsonWriter,'research',candidate);
  const selected={build:research.build,graph:publicationInput(research.graph)};
  const {graph,folders,excluded,held}=await initialGraph();
  const added=await recoverEvidence(folders,readAnnotations());
  const review=reviewDecisions(await reconciliation(graph,folders),graph,added);
  const base=comparisonBuild(graph);
  const subset=comparisonBuild(enrich(base.graph,false));
  const {report:reuse}=await compareBuild('reuse',main,base,subset,review,baselineData);
  const {report:pages,sources,decisions}=await compareBuild('pages',main,base,selected,review,baselineData);
  execFileSync('git',['diff','--exit-code','--quiet',main,'--',...baselineInputs]);
  const reports={pages:{...pages,decisions,rows:markGains(pages.rows,reuse.rows)},reuse};
  mkdirSync(output,{recursive:true});
  writeFileSync(join(output,'exclusions.json'),JSON.stringify({main,phone:baselineData.phone,build:selected.build,excluded,held}));
  const html=readFileSync('scripts/graph/evaluation/coverage.html','utf8');
  writeFileSync(join(output,'coverage.html'),html.replace('DATA_HERE',()=>JSON.stringify({...reports,...Object.fromEntries(sources.map(r=>[r.phase,r]))}).replaceAll('<','\\u003c')));
  for(const source of sources)writeFileSync(join(output,source.phase+'-coverage.json'),JSON.stringify(source));
  for(const [phase,report] of Object.entries(reports)) {
    writeFileSync(join(output,phase+'-coverage.json'),JSON.stringify(report));
    writeFileSync(join(output,phase+'-coverage.html'),'<meta http-equiv="refresh" content="0;url=coverage.html#'+phase+'">');
  }
  for(const report of Object.values(reports)){
    const losses=report.rows.filter(r=>r.before&&!r.after);
    if(losses.length)throw Error('Lost baseline matches in '+report.phase+': '+losses.map(r=>r.item).join(', '));
  }
}
if(process.argv[1]?.endsWith('/coverage.ts')) void run();
