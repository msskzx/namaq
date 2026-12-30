import { readingOwners, supportsUnit, unitEndpoints, unitEdgeFacts, unitQualifiers, unitRoleOwners } from './capabilities';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { registryValues } from '../../../scripts/glossary/values';
import { definition, type Definition } from './schema';

export function registry(input: unknown[]): Definition[] {
  const entries = input.map(record => definition.parse(record));
  const ids = new Map<string, Definition>();
  const aliases = new Set<string>();
  const orders = new Set<number>();
  for (const entry of entries) {
    if (ids.has(entry.id)) throw new Error('duplicate definition '+entry.id);
    ids.set(entry.id, entry);
    if ('order' in entry) {
      if (orders.has(entry.order)) throw new Error('duplicate order '+entry.order);
      orders.add(entry.order);
    }
  }
  const endpoint = (id: string) => {
    const entity = ids.get(id);
    if (entity?.kind !== 'entity') throw new Error('unknown entity '+id);
    return entity;
  };
  for (const entry of entries) {
    for (const alias of entry.aliases) {
      const key = entry.domain+'/'+alias;
      if (ids.has(alias) || aliases.has(key)) throw new Error('ambiguous alias '+key);
      aliases.add(key);
    }
    if (entry.kind === 'entity') {
      for (const term of entry.pendingTypes ?? []) {
        if (!Object.hasOwn(entry.types,term)) throw Error('Unknown pending type for '+entry.id+' '+term);
      }
    } else if (entry.kind === 'vocabulary') {
      const target = ids.get(entry.predicate);
      if (!target || !('order' in target) || target.shape === 'graph') throw new Error('unknown predicate '+entry.predicate);
      if (entry.owner && !target.source.includes(entry.owner)) throw Error('invalid reading owner '+entry.id);
      if (entry.role && (target.kind !== 'property' || !sourceRoles(target,entry.owner)?.includes(entry.role)))
        throw Error('invalid role '+entry.id);
      if (!entry.context && !entries.some(d => d.kind === 'vocabulary' && d.predicate === entry.predicate && d.context))
        throw new Error('missing reading context '+entry.id);
    } else {
      for (const id of entry.source) {
        if (id === 'RELATION' && entry.kind === 'property') continue;
        endpoint(id);
      }
      if (entry.kind === 'property') {
        if (entry.roleOwners && (entry.roles || Object.values(entry.roleOwners).some(owner=>!entry.source.includes(owner))))
          throw Error('invalid role owner '+entry.id);
        continue;
      }
      for (const id of entry.edgeFacts??[]) {
        const fact=ids.get(id);
        if (fact?.kind!=='property' || !fact.source.includes('RELATION')) throw Error('invalid edge fact '+id+' on '+entry.id);
      }
      entry.target.forEach(endpoint);
      if (entry.inverse) {
        const other = ids.get(entry.inverse);
        const same = (a: string[], b: string[]) => a.toSorted().join() === b.toSorted().join();
        if (other?.kind !== 'relation' || other.inverse !== entry.id ||
          !same(entry.source, other.target) || !same(entry.target, other.source)) throw new Error('invalid inverse '+entry.id);
      }
    }
  }
  return entries;
}

export function sourceValues(entries: Definition[],owner?:string) {
  const values = Object.fromEntries(entries.flatMap(d=>d.kind==='property' && d.values ? [[d.id,d.values]] : []));
  const type = entries.find(d=>d.id==='TYPE');
  if (type?.kind==='property') {
    if (type.values) throw Error('Define types on their entity');
    const subjects = entries.filter(d=>d.kind==='entity').filter(d=>readingOwners(type).includes(d.id) && (!owner || d.id===owner));
    values.TYPE = [...new Set(subjects.flatMap(d=>Object.keys(d.types??{}).filter(key=>!d.pendingTypes?.includes(key))))].sort();
  }
  return registryValues(entries,values);
}

