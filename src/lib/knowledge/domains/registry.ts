import { createHash } from 'node:crypto';
import { revision } from '../closure';
import { predicateMetadata } from '../../glossary/generated';
import { stable } from '../../model/review';
import type { Predicate, UnitFile } from '../../model/types';
import type { Evidence } from '../evidence';
import type { Selected } from '../publication';
import type { Entity, EvidenceRef, Relation, Some } from '../types';
import { peopleRecords } from './people';

export type ReadingScope = {unit:string; revision:string; start:number; end:number};
type Registry = typeof predicateMetadata;
type CandidateBatch = {suggestions:EvidenceRef[]; unresolved:string[]; proposals:string[]};
type ValidatedInput = {file:UnitFile;scope:ReadingScope;records:Pick<Selected,'hash'|'evidence'>[]};
export type GraphRecord = Entity | Relation | Evidence;
export interface DomainAdapter {
  id:string;
  applies(scope:ReadingScope,glossary:Registry):readonly Predicate[];
  extract(scope:ReadingScope,definitions:readonly Predicate[]):CandidateBatch;
  project(input:ValidatedInput,glossary:Registry):Iterable<GraphRecord>;
}

const compare = (a:string,b:string)=>a<b?-1:a>b?1:0;
const same = (a:unknown,b:unknown)=>stable(JSON.parse(JSON.stringify(a)))===stable(JSON.parse(JSON.stringify(b)));

export function unitScope(file:UnitFile):ReadingScope {
  return {unit:file.unit.id,start:0,end:file.spans.length,revision:createHash('sha256').update(stable(JSON.parse(JSON.stringify(file)))).digest('hex')};
}

export function project(input:ValidatedInput,adapters:DomainAdapter[]) {
  const {scope,file} = input;
  const source = unitScope(file);
  const allowed = new Set(file.spans.slice(scope.start,scope.end).map(s=>s.id));
  if (scope.unit!==source.unit || scope.revision!==source.revision || scope.end>source.end ||
      input.records.some(({evidence:e})=>!file.assertions.some(a=>same(a,e.assertion)) ||
        e.statements.some(s=>s.quotes.some(q=>!allowed.has(q.selector.id))))) throw new Error('wrong source scope');
  if (!scope.unit || !scope.revision || !Number.isSafeInteger(scope.start) || !Number.isSafeInteger(scope.end) ||
      scope.start<0 || scope.end<=scope.start || input.records.some(r=>r.evidence.unit.id!==scope.unit || revision(r.evidence)!==r.hash))
    throw new Error('invalid scope');
  const runs = new Map<string,CandidateBatch>();
  const seen = new Map<string,{record:GraphRecord;owner:string}>();
  for (const adapter of adapters.toSorted((a,b)=>compare(a.id,b.id))) {
    if (runs.has(adapter.id)) throw new Error('duplicate adapter '+adapter.id);
    const definitions = adapter.applies(scope,predicateMetadata);
    if (!definitions.length) continue;
    if (definitions.some(d=>!Object.hasOwn(predicateMetadata,d) || predicateMetadata[d].shape==='reserved'))
      throw new Error('unsupported predicate');
    runs.set(adapter.id,adapter.extract(scope,definitions));
    const records = input.records.filter(r=>definitions.includes(r.evidence.assertion.predicate));
    const selected = new Map(records.map(r=>[r.evidence.id,r.evidence]));
    for (const record of adapter.project(structuredClone({file,scope,records}),predicateMetadata)) {
      const outside = (refs:readonly string[])=>!refs.length || refs.some(id=>!selected.has(id));
      if ('assertion' in record ? !selected.has(record.id) || !same(selected.get(record.id),record)
        : 'attestations' in record ? outside(record.attestations) || record.facts.some(f=>outside(f.evidence))
        : outside(record.evidence) || record.qualifiers.some(q=>outside(q.evidence)))
        throw new Error('outside selection '+adapter.id);
      const previous = seen.get(record.id);
      if (!previous) {
        seen.set(record.id,{record:structuredClone(record),owner:adapter.id});
        continue;
      }
      const prior = previous.record;
      const conflict = ()=>new Error('collision '+record.id+' '+previous.owner+' '+adapter.id);
      if ('attestations' in prior && 'attestations' in record && prior.kind===record.kind) {
        prior.attestations = [...new Set([...prior.attestations,...record.attestations])].sort() as unknown as Some<string>;
        for (const fact of record.facts) {
          const existing = prior.facts.find(f=>f.id===fact.id);
          if (existing && !same(existing,fact)) throw conflict();
          if (!existing) prior.facts.push(structuredClone(fact));
        }
        prior.facts.sort((a,b)=>compare(a.id,b.id));
      } else if (!same(prior,record)) throw conflict();
    }
  }
  return {runs,records:[...seen.values()].map(v=>v.record).sort((a,b)=>compare(a.id,b.id))};
}

export const peopleAdapter:DomainAdapter = {
  id:'people',
  applies:(_,glossary)=>(Object.keys(glossary) as Predicate[]).filter(p=>glossary[p].domain==='people'),
  extract:()=>({suggestions:[],unresolved:[],proposals:[]}),
  project:({records})=>{
    const graph = peopleRecords(records);
    return [...graph.entities,...graph.relations,...records.map(r=>r.evidence)];
  },
};
