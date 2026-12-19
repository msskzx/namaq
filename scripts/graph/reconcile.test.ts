import { expect,it } from 'vitest';
import { loadGlossary } from '../../src/lib/glossary/registry';
import { keyOf } from '../../src/lib/knowledge/evidence';
import { reviewClaims, matchIndex, routeReview, verseReview, reconciliation } from './reconcile';
import { sahih } from '../../src/lib/knowledge/domains/hadith';

it('matches only normalized endpoints while retaining disputes, fields and original evidence',()=>{
  const edge={id:'a',kind:'CHILD_OF',from:keyOf('PERSON','child'),to:keyOf('PERSON','father'),qualifiers:[],evidence:['proof'] as const};
  const match=matchIndex({relations:[edge],entities:[]});
  const claim={key:'c',subjectKind:'PERSON' as const,subjectSlug:'father',relatedSubjectKind:'PERSON' as const,
    relatedSubjectSlug:'child',relationshipType:'FATHER',field:'fullName',assertion:'والده',disputed:true,citations:[]};
  const rows=reviewClaims(loadGlossary(),match,[claim,{...claim,key:'other',relationshipType:'PATERNAL_UNCLE'}]);
  expect(rows[0]).toMatchObject({claim,field:'name.full',matches:['a'],from:edge.from,to:edge.to});
  expect(rows[1]).toMatchObject({matches:[],reason:'direction'});
  expect(rows[1].from).toBeUndefined();
  expect(match('CHILD_OF',edge.to,edge.from)).toEqual([]);
  expect(match('ABSENT_FROM',edge.from,edge.to)).toEqual([]);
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
  const match=matchIndex({entities:[],relations:[{id:'one',kind:range.kind,from:keyOf('PERSON','p'),to:keyOf('AYAH','1:1'),evidence:['ref'],qualifiers:[]}]});
  expect(verseReview(range,match).matches).toEqual([]);
  expect(verseReview({...range,about:'p'},match).matches.map(m=>m.edges)).toEqual([['one'],[]]);
});
it('accounts for live historical and catalog records including all battle reports',async()=>{
  const review=await reconciliation({target:'research',schema:1,projection:'test',entities:[],relations:[],evidence:[]},[]);
  const records=review.batches.flatMap(b=>b.records);
  expect(records.filter(r=>r.claim.relationshipType)).toHaveLength(548);
  expect(records.filter(r=>r.claim.relationshipType && r.field)).toHaveLength(3);
  expect(review.roster).toHaveLength(253);
  expect(review.moments.filter(m=>m.moment.isnad && m.moment.quote)).toHaveLength(7);
  expect(review.events.flatMap(e=>e.people)).toHaveLength(635);
  expect(review.events.flatMap(e=>e.verses)).toHaveLength(43);
  expect(review.utterances).toHaveLength(42);
  expect(review.orderings).toHaveLength(5);
},30000);
