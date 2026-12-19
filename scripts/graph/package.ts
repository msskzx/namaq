import { checkIsnad } from './isnad';
import { ayahIndex,readingAt } from '../../src/lib/knowledge/domains/quran';
import type { Witness } from './books';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { stable } from '../../src/lib/model/review';
import { revision } from '../../src/lib/knowledge/closure';
import type { Entity, Relation } from '../../src/lib/knowledge/types';
import { propertyValue } from '../../src/lib/knowledge/domains/people';
import { select, type Selected } from '../../src/lib/knowledge/publication';
import { glossaryHashes } from '../../src/lib/glossary/generated';

export const neo4jImage = 'neo4j@sha256:5a015e53de1895e7eee1574ae0325cf8c4b89587222778108c594bdd45a474b5';

export interface Graph {
  schema:1;
  projection:string;
  target:'research'|'preview'|'prod';
  witnesses?:Witness[];
  entities:Entity[];
  relations:Relation[];
  evidence:(Selected | Pick<Selected,'hash'|'evidence'>)[];
}

export type Header = Pick<Graph,'schema'|'projection'|'target'|'witnesses'>;
export type Batch = { [K in 'entities'|'relations'|'evidence']: {kind:K; records:Graph[K]} }['entities'|'relations'|'evidence'];

function* batches(graph: Graph): Generator<Batch> {
  for (const kind of ['entities','relations','evidence'] as const) {
    for (let start=0;start<graph[kind].length;start+=128) {
      yield {kind,records:structuredClone(graph[kind].slice(start,start+128))} as Batch;
    }
  }
}

export interface Writer {
  name:string;
  write(dir:string, header:Header, build:string, stream:Iterable<Batch>):void | Promise<void>;
  read(dir:string, expectedBuild?:string):Graph;
}

export function canonical(value: unknown) {
  return stable(JSON.parse(JSON.stringify(value,(_,item)=>{
    if (typeof item === 'number' && !Number.isFinite(item)) throw new Error('non-finite value');
    return item;
  })));
}

export const digest = (content: string|Buffer) => createHash('sha256').update(content).digest('hex');

export function ordered(graph:Graph): Graph {
  const sorted = <T>(list:T[], id:(record:T)=>string) => {
    if (new Set(list.map(id)).size !== list.length) throw new Error('duplicate record');
    return list.toSorted((a,b)=>id(a)<id(b)?-1:id(a)>id(b)?1:0);
  };
  return {...graph,...(graph.witnesses && {witnesses:sorted(graph.witnesses,w=>w.id)}),entities:sorted(graph.entities,e=>e.id),relations:sorted(graph.relations,r=>r.id),
    evidence:sorted(graph.evidence,r=>r.evidence.id)};
}

