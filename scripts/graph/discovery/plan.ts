import type { Vocabulary } from '../../glossary/values';
import { sahihVolume } from '../../../src/lib/knowledge/domains/hadith';
import { readFileSync } from 'node:fs';
import { filesIn } from '../../build/manifest';
import { readingDefinitions, readingChecklist, readingPredicate, loadRegistry } from '../../../src/lib/glossary/registry';
import type { Definition } from '../../../src/lib/glossary/schema';
import { loadModel } from '../../../src/lib/model/load';
import { splitRef } from '../../../src/lib/model/refs';
import { canonical,digest } from '../assembly/records';
import { fingerprints } from '../../glossary/generate';

export type Scope = {unit:string;source:string;witness:string;dependencies:string[]};
export const hash = (value:unknown)=>digest(canonical(value));
const tree = (dir:string)=>hash(filesIn(dir).map(path=>[path,digest(readFileSync(path))]));

export function scopes():Scope[] {
  const identities = hash(['data/graph/decisions','data/graph/vocabulary'].map(tree));
  return loadModel('.').flatMap(({work,editions,witnesses,units})=>{
    const witness = hash([work,editions,witnesses,witnesses.map(w=>[tree('data/history/sources/'+w.slug),w.slug==='sahih-al-bukhari'?sahihVolume('bukhari').hash:w.slug==='sahih-muslim'?sahihVolume('muslim').hash:null])]);
    return units.map(file=>{
      const refs = file.identifications.flatMap(i=>i.basis.flatMap(b=>splitRef(b.span).unit??[]));
      const dependencies = [...refs,...(file.sharhLinks??[]).map(l=>l.explains),...(file.eventLinks??[]).flatMap(l=>l.units)];
      return {unit:file.unit.id,source:hash([file,identities]),witness,dependencies:[...new Set(dependencies)].sort()};
    });
  });
}

export function plan(entries:Definition[],units:Scope[],predicate:string,extractor:string,values:Vocabulary = {}) {
  const {target} = readingChecklist(entries,predicate);
  if (!('from' in target)) throw new Error('unknown predicate');
  const endpoints = new Set([...target.from,...('to' in target ? target.to:[])]);
  const {meaning,extraction,revisions,values:terms} = fingerprints(entries.filter(e=>readingPredicate(e)===predicate || endpoints.has(e.id)),values[predicate]?{[predicate]:values[predicate]}:{});
  const definition = hash([meaning,extraction,revisions,terms]);
  const byUnit = new Map(units.map(u=>[u.unit,u]));
  if (byUnit.size!==units.length) throw new Error('duplicate scope');
  const incomplete = units.some(u=>u.dependencies.some(d=>!byUnit.has(d)));
  return units.map(({unit,source,witness})=>{
    const visited = new Set(incomplete ? byUnit.keys() : [unit]);
    for (const key of visited) for (const dep of byUnit.get(key)!.dependencies) if (byUnit.has(dep)) visited.add(dep);
    const dependencies = hash([...visited].sort().map(k=>byUnit.get(k)));
    const key = {unit,predicate,source,witness,dependencies,definition,extractor,range:'whole-unit' as const};
    return {...key,id:hash(key)};
  });
}

export type Work = ReturnType<typeof plan>[number];
export function currentPlan(predicate?:string) {
  const {entries:definitions,values} = loadRegistry();
  const entries = readingDefinitions(definitions);
  const units = scopes();
  if (predicate) readingChecklist(entries,predicate);
  const predicates = predicate ? [predicate] : entries.filter(e=>'shape' in e && e.shape!=='reserved').map(e=>e.id);
  const extractor = hash([tree('src/lib/knowledge/domains'),tree('src/lib/model'),digest(readFileSync('scripts/graph/extraction/historyRecovery.ts')),digest(readFileSync('scripts/graph/extraction/eventLinks.ts'))]);
  return predicates.flatMap(p=>plan(definitions,units,p,extractor,values));
}

if (process.argv[1]?.endsWith('/plan.ts')) {
  const predicate = process.argv[2]?.match(/^--predicate=(.+)$/)?.[1];
  if (!predicate) throw new Error('expected --predicate=<id>');
  console.log(JSON.stringify({checklist:'docs/extraction-checklist.md',guide:readingChecklist(readingDefinitions(),predicate),
    work:currentPlan(predicate)},null,2));
}
