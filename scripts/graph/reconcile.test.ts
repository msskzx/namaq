import { expect,it } from 'vitest';
import { loadGlossary } from '../../src/lib/glossary/registry';
import { keyOf } from '../../src/lib/knowledge/evidence';
import { reviewClaims, matchIndex, routeReview } from './reconcile';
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
