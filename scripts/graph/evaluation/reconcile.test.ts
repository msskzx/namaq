import { peopleFixture } from '../experiments/pilot';
import { loadCatalog } from '../../../src/lib/catalog/loadCatalog';
import { loadModel } from '../../../src/lib/model/load';
import { inventory } from './inventory';
import { library } from '../assembly/library';
import { expect,it } from 'vitest';
import { loadGlossary } from '../../../src/lib/glossary/registry';
import { keyOf } from '../../../src/lib/knowledge/evidence';
import { reviewClaims, matchIndex, routeReview, verseReview, reconciliation } from './reconcile';
import { sahih } from '../../../src/lib/knowledge/domains/hadith';

it('matches only normalized endpoints while retaining disputes, fields and original evidence',()=>{
  const edge={id:'a',kind:'CHILD_OF',source:keyOf('PERSON','child'),target:keyOf('PERSON','father'),qualifiers:[],evidence:['proof'] as const};
  const match=matchIndex({evidence:[],relations:[edge],entities:[]});
  const claim={key:'c',subjectKind:'PERSON' as const,subjectSlug:'father',relatedSubjectKind:'PERSON' as const,
    relatedSubjectSlug:'child',relationshipType:'FATHER',field:'fullName',assertion:'والده',disputed:true,citations:[]};
  const rows=reviewClaims(loadGlossary(),match,[claim,{...claim,key:'other',relationshipType:'PATERNAL_UNCLE'}]);
  expect(rows[0]).toMatchObject({claim,field:'NAME',role:'full',matches:['a'],source:edge.source,target:edge.target});
  expect(rows[1]).toMatchObject({matches:[],reason:'direction'});
  expect(rows[1].source).toBeUndefined();
  expect(match('CHILD_OF',edge.target,edge.source)).toEqual([]);
  expect(match('ABSENT_FROM',edge.source,edge.target)).toEqual([]);
});
it('keeps printed narrator names, modes and route boundaries without asserting identities',()=>{
  const report=sahih('bukhari',1);
  const routes=routeReview({...report,hadith:{...report.hadith,routes:[...report.hadith.routes,...report.hadith.routes]}});
  expect(routes).toHaveLength(2);
  expect(routes[0].pairs).toHaveLength(report.hadith.routes[0].chain!.length-1);
  expect(routes[0].pairs[0].source.name).toBe('سُفْيَانُ');
  expect(routes[0].pairs[0]).not.toHaveProperty('id');
  expect(routes[1].route).toBe(1);
});
it('compares named verses without inventing a target or claiming the entire range',()=>{
  const range={from:'1:1',to:'1:2',kind:'REVEALED_ABOUT' as const,evidence:[]};
  const match=matchIndex({evidence:[],entities:[],relations:[{id:'one',kind:range.kind,source:keyOf('AYAH','1:1'),target:keyOf('PERSON','p'),evidence:['ref'],qualifiers:[]}]});
  expect(()=>verseReview({...range,to:'1:8'},match)).toThrow(/invalid catalog range/);
  expect(()=>verseReview({...range,from:'999:1',to:'999:1'},match)).toThrow(/invalid catalog range/);
  expect(verseReview(range,match).matches).toEqual([]);
  expect(verseReview({...range,about:'p'},match).matches.map(m=>m.edges)).toEqual([['one'],[]]);
});
it('accounts for live historical and catalog records including all battle reports',async()=>{
  const folders=loadModel('.');
  const {graph}=library();
  const review=await reconciliation(graph,folders);
  const slugs=review.titles.map(t=>t.slug);
  expect(slugs).toEqual([...slugs].sort());
  const records=review.batches.flatMap(b=>b.records);
  const {relationships}=await inventory();
  const catalog=await loadCatalog();
  expect(records.filter(r=>r.claim.relationshipType).map(r=>r.claim.key)).toEqual(relationships.map(r=>r.key));
  expect(records.filter(r=>r.claim.relationshipType && r.field).length).toBeGreaterThan(0);
  expect(review.roster.map(r=>r.record)).toEqual(catalog.battles.flatMap(b=>b.participants));
  expect(review.moments.map(m=>m.moment)).toEqual(catalog.battles.flatMap(b=>b.moments??[]));
  expect(review.events.flatMap(e=>e.people)).toHaveLength(catalog.events.flatMap(e=>e.people).length);
  expect(review.events.flatMap(e=>e.verses.map(v=>v.range))).toEqual(catalog.events.flatMap(e=>e.ayat??[]));
  expect(review.utterances.map(u=>u.record)).toEqual(catalog.utterances);
  expect(review.orderings.map(o=>o.record)).toEqual(catalog.orderings);
  expect(review.isnads.map(i=>i.report)).toEqual(folders.flatMap(f=>f.units.flatMap(u=>u.reports.filter(r=>r.isnadSpan))));
  const routes=graph.witnesses!.flatMap(w=>'hadith' in w.payload?w.payload.hadith.routes:[]);
  expect(review.routes.length).toBeGreaterThan(0);
  expect(review.routes.map(r=>r.pairs.length)).toEqual(routes.map(r=>Math.max(0,(r.chain?.length??0)-1)));
});

it('matches a legacy title claim to the holder’s fact without a title node',()=>{
  const person=keyOf('PERSON','holder');
  const [source]=peopleFixture(loadModel('.')).evidence;
  source.evidence.assertion.predicate='LAQAB';
  source.evidence.assertion.value={classified:'byname',spans:['name']};
  const fact={id:keyOf('laqab',person,'الصديق'),predicate:'LAQAB',value:'الصديق',evidence:[source.evidence.id] as const};
  const match=matchIndex({evidence:[source],relations:[],entities:[{kind:'PERSON',id:person,attestations:[source.evidence.id],facts:[fact]}]});
  expect(match('LAQAB',person,keyOf('TITLE','byname'))).toEqual([fact.id]);
  expect(match('LAQAB',keyOf('PERSON','other'),keyOf('TITLE','byname'))).toEqual([]);
});
