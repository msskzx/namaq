import { graphGlossary } from '../../../../shared/graphGlossary';
import type { EventFacts } from '../../model/eventFacts';
import type { CatalogBattle,CatalogPlace } from '../../catalog/types';
import { predicates } from '../../glossary/generated';
import { numberReader, isCount, readYearHeading } from '../../model/dateReader';
import { eventKinds, isPlaceTie, ofBattle } from '../../model/types';
import type { WorkFolder } from '../../model/types';
import { keyOf,type Evidence } from '../evidence';
import type { Entity,EvidenceRef,Relation } from '../types';
import type { DomainAdapter } from './registry';

export function isEventReading(row?: {predicate:string;role?:string}) {
  return row?.predicate === 'TYPE' ? row.role === 'expedition' || row.role === 'action' :
    !!row && ['HAPPENED_AT','EVENT_DATE','COUNT','KILLED_COUNT','CAPTURED_COUNT'].includes(row.predicate);
}

export function tieQualifiers(evidence:Evidence):Relation['qualifiers'] {
  const {assertion:{value},id}=evidence;
  if (!('object' in value)) throw Error('missing endpoint '+id);
  const qualifiers:Relation['qualifiers']=[];
  function add(predicate:string,text:string|undefined) {
    if (!text) throw Error('missing '+predicate+' evidence '+id);
    qualifiers.push({id:keyOf('qualifier',id,predicate),predicate,value:text,evidence:[id]});
  }
  if (value.said) add('said',evidence.citations.find(c=>c.unit===evidence.unit.id && c.selector.id===value.said)?.selector.exact);
  if (value.with) add('with',(evidence.withheldStatements ? evidence.beside : evidence.mentions.find(m=>m.id===value.with))?.exact);
  return qualifiers;
}

export function historyRefs(folders:WorkFolder[]):EvidenceRef[] {
  return folders.flatMap(folder=>folder.units.flatMap(file=>file.assertions.flatMap(a=>
    ofBattle(a.predicate) ? [{unit:file.unit.id,assertion:a.id,predicate:a.predicate}] : [])));
}

export function location(battle:Pick<CatalogBattle,'slug'|'place'>,places:readonly CatalogPlace[],facts?:EventFacts) {
  const slug=facts?.get(battle.slug)?.get('place')?.value??battle.place?.value;
  const place = places.find(p=>p.slug===slug);
  if (!place?.books.some(b=>b.source && b.page>0 && b.text.trim())) return;
  return {battle:battle.slug,place:place.slug,books:place.books};
}

export function eventValue(evidence:Evidence) {
  const {predicate,value}=evidence.assertion;
  const invalid=()=>new Error('invalid event value '+evidence.id);
  if (!isEventReading(evidence.assertion) || !('spans' in value) || !value.spans.length) throw invalid();
  const quote=(id:string)=>{
    const citation=evidence.citations.find(c=>c.unit===evidence.unit.id && c.selector.id===id);
    if (!citation) throw invalid();
    return citation;
  };
  const parts=value.spans.map(id=>quote(id).rendered);
  if ('classified' in value) {
    if (predicate!=='TYPE' || !Object.hasOwn(graphGlossary.kinds.EVENT.types,value.classified) ||
        (evidence.assertion.role==='expedition' && !Object.hasOwn(eventKinds,value.classified))) throw invalid();
    return value.classified;
  }
  const read=numberReader(predicate,evidence.assertion.role);
  if (!read) throw invalid();
  const text=parts.join(' ');
  if (!('parsed' in value)) {
    if ((!isCount(predicate) && (predicate!=='EVENT_DATE'||evidence.assertion.role!=='year')) || read(text)!==undefined) throw invalid();
    return text;
  }
  let result=read(text);
  if (value.yearFrom) {
    const heading=quote(value.yearFrom);
    const from=evidence.unit.bounds?.from;
    if ((predicate!=='EVENT_DATE'||evidence.assertion.role!=='year') || !from || heading.selector.exact!==from.heading || heading.page!==from.page ||
        !evidence.statements.some(s=>s.statement.spans.includes(heading.selector.id))) throw invalid();
    result=readYearHeading(heading.rendered);
  } else if (isCount(predicate) && parts.length>1) {
    result=parts.reduce((sum,part)=>sum+(read(part)??NaN),0);
  }
  if (result!==value.parsed) throw invalid();
  return result;
}

export function historyRecords<T extends {evidence:Evidence}>(records:T[]) {
  const entities = new Map<string,Entity>();
  const relations:Relation[] = [];
  function attest(endpoint:Evidence['subject']|undefined,kind:'PERSON'|'EVENT'|'PLACE',id:string) {
    const identity=endpoint?.identification;
    const slug=kind==='PERSON'?endpoint?.standing??identity?.agent:kind==='EVENT'?identity?.event:identity?.place;
    if (!endpoint || !slug || endpoint.key!==keyOf(kind,slug)) throw Error('invalid '+kind+' endpoint '+id);
    const key=endpoint.key;
    const prior=entities.get(key);
    if (prior) {
      prior.attestations=[...prior.attestations,id];
      return prior;
    }
    const entity:Entity={kind,id:key,attestations:[id],facts:[]};
    entities.set(key,entity);
    return entity;
  }
  for (const {evidence} of records) {
    const {id,subject,object,assertion:{predicate}}=evidence;
    const event=isEventReading(evidence.assertion);
    const place=isPlaceTie(predicate);
    if (!event && !place && !ofBattle(predicate)) throw Error('unsupported history predicate '+predicate);
    const from=attest(subject,event?'EVENT':place&&subject.identification?.place?'PLACE':'PERSON',id);
    if (event && predicate!=='HAPPENED_AT') {
      from.facts.push({id:keyOf('fact',id),predicate,...(evidence.assertion.role && {role:evidence.assertion.role}),value:eventValue(evidence),evidence:[id]});
    } else {
      const to=attest(object,event||place?'PLACE':'EVENT',id);
      relations.push({id:keyOf('edge',id),kind:predicate,source:from.id,target:to.id,evidence:[id],qualifiers:event?[]:tieQualifiers(evidence)});
    }
  }
  return {entities:[...entities.values()],relations,evidence:records};
}

export const historyAdapter:DomainAdapter = {
  id:'history',
  applies:()=>predicates.filter(p=>ofBattle(p)||isPlaceTie(p)||isEventReading({predicate:p}) || p==='TYPE'),
  project:({records})=>{
    const graph = historyRecords(records);
    return [...graph.entities,...graph.relations,...records.map(r=>r.evidence)];
  },
};
