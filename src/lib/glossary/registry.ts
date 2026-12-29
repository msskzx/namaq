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
      const seen = new Set([entry.id]);
      let parent = entry.parent;
      while (parent) {
        if (seen.has(parent)) throw new Error('parent cycle '+parent);
        seen.add(parent);
        parent = endpoint(parent).parent;
      }
    } else if (entry.kind === 'vocabulary') {
      const target = ids.get(entry.predicate);
      if (!target || !('order' in target) || (target.kind === 'property' && target.projectsTo)) throw new Error('unknown predicate '+entry.predicate);
      if (!entry.context && !entries.some(d => d.kind === 'vocabulary' && d.predicate === entry.predicate && d.context))
        throw new Error('missing reading context '+entry.id);
    } else {
      if (entry.kind === 'property' && entry.unitFrom?.some(id => !entry.from.includes(id)))
        throw new Error('invalid unit endpoint '+entry.id);
      if (entry.kind === 'property' && entry.projectsTo) {
        const target = ids.get(entry.projectsTo);
        if (entry.id !== 'title' || entry.projectsTo !== 'name.laqab' || target?.kind !== 'property' || target.projectsTo || !entry.from.every(id => target.from.includes(id)))
          throw new Error('invalid projection '+entry.id);
      }
      entry.from.forEach(endpoint);
      if (entry.kind !== 'relation') continue;
      entry.to.forEach(endpoint);
      if (entry.inverse) {
        const other = ids.get(entry.inverse);
        const same = (a: string[], b: string[]) => a.toSorted().join() === b.toSorted().join();
        if (other?.kind !== 'relation' || other.inverse !== entry.id ||
          !same(entry.from, other.to) || !same(entry.to, other.from)) throw new Error('invalid inverse '+entry.id);
      }
    }
  }
  return entries;
}

export const typeOwners = { TYPE: 'PERSON', 'event.type': 'EVENT', 'place.type': 'PLACE' } as const;
export type TypeDefinitions = { kinds: Record<typeof typeOwners[keyof typeof typeOwners], {
  types: Record<string, string>; graphOnly?: readonly string[];
}> };

export function sourceValues(entries: Definition[], values: Record<string, string[]>, readGraph: () => TypeDefinitions) {
  const result = { ...values };
  let graph: TypeDefinitions | undefined;
  for (const [predicate, owner] of Object.entries(typeOwners)) {
    if (!entries.some(row => row.id === predicate)) continue;
    if (Object.hasOwn(values, predicate)) throw Error('Define ' + predicate + ' in graph.json only');
    graph ??= readGraph();
    const { types, graphOnly = [] } = graph.kinds[owner];
    if (graphOnly.some(value => !Object.hasOwn(types, value))) throw Error('Unknown graph-only type for ' + owner);
    const terms = Object.keys(types).filter(value => !graphOnly.includes(value));
    result[predicate] = predicate === 'TYPE' ? terms : terms.sort();
  }
  return result;
}

const valuesFile = 'values.json';
export const vocabularyPath = join('data/glossary',valuesFile);
export function loadRegistry(root = 'data/glossary') {
  const records: unknown[] = [];
  const categories: Record<string,string> = {
    'entities.json':'entity', 'relations.json':'relation', 'properties.json':'property', 'vocabulary.json':'vocabulary',
  };
  for (const domain of readdirSync(root).sort()) {
    if (domain === 'proposals' || domain === valuesFile || domain === 'graph.json') continue;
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
  const terms = JSON.parse(readFileSync(join(root,valuesFile),'utf8'));
  const graph = () => JSON.parse(readFileSync(join(root,'graph.json'),'utf8'));
  const values = registryValues(entries, sourceValues(entries, terms, graph));
  return {entries,values};
}

export function loadGlossary(root?:string) {
  return loadRegistry(root).entries;
}

export function readingDefinitions(entries = loadGlossary()) {
  return entries.filter(d => !(d.kind === 'property' && d.projectsTo) && !(d.kind === 'entity' && d.sourceOnly));
}

export function readingPredicate(d: Definition) {
  if (d.kind === 'property' && d.projectsTo) return d.projectsTo;
  return d.kind === 'vocabulary' ? d.predicate : d.id;
}

export const byDefinitionId = (a: Definition,b: Definition) => a.id < b.id ? -1 : a.id > b.id ? 1 : 0;

export function readingChecklist(entries: Definition[], predicate: string) {
  const definition = entries.find(d => d.id === predicate && 'order' in d);
  if (!definition || ('shape' in definition && definition.shape === 'reserved')) throw new Error('unavailable predicate '+predicate);
  const target = {...definition};
  if (target.kind === 'property') delete target.unitFrom;
  const prompts = entries.filter(d => d.kind === 'vocabulary').filter(d => d.predicate === predicate).sort(byDefinitionId);
  return { target, include: prompts.flatMap(d => d.include), exclude: prompts.flatMap(d => d.exclude),
    contexts: prompts.flatMap(d => d.context ?? []) };
}
