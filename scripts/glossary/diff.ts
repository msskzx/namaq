import { isDeepStrictEqual } from 'node:util';
import { readGraphGlossary } from './graphGlossary';
import type { Vocabulary } from './values';
import { execFileSync } from 'node:child_process';
import { loadRegistry,readingPredicate } from '../../src/lib/glossary/registry';
import { definition, type Definition } from '../../src/lib/glossary/schema';
import { fingerprints } from './generate';
import { predicateSources } from './references';

export function diff(base:Definition[],next:Definition[],oldValues:Vocabulary={},values:Vocabulary={},
  sources = new Map<string,Set<string>>()) {
  const rows = [...base,...next];
  const ids = new Set([...rows.map(d=>d.id),...Object.keys(oldValues),...Object.keys(values)]);
  const display:string[] = [], extraction:string[] = [], meaning:string[] = [], revisions:string[] = [];
  const controlled:string[] = [], removed:string[] = [];
  const reading = new Set<string>();
  const affected = new Set<string>();
  const files = new Map<string,Set<string>>();
  for (const d of rows) {
    const target = readingPredicate(d);
    const paths = files.get(target) ?? new Set<string>();
    for (const path of sources.get(d.id) ?? []) paths.add(path);
    files.set(target,paths);
  }
  const validate = new Set<string>();
  for (const id of [...ids].sort()) {
    const before = base.filter(d=>d.id===id);
    const after = next.filter(d=>d.id===id);
    const a = fingerprints(before);
    const b = fingerprints(after);
    if (before.length && !after.length) removed.push(id);
    if (a.display!==b.display) display.push(id);
    if (a.extraction!==b.extraction) extraction.push(id);
    if (a.meaning!==b.meaning) meaning.push(id);
    if (a.revisions!==b.revisions) revisions.push(id);
    const changedValues = JSON.stringify(oldValues[id])!==JSON.stringify(values[id]);
    if (changedValues) controlled.push(id);
    const reread = changedValues || a.extraction!==b.extraction || a.meaning!==b.meaning || a.revisions!==b.revisions;
    if (reread || a.display!==b.display) {
      for (const d of rows) {
        if (d.kind==='entity') continue;
        if (d.id!==id && !('source' in d && (d.source.includes(id) || ('target' in d && d.target.includes(id))))) continue;
        const predicate = readingPredicate(d);
        affected.add(predicate);
        if (reread) reading.add(predicate);
        if (changedValues || a.meaning!==b.meaning || (d.kind!=='vocabulary' && a.revisions!==b.revisions))
          validate.add(predicate);
      }
    }
  }
  const impact = [...affected].sort().map(predicate=>({
    predicate, sources:[...files.get(predicate)??[]].sort(),
    outputs:['metadata',...(reading.has(predicate)?['reading checklist','coverage']:[]),
      ...(validate.has(predicate)?['validation','graph','SQLite','JSON','Neo4j']:[])],
  }));
  return {display,extraction,meaning,controlled,revisions,removed,reading:[...reading].sort(),impact};
}

type GraphSections = Record<string, Record<string, unknown>>;

export function graphChanges(before: GraphSections, after: GraphSections) {
  const keys = (a: object, b: object) => [...new Set([...Object.keys(a),...Object.keys(b)])].sort();
  return keys(before,after).flatMap(section => {
    const previous = before[section] ?? {};
    const current = after[section] ?? {};
    return keys(previous,current).flatMap(id => {
      const from = Object.hasOwn(previous,id) ? previous[id] : null;
      const to = Object.hasOwn(current,id) ? current[id] : null;
      return isDeepStrictEqual(from,to) ? [] : [{section,id,before:from,after:to}];
    });
  });
}

function historicalDefinition(row:Record<string,unknown>) {
  const {from,to,graphFrom,graphTo,graphLabel,graphOnly,unitFrom:_unitFrom,...current} = row;
  if (from) current.source = graphFrom ?? from;
  if (to) current.target = graphTo ?? to;
  if (graphLabel) current.label = graphLabel;
  if (graphOnly) current.pendingTypes = graphOnly;
  return definition.parse(current);
}

export function compareRegistry(ref:string) {
  if (!/^[a-zA-Z0-9_.~^/-]+$/.test(ref) || ref.startsWith('-')) throw new Error('expected --base=<revision>');
  const git = (...args:string[])=>execFileSync('git',args,{encoding:'utf8'}).trim();
  const base = git('rev-parse','--verify',ref+'^{commit}');
  const paths = git('ls-tree','-r','--name-only',base,'data/glossary')
    .split('\n').filter(p=>/^data\/glossary\/(?!proposals\/)[^/]+\/[^/]+\.json$/.test(p));
  const before:Definition[] = paths.flatMap(path=>JSON.parse(git('show',base+':'+path)).map(historicalDefinition));
  const previous:Vocabulary={};
  const generated='src/lib/glossary/generated.ts';
  if(git('ls-tree','--name-only',base,generated)){
    for(const line of git('show',base+':'+generated).split('\n')){
      const field=line.match(/^\s*"(\S+)":\s*(\{.*\}),?$/);
      if(!field)continue;
      const {values}=JSON.parse(field[2]);
      if(values)previous[field[1]]=values;
    }
  }
  const {entries,values} = loadRegistry();
  return {...diff(before,entries,previous,values,predicateSources()), graph:graphChanges(readGraphGlossary(before),readGraphGlossary(entries))};
}
