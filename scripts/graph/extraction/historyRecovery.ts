import { readFileSync } from 'node:fs';
import { z } from 'zod';
import work from '../../../data/graph/decisions/history-work.json';
import { predicateMetadata } from '../../../src/lib/glossary/generated';
import { verifyReadings } from '../../../src/lib/model/verification';
import { UnitFileSchema,type WorkFolder } from '../../../src/lib/model/types';
import { unitLookup } from '../../../src/lib/model/review';
import { resolveEvidence } from '../../../src/lib/knowledge/evidence';
import { evidenceHold } from '../../../src/lib/knowledge/publication';
import { revision } from '../../../src/lib/knowledge/closure';
import { loadStorePage,pageAnchors } from '../../../src/lib/history/sourceStore';
import type { ClaimRecord } from '../evaluation/historicalClaims';
import { matchForm } from '../../../src/lib/model/span';
import { canonical,digest,type Graph } from '../assembly/records';
import { inventory,type Review } from '../assembly/recovery';

const annotations=UnitFileSchema.pick({spans:true,statements:true,mentions:true,identifications:true,assertions:true})
  .extend({unit:z.string(),work:z.string()}).array();

export function readAnnotations(){
  return annotations.parse(JSON.parse(readFileSync('data/graph/readings/history-readings.json','utf8')));
}

export async function recoverEvidence(original:WorkFolder[],rows:ReturnType<typeof readAnnotations>) {
  const added = researchReading(original,rows);
  return new Map([...added].filter(([, record]) => !evidenceHold(record.evidence)));
}

export function researchReading(folders:WorkFolder[],rows:ReturnType<typeof readAnnotations>) {
  const lookup=unitLookup(folders);
  const jobs=new Map(work.map(j=>[j.work,j]));
  const refs=rows.flatMap(row=>{
    const job=jobs.get(row.work);
    const file=lookup(row.unit)?.file;
    if(!job||job.unit!==row.unit||!row.assertions.length||!file||digest(canonical(row))!==job.reading)
      throw Error('stale reading '+row.unit);
    for(const key of ['spans','statements','mentions','identifications'] as const){
      for(const record of row[key]){
        const match=file[key].find(item=>item.id===record.id);
        if(!match||canonical(match)!==canonical(record))throw Error('Changed archived support '+record.id);
      }
    }
    return row.assertions.map(a=>{
      const current=file.assertions.find(assertion=>assertion.id===a.id);
      if(!current||current.predicate!==job.predicate||current.verification!=='CHECKED')
        throw Error('Missing checked finding '+row.unit+'#'+a.id);
      const reading={...current};
      delete reading.verification;
      delete reading.checkedRevision;
      if(canonical(reading)!==canonical(a))throw Error('Changed archived finding '+a.id);
      return {unit:row.unit,assertion:a.id,predicate:a.predicate};
    });
  });
  verifyReadings(folders,'.');
  const added=new Map(refs.map(ref=>{
    const evidence=resolveEvidence(ref,lookup);
    return [evidence.id,{evidence,hash:revision(evidence)}];
  }));
  if(added.size!==refs.length) throw Error('duplicate discovery');
  return added;
}

export function locate(c:ClaimRecord['citations'][number]) {
  const hit=/^(\d+)\/(\d+)-p\d+$/.exec(c.passageAnchor??'');
  const alias=hit && c.sourceSlug==='siyar-alam-al-nubala-risalah' &&
    ((['1','2'].includes(hit[1]) && c.volume==='السيرة '+hit[1]) ||
      (+hit[1]>=4 && c.volume===String(+hit[1]-3)));
  if (!hit || (c.volume && c.volume!==hit[1] && !alias) || c.pageReference!==hit[2] || !/^[a-z0-9-]+$/.test(c.sourceSlug)) return;
  const page=loadStorePage('.',c.sourceSlug,+hit[1],hit[2]);
  if (!page) return;
  const paragraph=pageAnchors(+hit[1],hit[2],page.body).get(hit[0]);
  if (!paragraph) return;
  const start=paragraph.indexOf(c.excerptArabic);
  return {source:c.sourceSlug,volume:+hit[1],page:hit[2],anchor:hit[0],pageHash:digest(page.body),
    paragraph,start,end:start<0?null:start+c.excerptArabic.length,
    exact:start>=0 && !!c.excerptArabic.trim() && paragraph.lastIndexOf(c.excerptArabic)===start};
}

