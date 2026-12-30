import { checkedDate } from './exceptions';
import { predicateMetadata } from '../../glossary/generated';
import { joinName } from '../../model/name';
import type { WorkFolder } from '../../model/types';
import { keyOf, type Evidence } from '../evidence';
import type { Policy } from '../publication';
import { snapshot } from '../snapshot';
import type { Entity, EvidenceRef, Relation } from '../types';

export function peopleRefs(folders: WorkFolder[]): EvidenceRef[] {
  return folders.flatMap(folder => folder.units.flatMap(file => file.assertions.flatMap(a =>
    predicateMetadata[a.predicate].domain === 'people' && !(a.predicate === 'TYPE' && a.role)
      ? [{ unit:file.unit.id, assertion:a.id, predicate:a.predicate }] : [])));
}

export function propertyValue(evidence: Evidence) {
  const {value,predicate} = evidence.assertion;
  if ('object' in value) throw new Error('unexpected object '+evidence.id);
  if ('classified' in value) return value.classified;
  const parts = value.spans.map(span => {
    const quoted = evidence.citations.find(c => c.unit === evidence.unit.id && c.selector.id === span);
    if (!quoted) throw new Error('missing quote '+span);
    return quoted.rendered;
  });
  if (!parts.length) throw new Error('empty value '+evidence.id);
  if ('parsed' in value) {
    const context = value.decadeFrom && evidence.citations.find(c=>c.unit===evidence.unit.id && c.selector.id===value.decadeFrom)?.rendered;
    if (value.decadeFrom && !context) throw new Error('missing decade '+value.decadeFrom);
    return checkedDate(predicate,value.parsed,parts.join(' '),context,evidence.assertion.role);
  }
  return predicate === 'NAME' && evidence.assertion.role === 'full' ? joinName(parts) : parts.join(' ');
}

export function peopleRecords<T extends {evidence:Evidence}>(records: T[]) {
  const entities = new Map<string,Entity>();
  const relations: Relation[] = [];
  function person(endpoint: Evidence['subject'], ref: string) {
    const {key,identification,standing} = endpoint;
    if (!standing && !identification?.agent) throw new Error('expected person '+key);
    let entity = entities.get(key);
    if (!entity) {
      entity = {id:key,kind:'PERSON',attestations:[ref],facts:[]};
      entities.set(key,entity);
    } else if (!entity.attestations.includes(ref)) {
      entity.attestations = [...entity.attestations,ref];
    }
    return entity;
  }
  for (const {evidence} of records) {
    const {id,assertion,subject,object} = evidence;
    const {predicate} = assertion;
    const definition = predicateMetadata[predicate];
    if (definition.domain !== 'people') throw new Error('outside people '+predicate);
    const from = person(subject,id);
    if (definition.kind === 'relation') {
      if (!object) throw new Error('missing object '+id);
      const to = person(object,id);
      relations.push({id:keyOf('edge',id),kind:predicate,source:from.id,target:to.id,evidence:[id],qualifiers:[]});
    } else {
      from.facts.push({id:keyOf('fact',id),predicate,...(assertion.role && {role:assertion.role}),value:propertyValue(evidence),evidence:[id]});
    }
  }
  return {entities:[...entities.values()],relations,evidence:records};
}

export function projectPeople(folders: WorkFolder[], policy: Policy, refs = peopleRefs(folders)) {
  const {target,selected,excluded} = snapshot(folders,refs,policy);
  return {target,...peopleRecords(selected),excluded};
}
