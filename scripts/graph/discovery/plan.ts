import { importsFrom } from '../../ci/testScope.mjs';
import type { Vocabulary } from '../../glossary/values';
import { sahihVolume } from '../../../src/lib/knowledge/domains/hadith';
import { readFileSync } from 'node:fs';
import { unitDefinitions, readingDefinitions, unitChecklist, loadRegistry,sourceRoles,sourceValues } from '../../../src/lib/glossary/registry';
import { supportsUnit,unitEndpoints } from '../../../src/lib/glossary/capabilities';
import type { Definition } from '../../../src/lib/glossary/schema';
import { loadModel } from '../../../src/lib/model/load';
import { coverageOf,isBounded } from '../../../src/lib/model/coverage';
import type { WorkFolder,UnitFile } from '../../../src/lib/model/types';
import { locateSpanRecord } from '../../../src/lib/model/render';
import { splitRef } from '../../../src/lib/model/refs';
import { canonical,digest } from '../assembly/records';
import { fingerprints } from '../../glossary/generate';

export type Scope = {unit:string;range?:'whole-unit'|'cited-pages';source:string;witness:string;dependencies:string[];assertions?:Record<string,string>};
export const hash = (value:unknown)=>digest(canonical(value));
const readingInputs = [
  'src/lib/knowledge/evidence.ts',
  'src/lib/glossary/capabilities.ts',
  'src/lib/model/check.ts',
  'src/lib/model/coverage.ts',
  'src/lib/model/load.ts',
  'src/lib/model/verification.ts',
  'scripts/graph/extraction/historyRecovery.ts',
  'scripts/graph/extraction/eventLinks.ts',
];

export function extractorRevision(revision = (path:string)=>digest(readFileSync(path))) {
  const imports = importsFrom(process.cwd(),readingInputs) as Set<string>;
  const inputs = [...imports].filter(path=>readingInputs.includes(path) || path.startsWith('src/lib/model/'));
  return hash(inputs.sort().map(path=>[path,revision(path)]));
}

export function readingExtent(folder:WorkFolder,file:UnitFile) {
  const path = (edition:string,volume:number,page:string,notes=false)=>{
    const witness = folder.witnesses.find(w=>w.edition===edition);
    if (!witness) throw Error('missing witness for '+file.unit.id);
    return 'data/history/sources/'+witness.slug+'/v'+volume+'/'+page+(notes?'.notes.md':'.md');
  };
  const paths = new Set(file.spans.map(s=>path(s.edition,s.volume,s.page,s.layer==='NOTES')));
  const coverage = isBounded(file) ? coverageOf(folder,file,'.') : undefined;
  const segments:{key:string;from:number;to:number}[]=[];
  if (coverage) {
    const main = file.spans.find(span=>span.layer==='MAIN')!;
    const volume = file.unit.bounds?.volume??main.volume;
    for (const {page,start,end} of coverage.segments) {
      const key=path(main.edition,volume,page);
      paths.add(key);
      if (coverage.bounded) segments.push({key,from:start,to:end});
    }
  }
  const cited=file.spans.filter(s=>!coverage?.bounded || s.layer==='NOTES').map(s=>{
    const {start,end}=locateSpanRecord(folder,s,'.');
    return {key:path(s.edition,s.volume,s.page,s.layer==='NOTES'),from:start,to:end};
  }).sort((a,b)=>a.key.localeCompare(b.key)||a.from-b.from);
  for (const span of cited) {
    const last=segments.at(-1);
    if (last && last.key===span.key && span.from<=last.to) last.to=Math.max(span.to,last.to);
    else segments.push(span);
  }
  const range = coverage?.bounded ? 'whole-unit' as const : 'cited-pages' as const;
  return {range,pages:[...paths].sort(),segments};
}

export function readingPages(folder:WorkFolder,file:UnitFile) {
  return readingExtent(folder,file).pages;
}