export const holds=new Map([
  ['asma/dhat-an-nitaqayn','Retain Aisha’s explanation of the byname at 1/266–267 separately from Asma’s report and the explanation that follows it at 5/289.'],
  ['prophet/ayah-al-anbiya','The verse establishes 21:107 only. See prophet/virtues for the separate report marked مرسلا on 1/39.'],
  ['abu-hudhayfah-siyar13/brother-musab','pronoun follows Abu Hashim in the preceding paragraphs'],
  ['abu-bardah-ibn-niyar-siyar13/maternalUncle','subject is maternal uncle'],
  ['abu-sufyan-ibn-harb-siyar13/father-in-law','subject is father-in-law'],
  ['al-abbas-ibn-abd-al-muttalib-siyar11/nephew-aqil','subject is paternal uncle'],
  ['jabr-ibn-atik-siyar/paternal-uncle-harith','object is paternal uncle'],
  ['prophet/grandfather','subject is grandson'],
  ['prophet/uncle-abu-talib','subject is paternal nephew'],
  ['waraqah/uncle-khadijah','conflicting uncle and cousin reports'],
  ['waraqah/cousin-khadijah','conflicting uncle and cousin reports'],
  ['hamzah/uncle-prophet','subject is paternal uncle'],
  ['saad/maternal-uncle-of-prophet','kinship address alone cannot establish genealogy'],
  ['mutah/zayd-command','appointment alone cannot establish attendance'],
]);

export function decisions(review:Review,graph:Graph,added:Awaited<ReturnType<typeof recoverEvidence>>) {
  const evidence=new Map(graph.evidence.map(r=>[r.evidence.id,r.evidence]));
  const witnesses=new Set(graph.witnesses?.map(w=>w.id));
  const refs=new Map([...graph.relations,...graph.entities.flatMap(e=>e.facts)].map(r=>[r.id,r.evidence]));
  const ids=new Set(graph.entities.map(e=>e.id));
  const claims=new Map(review.batches.flatMap(b=>b.records.map(r=>[r.claim.key,r] as const)));
  return inventory(review).map(({id,hash,record:r})=>{
    const predicate='claim' in r?('rule' in r ? r.rule.target : undefined):r.predicate;
    const keys='claim' in r?[r.claim.key]:Array.isArray(r.record.claims)?r.record.claims:[];
    const linked=keys.map(key=>claims.get(key));
    const citations=linked.flatMap(row=>row?.claim.citations.map(c=>({key:row.claim.key,c,location:locate(c)}))??[]);
    const valid=linked.filter(row=>row && row.source && row.target && row.source===r.source && row.target===r.target && 'rule' in row && row.rule.target===predicate);
    const aligned=new Set(valid.map(row=>row!.claim.key));
    const relevant=[...added.values()].filter(({evidence:e})=>e.assertion.predicate===predicate&&e.subject.key===r.source&&e.object?.key===r.target);
    const candidates=r.matches.flatMap(m=>refs.get(m)??[]).flatMap(ref=>{
      const assertion=evidence.get(ref);
      if(assertion) return [assertion];
      if(witnesses.has(ref)) return [];
      throw Error('unknown evidence reference '+ref);
    });
    const overlaps=[...candidates,...relevant.map(p=>p.evidence)].flatMap(e=>e.statements.flatMap(s=>s.quotes.flatMap(q=>
      citations.filter(({key,c,location:l})=>aligned.has(key) && l?.exact && q.pageHash===l.pageHash && q.layer==='MAIN' && q.witness.slug===l.source &&
        q.volume===l.volume && q.page===l.page && l.paragraph.includes(q.raw) &&
        matchForm(q.raw)===matchForm(c.excerptArabic)).map(({key})=>({key,assertion:e.id,span:q.id})))));
    const proposed=relevant.filter(p=>overlaps.some(o=>o.assertion===p.evidence.id));
    const held=keys.filter(k=>!aligned.size || aligned.has(k)).map(k=>holds.get(k)).find(Boolean);
    const endpoints=[r.source,r.target].filter(k=>!k || !ids.has(k));
    const disposition=held?'interpretation required':linked.some(x=>x?.claim.disputed)?'disputed':
      proposed.length?'new evidence':!valid.length?'no aligned source claim':
      !predicate || !Object.hasOwn(predicateMetadata,predicate)?'unsupported model predicate':
      !citations.some(c=>aligned.has(c.key) && c.location?.exact)?'verify source text':
      endpoints.length?'resolve identity':overlaps.length?'same statement, compare qualifications':
      r.matches.length?'compare testimony':'needs modeled statement';
    const endpointsKey=r.source && r.target && predicate?[r.source,r.target]:undefined;
    if (predicate==='SIBLING_OF' || predicate==='MARRIED') endpointsKey?.sort();
    return {id,hash,keys,aligned:[...aligned],predicate,source:r.source,target:r.target,triple:endpointsKey && canonical([predicate,...endpointsKey]),
      citations,matches:r.matches,overlaps,missingBaselineEndpoints:endpoints,held,disposition,
      additions:proposed.map(p=>({id:p.evidence.id,hash:p.hash}))};
  });
}