export function loadRegistry(root = 'data/glossary') {
  const records: unknown[] = [];
  const categories: Record<string,string> = {
    'entities.json':'entity', 'relations.json':'relation', 'properties.json':'property', 'vocabulary.json':'vocabulary',
  };
  for (const domain of readdirSync(root).sort()) {
    if (domain === 'proposals') continue;
    for (const file of readdirSync(join(root,domain)).sort()) {
      const path = join(root,domain,file);
      const rows = JSON.parse(readFileSync(path,'utf8'));
      if (!Object.hasOwn(categories,file) || !Array.isArray(rows)) throw new Error('invalid glossary file '+path);
      for (const row of rows) {
        if (row.domain !== domain || row.kind !== categories[file]) throw new Error('wrong owner or kind '+path);
        records.push(row);
      }
    }
  }
  const entries = registry(records);
  return {entries,values:sourceValues(entries)};
}

export function loadGlossary(root?:string) {
  return loadRegistry(root).entries;
}

export function readingDefinitions(entries = loadGlossary()) {
  return entries.filter(d => !('shape' in d) || d.shape !== 'graph');
}

export function definitionDependencies(row: Definition) {
  if (row.kind === 'relation') return [...row.source,...row.target,...(row.edgeFacts ?? [])];
  return row.kind === 'property' ? row.source : [];
}

export function readingPredicate(d: Definition) {
  return d.kind === 'vocabulary' ? d.predicate : d.id;
}

export const byDefinitionId = (a: Definition,b: Definition) => a.id < b.id ? -1 : a.id > b.id ? 1 : 0;

export function sourceRoles(row: Extract<Definition,{kind:'property'}>,owner?:string) {
  if (!row.roleOwners) return row.roles;
  return Object.entries(row.roleOwners).filter(([,id])=>readingOwners(row).includes(id)&&(!owner||id===owner)).map(([role])=>role);
}

export function readingChecklist(entries: Definition[], predicate: string, owner?: string) {
  const definition = entries.find(d => d.id === predicate && 'order' in d);
  if (!definition || ('shape' in definition && ['reserved','graph'].includes(definition.shape))) throw new Error('unavailable predicate '+predicate);
  const target = {...definition};
  if (target.kind === 'property') {
    target.roles=sourceRoles(target,owner);
    delete target.roleOwners;
  } else if (target.kind === 'relation' && target.edgeFacts) {
    target.qualifiers=[...target.qualifiers,...target.edgeFacts];
    delete target.edgeFacts;
  }
  const prompts = entries.filter(d => d.kind === 'vocabulary').filter(d => d.predicate === predicate && (!owner || !d.owner || d.owner===owner)).sort(byDefinitionId);
  return { target, cues:prompts.map(({role,owner,include,exclude,context})=>({role,owner,include,exclude,context})), include: prompts.flatMap(d => d.include), exclude: prompts.flatMap(d => d.exclude),
    contexts: prompts.flatMap(d => d.context ?? []) };
}

export function unitDefinitions(entries: Definition[], predicate: string) {
  const row = entries.find(d => d.id === predicate);
  if (!row || !('shape' in row) || !supportsUnit(row)) throw Error('unavailable predicate '+predicate);
  const {source,target} = unitEndpoints(row);
  const rule = row.kind === 'relation'
    ? {...row,source,target,qualifiers:unitQualifiers(row),edgeFacts:undefined}
    : {...row,source,roleOwners:unitRoleOwners(row)};
  const dependencies = new Set([...source,...target,...(row.kind==='relation' ? unitEdgeFacts(row) : [])]);
  const related = entries.filter(d => dependencies.has(d.id) ||
    (d.kind==='vocabulary' && d.predicate===predicate && (!d.owner || source.includes(d.owner))));
  return [rule,...related];
}

export function unitChecklist(entries: Definition[], predicate: string) {
  return readingChecklist(unitDefinitions(entries,predicate),predicate);
}