export function scopes(folders = loadModel('.')):Scope[] {
  const pages = new Map<string,string>();
  return folders.flatMap(folder=>{
    const {work,editions,witnesses,units} = folder;
    const metadata = [work,editions,witnesses,witnesses.map(w=>[
      digest(readFileSync('data/history/sources/'+w.slug+'/source.json')),
      w.slug==='sahih-al-bukhari'?sahihVolume('bukhari').hash:w.slug==='sahih-muslim'?sahihVolume('muslim').hash:null,
    ])];
    return units.map(file=>{
      const {range,pages:paths} = readingExtent(folder,file);
      const witness = hash([metadata,paths.map(path=>{
        if (!pages.has(path)) pages.set(path,digest(readFileSync(path)));
        return [path,pages.get(path)];
      })]);
      const refs = file.identifications.flatMap(i=>i.basis.flatMap(b=>splitRef(b.span).unit??[]));
      const dependencies = [...refs,...(file.sharhLinks??[]).map(l=>l.explains),...(file.eventLinks??[]).flatMap(l=>l.units)];
      const {assertions,...shared} = file;
      const claims = Object.groupBy(assertions,a=>a.predicate);
      return {unit:file.unit.id,range,source:hash(shared),witness,dependencies:[...new Set(dependencies)].sort(),
        assertions:Object.fromEntries(Object.entries(claims).map(([id,rows])=>[id,hash(rows)]))};
    });
  });
}

export function readingGuide(definitions:Definition[],id:string) {
  const property = definitions.find(d=>d.id===id);
  if (!property || !('shape' in property)) throw Error('Missing reading predicate '+id);
  const unit = unitEndpoints(property);
  const owners = property.kind==='property'
    ? Object.fromEntries(unit.source.map(owner=>[owner,{
      roles:sourceRoles(property,owner),
      values:sourceValues(definitions,owner)[id],
    }])) : undefined;
  return {...unitChecklist(definitions,id),unit,owners};
}

export function plan(entries:Definition[],units:Scope[],predicate:string,extractor:string,values:Vocabulary = {}) {
  const inputs = unitDefinitions(entries,predicate);
  const allowed = new Set(inputs.flatMap(d=>d.kind==='entity' ? Object.keys(d.types) : []));
  const selected = values[predicate]?.filter(value=>predicate!=='TYPE' || allowed.has(value));
  const {meaning,extraction,revisions,values:terms} = fingerprints(inputs,selected ? {[predicate]:selected} : {});
  const definition = hash([meaning,extraction,revisions,terms]);
  const byUnit = new Map(units.map(u=>[u.unit,u]));
  if (byUnit.size!==units.length) throw new Error('duplicate scope');
  return units.map(({unit,source:shared,witness,assertions,range='whole-unit'})=>{
    const source = hash([shared,assertions?.[predicate]??null]);
    const visited = new Set([unit]);
    for (const key of visited) for (const dep of byUnit.get(key)!.dependencies) {
      if (byUnit.has(dep)) visited.add(dep);
      else for (const id of byUnit.keys()) visited.add(id);
    }
    visited.delete(unit);
    const dependencies = hash([...visited].sort().map(k=>byUnit.get(k)));
    const key = {unit,predicate,source,witness,dependencies,definition,extractor,range};
    return {...key,id:hash(key)};
  });
}

export type Work = ReturnType<typeof plan>[number];
export function currentPlan(predicate?:string, folders = loadModel('.')) {
  const {entries:definitions,values} = loadRegistry();
  const entries = readingDefinitions(definitions);
  const units = scopes(folders);
  const predicates = predicate ? [predicate] : entries.filter(d=>'shape' in d && supportsUnit(d)).map(e=>e.id);
  const extractor = extractorRevision();
  return predicates.flatMap(p=>plan(definitions,units,p,extractor,values));
}

if (process.argv[1]?.endsWith('/plan.ts')) {
  const predicate = process.argv[2]?.match(/^--predicate=(.+)$/)?.[1];
  if (!predicate) throw new Error('expected --predicate=<id>');
  console.log(JSON.stringify({checklist:'docs/extraction-checklist.md',guide:readingGuide(readingDefinitions(),predicate),
    work:currentPlan(predicate)},null,2));
}
