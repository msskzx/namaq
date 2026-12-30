import { expect,it } from 'vitest';
import { locate } from './historyRecovery';
import { pageAnchors,loadStorePage } from '../../../src/lib/history/sourceStore';

it('requires the original paragraph, wording and printed page even for a known source',()=>{
  const sourceSlug='siyar-alam-al-nubala-risalah';
  const pageReference='318';
  const body=loadStorePage('.',sourceSlug,4,pageReference)!.body;
  const [passageAnchor,excerptArabic]=[...pageAnchors(4,pageReference,body)][0];
  const citation={extractionUrl:'https://shamela.ws/book/10906/1744',sourceSlug,pageReference,excerptArabic,passageAnchor,accessedAt:'2026-12-19'};
  expect(locate(citation)?.exact).toBe(true);
  expect(locate({...citation,pageReference:'319'})).toBeUndefined();
  expect(locate({...citation,volume:'2'})).toBeUndefined();
  expect(locate({...citation,volume:'1'})?.exact).toBe(true);
  expect(locate({...citation,excerptArabic:'لم '+excerptArabic})?.exact).toBe(false);
});

import { loadModel } from '../../../src/lib/model/load';
import { recoverEvidence,readAnnotations } from './historyRecovery';

it('resolves findings without roster or batch endpoints and rejects stale reading work',async()=>{
  const model=loadModel('.');
  const annotations=readAnnotations();
  const result=await recoverEvidence(model,annotations);
  expect(result.size).toBeGreaterThan(0);
  for(const [id,{evidence}] of result) {
    expect(id).toBe(evidence.id);
    expect(evidence.object?.key).toBeTruthy();
    expect(evidence.statements.some(s=>s.quotes.length)).toBe(true);
  }
  const first=annotations[0];
  const file=model.flatMap(f=>f.units).find(u=>u.unit.id===first.unit)!;
  const claim=file.assertions.find(a=>a.id===first.assertions[0].id)!;
  const object=claim.value;
  if(!('object' in object))throw Error('Expected a parent');
  const reversed={...claim,subject:object.object,value:{...object,object:claim.subject}};
  const index=file.assertions.indexOf(claim);
  file.assertions[index]=reversed;
  await expect(recoverEvidence(model,annotations)).rejects.toThrow(/Changed archived finding/);
  file.assertions[index]=claim;
  claim.checkedRevision='0'.repeat(64);
  await expect(recoverEvidence(model,annotations)).rejects.toThrow(/expired check/);
  file.assertions=file.assertions.filter(a=>a!==claim);
  await expect(recoverEvidence(model,annotations)).rejects.toThrow(/Missing checked finding/);
  annotations[0].work='obsolete';
  await expect(recoverEvidence(model,annotations)).rejects.toThrow(/stale/);
});

import { decisions } from './historyRecovery';
import { eventLinks } from './eventLinks';
import { reconciliation } from '../evaluation/reconcile';

it('keeps report witnesses out of assertion matching and rejects missing evidence',async()=>{
  const graph=eventLinks();
  const review=await reconciliation(graph,[]);
  const record=review.batches.flatMap(b=>b.records).find(r=>r.claim.relationshipType&&r.matches.length);
  expect(record).toBeDefined();
  const rows=decisions(review,graph,new Map());
  expect(rows.some(row=>row.keys.includes(record!.claim.key)&&!row.overlaps.length)).toBe(true);
  graph.witnesses=[];
  expect(()=>decisions(review,graph,new Map())).toThrow(/unknown evidence reference/);
});