export function verify(expected:Graph, actual:Graph) {
  if (actual.schema !== 1 || canonical(ordered(actual)) !== canonical(ordered(expected))) throw new Error('record mismatch');
  if (!['research','preview','prod'].includes(actual.target)) throw new Error('unknown target');
  if (actual.projection==='isnad') return checkIsnad(actual);
  if (actual.relations.some(r=>r.kind==='NARRATED_FROM')) throw new Error('isnad only');
  const ids = new Set(actual.entities.map(e=>e.id));
  const witnessed = new Map<string,string>();
  const markers=new Map<string,number[]>();
  const verses=actual.projection==='integrated' ? ayahIndex(markers) : undefined;
  const payloads = new Map(actual.witnesses?.map(w=>[w.payload.id,w.payload]));
  const readings = new Map<string,string>();
  for (const {id,hash,payload} of actual.witnesses??[]) {
    if (actual.target!=='research' || !payload.id || id!==JSON.stringify(['canonical',payload.id]) ||
        hash!==digest(canonical(payload))) throw new Error('invalid witness '+id);
    const [kind] = JSON.parse(payload.id);
    if (kind==='LEXICON' && 'heading' in payload && payload.heading && payload.raw && !ids.has(payload.id)) continue;
    if (verses && kind==='AYAH' && 'address' in payload &&
        (!verses.has(payload.address) || canonical(verses.get(payload.address))!==canonical(payload)))
      throw new Error('unverified verse '+payload.address);
    if (kind==='READING' && 'rawis' in payload) {
      const verse = payloads.get(payload.ayah);
      const registered = verse && 'address' in verse && verses?.get(verse.address);
      if (!registered || registered.id!==payload.ayah ||
          canonical(readingAt(registered,payload.variant,payload.form,markers))!==canonical(payload)) throw new Error('invalid reading witness');
      readings.set(id,payload.ayah);
    }
    if (!ids.has(payload.id) || !(kind==='AYAH' && 'address' in payload && payload.text && payload.witness ||
        readings.has(id) ||
        kind==='LEXICON' && 'heading' in payload && payload.heading && payload.raw && payload.source.hash ||
        kind==='COMMENTARY' && 'first' in payload && payload.text && payload.source.hash ||
        kind==='HADITH' && 'hadith' in payload && payload.hadith.routes.length && payload.source.hash))
      throw new Error('unsupported witness '+id);
    witnessed.set(id,payload.id);
  }
  const index = new Map(actual.evidence.map(r=>[r.evidence.id,r.evidence]));
  for (const record of actual.evidence) {
    const {evidence,hash} = record;
    if (revision(evidence) !== hash) throw new Error('evidence hash mismatch');
    if (['LEGACY','REJECTED'].includes(evidence.assertion.status)) throw new Error('unsupported evidence');
    if (actual.target !== 'research') {
      if (!('publication' in record)) throw new Error('missing publication');
      const result = select([evidence],{target:actual.target,publications:[record.publication],reviews:record.review ? [record.review] : []});
      if (!result.selected.length || (record.review && !result.selected[0].review)) throw new Error('ineligible evidence');
    }
  }
  function requireRefs(refs:readonly string[]) {
    return refs.map(id => {
      const record = index.get(id);
      if (!record || !refs.length) throw new Error('missing evidence '+id);
      return record;
    });
  }
  const facts = [...actual.entities.flatMap(e=>e.facts),...actual.relations.flatMap(e=>e.qualifiers)];
  if (new Set(facts.map(f=>f.id)).size !== facts.length) throw new Error('duplicate fact');
  for (const entity of actual.entities) {
    const [kind]=JSON.parse(entity.id);
    if ((kind==='LEXICON'?'LEXICON_ENTRY':kind)!==entity.kind) throw new Error('wrong entity kind');
    const refs = entity.attestations.filter(ref=>!witnessed.has(ref));
    for (const ref of entity.attestations) if (witnessed.has(ref) &&
        (witnessed.get(ref)!==entity.id || (JSON.parse(entity.id)[0]==='LEXICON'?'LEXICON_ENTRY':JSON.parse(entity.id)[0])!==entity.kind)) throw new Error('wrong witness');
    if (!entity.attestations.length || requireRefs(refs).some(r=>r.subject.key !== entity.id && r.object?.key !== entity.id))
      throw new Error('unattested entity '+entity.id);
    for (const fact of entity.facts) {
      if (fact.value == null || !fact.evidence.length || requireRefs(fact.evidence).some(r =>
        r.subject.key !== entity.id || r.assertion.predicate !== fact.predicate || propertyValue(r) !== fact.value)) throw new Error('invalid property '+fact.id);
    }
  }
  const ayat = new Set(witnessed.values());
  function supportsTarget(r:Graph['evidence'][number]['evidence'],target:string) {
    if (r.object) return r.object.key===target;
    const {predicate,value} = r.assertion;
    return (predicate==='ABOUT_AYAH' || predicate==='REVEALED_ABOUT') && 'classified' in value &&
      target===JSON.stringify(['AYAH',value.classified]) && ayat.has(target);
  }
  for (const edge of actual.relations) {
    if (edge.kind==='HAS_READING') {
      const [ref] = edge.evidence;
      if (edge.evidence.length!==1 || !ids.has(edge.from) || !ids.has(edge.to) || edge.qualifiers.length ||
          readings.get(ref)!==edge.from || witnessed.get(ref)!==edge.to ||
          edge.id!==JSON.stringify(['HAS_READING',edge.from,edge.to])) throw new Error('invalid reading edge');
      continue;
    }
    if (!ids.has(edge.from) || !ids.has(edge.to) || !edge.evidence.length ||
      requireRefs(edge.evidence).some(r=>r.subject.key!==edge.from || !supportsTarget(r,edge.to) || r.assertion.predicate!==edge.kind))
      throw new Error('invalid relation '+edge.id);
    for (const fact of edge.qualifiers) {
      if (fact.value == null || !fact.evidence.length) throw new Error('invalid qualifier '+fact.id);
      requireRefs(fact.evidence);
    }
  }
}

