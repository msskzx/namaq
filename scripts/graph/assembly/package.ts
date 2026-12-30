import { bookEntity, validateProjection } from './projection';
import { graphFact } from '../../../shared/graphGlossary';
import { projectRelation } from '../../../src/lib/knowledge/graphTerms';
import { publicationInput } from './researchReadings';
import { sadiPassages } from '../../../src/lib/knowledge/domains/tafsir';
import { sahihChapters } from './sahih';
import { ayatIn } from '../../../src/lib/model/ayat';
import { isAyahTie,isPlaceTie,ofBattle } from '../../../src/lib/model/types';
import { eventIndex } from './events';
import { storyIndex } from './stories';
import { laqabFacts } from '../resolution/laqab';
import { classifications } from '../extraction/vocabulary';
import { checkNames } from '../resolution/identity';
import { relationshipNames } from '../resolution/relationshipNames';
import { peopleLayer } from '../extraction/people';
import { verifyHistoryLinks } from '../extraction/historyLinks';
import { verifyEventReadings } from '../extraction/eventReadings';
import { verifyPlaces } from '../extraction/places';
import { verifyUtterances } from '../extraction/utterances';
import { verifyCatalog } from '../extraction/catalogStories';
import { isEventLink, verifyEvents } from '../extraction/eventLinks';
import { checkIsnad } from '../extraction/isnad';
import { lexicon,type Dictionary,type DictionaryEntry } from '../../../src/lib/knowledge/domains/lexicon';
import { ayahIndex,readingAt,mushafLayout } from '../../../src/lib/knowledge/domains/quran';
import type { Witness } from './books';
import { canonical,digest,ordered,type Graph,type Batch,type Writer } from './records';
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
export * from './records';
import { revision } from '../../../src/lib/knowledge/closure';
import type { Entity } from '../../../src/lib/knowledge/types';
import { loadModel } from '../../../src/lib/model/load';
import { unitLookup } from '../../../src/lib/model/review';
import { keyOf, resolveEvidence } from '../../../src/lib/knowledge/evidence';
import { tieQualifiers,eventValue } from '../../../src/lib/knowledge/domains/history';
import { propertyValue } from '../../../src/lib/knowledge/domains/people';
import { evidenceHold, select } from '../../../src/lib/knowledge/publication';
import { checkGenerated } from '../../glossary/generate';
import { glossaryHashes } from '../../../src/lib/glossary/generated';

export const neo4jImage = 'neo4j@sha256:5a015e53de1895e7eee1574ae0325cf8c4b89587222778108c594bdd45a474b5';

function* batches(graph: Graph): Generator<Batch> {
  for (const kind of ['entities','relations','evidence'] as const) {
    for (let start=0;start<graph[kind].length;start+=128) {
      yield {kind,records:structuredClone(graph[kind].slice(start,start+128))} as Batch;
    }
  }
}

const formatRevision = 13;

