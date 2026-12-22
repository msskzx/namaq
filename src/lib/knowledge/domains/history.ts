import type { CatalogBattle,CatalogPlace } from '../../catalog/types';
import type { WorkFolder } from '../../model/types';
import { keyOf,type Evidence } from '../evidence';
import type { Entity,EvidenceRef,Relation } from '../types';
import type { DomainAdapter } from './registry';

const attendance = ['PARTICIPATED_IN','ABSENT_FROM'] as const;

export function historyRefs(folders:WorkFolder[]):EvidenceRef[] {
  return folders.flatMap(folder=>folder.units.flatMap(file=>file.assertions.flatMap(a=>
    attendance.some(p=>p===a.predicate) ? [{unit:file.unit.id,assertion:a.id,predicate:a.predicate}] : [])));
}

export function location(battle:Pick<CatalogBattle,'slug'|'place'>,places:readonly CatalogPlace[]) {
  const place = places.find(p=>p.slug===battle.place?.value);
  if (!place?.books.some(b=>b.source && b.page>0 && b.text.trim())) return;
  return {battle:battle.slug,place:place.slug,books:place.books};
}

export function historyRecords<T extends {evidence:Evidence}>(records:T[]) {
  const entities = new Map<string,Entity>();
  const relations:Relation[] = [];
  for (const {evidence:{id,subject,object,assertion}} of records) {
    const person = subject.standing ?? subject.identification?.agent;
    const event = object?.identification?.event;
    if (!person || !event || !object || subject.key!==keyOf('PERSON',person) || object.key!==keyOf('EVENT',event) ||
        !attendance.some(p=>p===assertion.predicate)) throw new Error('invalid attendance '+id);
    for (const [kind,key] of [['PERSON',subject.key],['EVENT',object.key]]) {
      const existing = entities.get(key);
      if (!existing) entities.set(key,{kind,id:key,attestations:[id],facts:[]});
      else existing.attestations = [...existing.attestations,id];
    }
    relations.push({kind:assertion.predicate,id:keyOf('edge',id),from:subject.key,to:object.key,evidence:[id],qualifiers:[]});
  }
  return {entities:[...entities.values()],relations,evidence:records};
}

export const historyAdapter:DomainAdapter = {
  id:'history',
  applies:()=>attendance,
  extract:()=>({suggestions:[],unresolved:[],proposals:[]}),
  project:({records})=>{
    const graph = historyRecords(records);
    return [...graph.entities,...graph.relations,...records.map(r=>r.evidence)];
  },
};