function hashes(dir:string) {
  return Object.fromEntries(readdirSync(dir).sort().map(name=>[name,digest(readFileSync(join(dir,name)))]));
}

export async function packageGraph(root:string, input:Graph, writers:Writer[], researchHashes?:Record<string,string>) {
  if (researchHashes && input.target!=='research') throw new Error('research only');
  const graph = ordered(structuredClone(input));
  verify(graph,graph);
  const names = writers.map(w=>w.name).sort();
  if (!names.length || names.some(n=>!/^[a-z][a-z0-9]*$/.test(n)) || new Set(names).size !== names.length) throw new Error('invalid writers');
  const sources = Object.fromEntries(graph.evidence.flatMap(({evidence}) =>
    evidence.citations.map(c=>[c.source.filePath,c.pageHash])));
  const tools = {node:process.versions.node,sqlite:process.versions.sqlite,neo4j:neo4jImage};
  const identity = {formatRevision:4,tools,sources,extractor:graph.projection+'-v1',schema:graph.schema,projection:graph.projection,target:graph.target, glossaryHashes:researchHashes??glossaryHashes,
    graphHash:digest(canonical(graph)),writers:names};
  const build = digest(canonical(identity));
  mkdirSync(root,{recursive:true});
  const stage = mkdtempSync(join(root,'.stage-'));
  const output = join(root,build);
  try {
    const artifacts:Record<string,Record<string,string>> = {};
    for (const writer of writers) {
      const dir = join(stage,writer.name);
      mkdirSync(dir);
      const {schema,projection,target,witnesses} = graph;
      await writer.write(dir,{schema,projection,target,...(witnesses && {witnesses:structuredClone(witnesses)})},build,batches(graph));
      verify(graph,writer.read(dir,build));
      artifacts[writer.name] = hashes(dir);
    }
    const manifest = canonical({...identity,build,artifacts,counts:[graph.entities.length,graph.relations.length,graph.evidence.length]});
    writeFileSync(join(stage,'manifest.json'),manifest);
    if (!existsSync(output)) renameSync(stage,output);
    else {
      if (readFileSync(join(output,'manifest.json'),'utf8') !== manifest) throw new Error('manifest mismatch');
    }
    for (const name of names) if (canonical(hashes(join(output,name))) !== canonical(artifacts[name])) throw new Error('artifact mismatch');
    const pointer = stage+'.pointer';
    writeFileSync(pointer,build);
    renameSync(pointer,join(root,'current'));
    return build;
  } finally {
    rmSync(stage,{recursive:true,force:true});
    rmSync(stage+'.pointer',{force:true});
  }
}

export function openPackage(root:string,writer:Writer,target:Graph['target']) {
  const build = readFileSync(join(root,'current'),'utf8');
  if (!/^[0-9a-f]{64}$/.test(build)) throw new Error('invalid pointer');
  const dir = join(root,build);
  const {artifacts,counts,build:recorded,...identity} = JSON.parse(readFileSync(join(dir,'manifest.json'),'utf8'));
  const names = Object.keys(artifacts).sort();
  if (build !== recorded || digest(canonical(identity)) !== build || identity.formatRevision !== 4 ||
      !names.includes(writer.name) || canonical(identity.writers) !== canonical(names) || identity.target !== target)
    throw new Error('package mismatch');
  for (const name of names) {
    if (!/^[a-z][a-z0-9]*$/.test(name) || canonical(hashes(join(dir,name))) !== canonical(artifacts[name]))
      throw new Error('artifact mismatch');
  }
  const graph = writer.read(join(dir,writer.name),build);
  if (graph.target !== target || graph.projection !== identity.projection || graph.schema !== identity.schema ||
      digest(canonical(ordered(graph))) !== identity.graphHash ||
      canonical([graph.entities.length,graph.relations.length,graph.evidence.length]) !== canonical(counts))
    throw new Error('snapshot mismatch');
  verify(graph,graph);
  return {graph,build};
}