export function verify(expected: Graph, snapshot: Graph = expected): void {
  const records = canonical(ordered(snapshot));
  if (snapshot.schema !== 1 || (snapshot !== expected && records !== canonical(ordered(expected)))) throw new Error('record mismatch');
  if (snapshot.evidence.some(r => evidenceHold(r.evidence))) throw Error('Unverified graph evidence');
  if (snapshot.projection === 'research-readings') return verify(publicationInput(snapshot));
  const {stories,events:timeline,chapters,mushaf,...actual}=snapshot;
  if(chapters&&(actual.target!=='research'||canonical(chapters)!==canonical(sahihChapters(actual))))throw Error('invalid Sahih chapters');
  if(timeline&&(!stories||canonical(eventIndex(snapshot))!==canonical(timeline)))throw Error('event index mismatch');
  if(stories&&(actual.target!=='research'||actual.projection!=='integrated'))throw Error('research stories only');
  if (!['research','preview','prod'].includes(actual.target)) throw new Error('unknown target');
  if (actual.projection==='isnad') return checkIsnad(actual);
  if (actual.relations.some(r=>r.kind==='NARRATED_FROM')) throw new Error('isnad only');
  if(stories){
    const readings=(actual.witnesses??[]).flatMap(({payload:p})=>'origin' in p&&p.origin==='catalog'?[p]:[]);
    if(canonical(storyIndex(readings))!==canonical(stories))throw Error('story index mismatch');
  }
  const core=verifyCatalog(verifyHistoryLinks(actual));
  verifyEvents(core);
  verifyUtterances(actual);
  verifyEventReadings(actual);
  const ids = new Set(actual.entities.map(e=>e.id));
  const witnessed = new Map<string,string>();
  const reviewedFacts=new Map<string,{entity:string;fact:Entity['facts'][number]}>();
  const mentions=actual.witnesses?.filter(w=>'paragraphHash' in w.payload)??[];
  if(mentions.length||actual.projection==='people-mentions'){
    const layer=peopleLayer();
    for(const person of layer.entities)for(const fact of person.facts)reviewedFacts.set(fact.id,{entity:person.id,fact});
    const sorted=(rows:Witness[])=>rows.toSorted((a,b)=>a.id.localeCompare(b.id,'en'));
    if(actual.target!=='research'||canonical(sorted(mentions))!==canonical(sorted(layer.witnesses!))||
      layer.entities.some(e=>e.attestations.some(ref=>!actual.entities.find(x=>x.id===e.id)?.attestations.includes(ref))))
      throw Error('person reading mismatch');
  }
  if(mentions.length&&actual.projection==='integrated'){
    for(const [id,f] of classifications(actual).facts)reviewedFacts.set(id,f);
    for(const [id,f] of laqabFacts(actual))reviewedFacts.set(id,{entity:f.person,fact:f.fact});
    checkNames(actual);
    for(const [person,{facts}] of relationshipNames(actual))
      for(const fact of facts)reviewedFacts.set(fact.id,{entity:person,fact});
  }
  const markers=new Map<string,number[]>();
  const verses=actual.projection==='integrated' ? ayahIndex(markers) : undefined;
  if(mushaf){
    if(actual.target!=='research'||!verses||canonical(mushaf)!==canonical(mushafLayout()))throw Error('invalid mushaf layout');
    const links=new Set(actual.relations.filter(e=>e.kind==='HAS_READING').map(e=>e.to));
    for(const verse of verses.values())verse.variants.forEach((variant,i)=>variant.readings.forEach((_,j)=>{
      if(!links.delete(readingAt(verse,i,j,markers).id))throw Error('missing reading '+verse.address);
    }));
    if(links.size)throw Error('extra reading');
    const expected=new Set([...verses.values()].map(v=>v.id));
    for(const e of actual.entities)if(e.kind==='AYAH')expected.delete(e.id);
    if(expected.size)throw Error('incomplete mushaf');
  }
  const dictionaries=new Map<Dictionary,DictionaryEntry[]>();
  const payloads = new Map(actual.witnesses?.map(w=>[w.payload.id,w.payload]));
  const readings = new Map<string,string>();
  for (const {id,hash,payload} of actual.witnesses??[]) {
    if (actual.target!=='research' || !payload.id || id!==JSON.stringify(['canonical',payload.id]) ||
        hash!==digest(canonical(payload))) throw new Error('invalid witness '+id);
    const [kind] = JSON.parse(payload.id);
    if(kind==='HISTORY_LINK'&&'passages' in payload)continue;
    if(kind==='EVENT_READING'&&'paragraphs' in payload){
      witnessed.set(id,payload.event);
      continue;
    }
    if(kind==='PLACE_EVIDENCE'&&'place' in payload){
      witnessed.set(id,payload.place);
      continue;
    }
    if(kind==='PERSON_MENTION'&&'paragraphHash' in payload){
      witnessed.set(id,canonical(['PERSON',payload.person]));
      continue;
    }
    if (kind==='EVENT_ROLE' && 'story' in payload && 'action' in payload) {
      if(payload.identity&&!ids.has(payload.identity)) throw Error('missing role identification');
      witnessed.set(id,payload.person);
      continue;
    }
    if (kind==='SPEECH' && 'story' in payload && 'turn' in payload) {
      witnessed.set(id,payload.person);
      continue;
    }
    if (kind==='CATALOG_STORY' && 'origin' in payload && payload.origin==='catalog') {
      witnessed.set(id,payload.event);
      continue;
    }
    if (kind==='EVENT_SUPPORT' && 'predicate' in payload && 'sourceHash' in payload && 'event' in payload) {
      if(!ids.has(payload.report)||!ids.has(payload.event)||!ids.has(payload.from)||!ids.has(payload.to)) throw Error('missing event endpoint');
      witnessed.set(id,payload.event);
      continue;
    }
    if(kind==='COMMENTARY'&&(!('first' in payload)||canonical(sadiPassages()[payload.ordinal]??null)!==canonical(payload)))
      throw Error('unverified commentary '+payload.id);
    if(kind==='LEXICON'&&'roots' in payload){
      const {book,ordinal}=payload;
      if(book!=='maqayis'&&book!=='mukhtar')throw Error('unknown dictionary');
      const entries=dictionaries.get(book)??lexicon(book).entries;
      dictionaries.set(book,entries);
      if(!entries[ordinal]||canonical(entries[ordinal])!==canonical(payload))throw Error('unverified dictionary entry '+payload.id);
    }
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
        kind==='UTTERANCE' && 'excerpts' in payload ||
        readings.has(id) ||
        kind==='LEXICON' && 'roots' in payload && payload.raw.trim() && payload.source.hash ||
        kind==='COMMENTARY' && 'first' in payload && payload.text && payload.source.hash ||
        kind==='HADITH' && 'hadith' in payload && payload.hadith.routes.length && payload.source.hash))
      throw new Error('unsupported witness '+id);
    witnessed.set(id,payload.id);
  }
  const index = new Map(actual.evidence.map(r=>[r.evidence.id,r.evidence]));
  const events=actual.evidence.filter(r=>r.evidence.assertion.predicate.startsWith('event.'));
  const eventLookup=events.length ? unitLookup(loadModel('.')) : undefined;
  for (const record of actual.evidence) {
    const {evidence,hash} = record;
    if (eventLookup && evidence.assertion.predicate.startsWith('event.')) {
      const original=resolveEvidence({unit:evidence.unit.id,assertion:evidence.assertion.id,predicate:evidence.assertion.predicate},eventLookup);
      if (revision(original)!==hash) throw Error('changed event evidence '+evidence.id);
    }
    if (revision(evidence) !== hash) throw new Error('evidence hash mismatch');
    if (!['PROPOSED', 'DISPUTED'].includes(evidence.assertion.status)) throw new Error('unsupported evidence');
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
  if(events.length){
    const pending=new Set(events.map(r=>r.evidence.id));
    for(const item of [...facts,...actual.relations]){
      for(const ref of item.evidence){
        if(index.get(ref)?.assertion.predicate.startsWith('event.') && !pending.delete(ref))throw Error('duplicate event projection '+ref);
      }
    }
    if(pending.size)throw Error('missing event projection '+pending.values().next().value);
  }
  verifyPlaces(actual);
  if (new Set(facts.map(f=>f.id)).size !== facts.length) throw new Error('duplicate fact');
  for (const entity of actual.entities) {
    const expectedEntity=bookEntity(entity.id,entity.attestations[0]);
    if (expectedEntity.kind!==entity.kind) throw new Error('wrong entity kind');
    const refs = entity.attestations.filter(ref=>!witnessed.has(ref));
    for (const ref of entity.attestations) if (witnessed.has(ref) &&
        witnessed.get(ref)!==entity.id) throw new Error('wrong witness');
    if (!entity.attestations.length || requireRefs(refs).some(r=>r.subject.key !== entity.id && r.object?.key !== entity.id))
      throw new Error('unattested entity '+entity.id);
    if(entity.kind==='REPORT'){
      if(canonical(entity)!==canonical(expectedEntity))throw Error('invalid report format '+entity.id);
      continue;
    }
    if(entity.kind==='PLACE')continue;
    for (const fact of entity.facts) {
      const reviewed=reviewedFacts.get(fact.id);
      if(reviewed){
        if(reviewed.entity!==entity.id||canonical(reviewed.fact)!==canonical(fact))throw Error('invalid reviewed property '+fact.id);
        if(fact.predicate==='TYPE'&&fact.role==='expedition'&&fact.id!==keyOf('classification',entity.id,'event.kind',String(fact.value))){
          const [claim]=requireRefs([fact.evidence[0]]);
          if(claim.subject.key!==entity.id || claim.assertion.predicate!=='event.kind' || eventValue(claim)!==fact.value)
            throw Error('invalid event kind '+fact.id);
        }
        reviewedFacts.delete(fact.id);
        continue;
      }
      if(mentions.length&&actual.projection==='integrated'&&fact.predicate==='LAQAB')throw Error('unexpected title property');
      if (fact.value == null || !fact.evidence.length || requireRefs(fact.evidence).some(r => {
        const expected=graphFact(r.assertion.predicate);
        return r.subject.key !== entity.id || expected.predicate !== fact.predicate || expected.role !== fact.role ||
          (r.assertion.predicate.startsWith('event.') ? eventValue(r) : propertyValue(r)) !== fact.value;
      })) throw new Error('invalid property '+fact.id);
    }
  }
  if(reviewedFacts.size)throw Error('missing reviewed property');
  const ayat = new Set(witnessed.values());
  function sourceTarget(r:Graph['evidence'][number]['evidence']) {
    if (r.object) return r.object.key;
    const {predicate,value} = r.assertion;
    if ((predicate==='ABOUT_AYAH' || predicate==='REVEALED_ABOUT') && 'classified' in value) {
      const target=JSON.stringify(['AYAH',value.classified]);
      if (ayat.has(target)) return target;
    }
  }
  const tied=(predicate:string)=>ofBattle(predicate)||isPlaceTie(predicate);
  const ties=new Set(actual.evidence.filter(r=>tied(r.evidence.assertion.predicate)).map(r=>r.evidence.id));
  const revealed=new Set(actual.evidence.flatMap(({evidence:e})=>isAyahTie(e.assertion.predicate)?
    (ayatIn(e.subject.identification?.ayat??'')??[]).map(address=>canonical([e.id,e.assertion.predicate,JSON.stringify(['AYAH',address]),e.object?.key])):[]));
  for (const edge of core.relations) {
    if (isAyahTie(edge.kind)) {
      const [ref]=edge.evidence;
      if (edge.evidence.length!==1 || !ids.has(edge.to) || !ayat.has(edge.from) || !revealed.delete(canonical([ref,edge.kind,edge.from,edge.to])) ||
          canonical(edge.qualifiers)!==canonical(tieQualifiers(index.get(ref)!)))
        throw Error('invalid ayah tie '+edge.id);
      continue;
    }
    if (isEventLink(edge)) continue;
    if (edge.kind==='HAS_READING') {
      const [ref] = edge.evidence;
      if (edge.evidence.length!==1 || !ids.has(edge.from) || !ids.has(edge.to) || edge.qualifiers.length ||
          readings.get(ref)!==edge.from || witnessed.get(ref)!==edge.to ||
          edge.id!==JSON.stringify(['HAS_READING',edge.from,edge.to])) throw new Error('invalid reading edge');
      continue;
    }
    if (!ids.has(edge.from) || !ids.has(edge.to) || !edge.evidence.length ||
      requireRefs(edge.evidence).some(r=>{
        const to=sourceTarget(r);
        if (!to) return true;
        const expected=projectRelation({kind:r.assertion.predicate,from:r.subject.key,to});
        return expected.kind!==edge.kind||expected.from!==edge.from||expected.to!==edge.to;
      }))
      throw new Error('invalid relation '+edge.id);
    if (tied(edge.kind)) {
      const [ref]=edge.evidence;
      if (edge.evidence.length!==1 || !ties.delete(ref) || canonical(edge.qualifiers)!==canonical(tieQualifiers(index.get(ref)!)))
        throw Error('invalid tie projection '+edge.id);
    }
    for (const fact of edge.qualifiers) {
      if (fact.value == null || !fact.evidence.length) throw new Error('invalid qualifier '+fact.id);
      requireRefs(fact.evidence);
    }
  }
  if (ties.size) throw Error('missing tie projection '+ties.values().next().value);
  if (revealed.size) throw Error('missing ayah tie '+revealed.values().next().value);
  validateProjection(snapshot);
}

function hashes(dir:string) {
  return Object.fromEntries(readdirSync(dir).sort().map(name=>[name,digest(readFileSync(join(dir,name)))]));
}

export function packageIdentity(graph:Graph,writers:Writer[],researchHashes?:Record<string,string>){
  if (!researchHashes) checkGenerated();
  const names = writers.map(w=>w.name).sort();
  if (!names.length || names.some(n=>!/^[a-z][a-z0-9]*$/.test(n)) || new Set(names).size !== names.length) throw new Error('invalid writers');
  const sources = Object.fromEntries(graph.evidence.flatMap(({evidence}) =>
    evidence.citations.map(c=>[c.source.filePath,c.pageHash])));
  const tools = {node:process.versions.node,sqlite:process.versions.sqlite,neo4j:neo4jImage};
  return {formatRevision,tools,sources,extractor:graph.projection+'-v1',schema:graph.schema,projection:graph.projection,target:graph.target, glossaryHashes:researchHashes??glossaryHashes,
    graphHash:digest(canonical(graph)),writers:names};
}

export async function packageGraph(root:string, input:Graph, writers:Writer[], researchHashes?:Record<string,string>) {
  if (researchHashes && input.target!=='research') throw new Error('research only');
  const graph = ordered(structuredClone(input));
  verify(graph);
  const identity=packageIdentity(graph,writers,researchHashes);
  const build = digest(canonical(identity));
  mkdirSync(root,{recursive:true});
  const stage = mkdtempSync(join(root,'.stage-'));
  const output = join(root,build);
  try {
    const artifacts:Record<string,Record<string,string>> = {};
    for (const writer of writers) {
      const dir = join(stage,writer.name);
      mkdirSync(dir);
      const {entities,relations,evidence,...header}=graph;
      await writer.write(dir,structuredClone(header),build,batches({entities,relations,evidence,...header}));
      verify(graph,writer.read(dir,build));
      artifacts[writer.name] = hashes(dir);
    }
    const manifest = canonical({...identity,build,artifacts,counts:[graph.entities.length,graph.relations.length,graph.evidence.length]});
    writeFileSync(join(stage,'manifest.json'),manifest);
    if (!existsSync(output)) renameSync(stage,output);
    else {
      if (readFileSync(join(output,'manifest.json'),'utf8') !== manifest) throw new Error('manifest mismatch');
    }
    for (const name of identity.writers) if (canonical(hashes(join(output,name))) !== canonical(artifacts[name])) throw new Error('artifact mismatch');
    const pointer = stage+'.pointer';
    writeFileSync(pointer,build);
    renameSync(pointer,join(root,'current'));
    return build;
  } finally {
    rmSync(stage,{recursive:true,force:true});
    rmSync(stage+'.pointer',{force:true});
  }
}

export function openPackage(root:string,writer:Writer,target:Graph['target'],build=readFileSync(join(root,'current'),'utf8')) {
  if (!/^[0-9a-f]{64}$/.test(build)) throw new Error('invalid pointer');
  const dir = join(root,build);
  const {artifacts,counts,build:recorded,...identity} = JSON.parse(readFileSync(join(dir,'manifest.json'),'utf8'));
  const names = Object.keys(artifacts).sort();
  if (build !== recorded || digest(canonical(identity)) !== build || identity.formatRevision !== formatRevision ||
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
  verify(graph);
  return {graph,build};
}
