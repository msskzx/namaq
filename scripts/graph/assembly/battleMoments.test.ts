import { readFileSync } from 'node:fs';
import { expect,it } from 'vitest';
import { loadIdentities } from '../../../src/lib/catalog/identity';
import names from '../../../data/entities/battleNames.json';
import { keyOf } from '../../../src/lib/knowledge/evidence';
import selections from '../../../data/graph/decisions/battle-moments.json';
import { battleMoments } from './battleMoments';

const entities=new Set([...Object.keys(names).map(slug=>keyOf('EVENT',slug)),
  ...[...loadIdentities().keys()].map(slug=>keyOf('PERSON',slug))]);

it('keeps each moment in order with the chain, words, attribution, edition and linked people',()=>{
  const result=battleMoments(entities);
  expect(result.size).toBeGreaterThan(0);
  for(const {event,source,volume,selections:chosen} of selections){
    const moments=result.get(keyOf('EVENT',event))!;
    expect(moments.map(m=>m.id)).toEqual(chosen.map(m=>m.id));
    for(const [i,m] of moments.entries()){
      expect([m.source,m.volume,m.title]).toEqual([source,volume,chosen[i].title]);
      expect(m.people).toEqual(chosen[i].people.map(slug=>keyOf('PERSON',slug)));
      for(const field of ['chain','quote','grading'] as const){
        expect(m[field].map(({page,start,end})=>({page,start,end}))).toEqual(chosen[i][field]);
      }
      for(const part of [...m.chain,...m.quote,...m.grading]){
        const body=readFileSync('data/history/sources/'+m.source+'/v'+m.volume+'/'+part.page+'.md','utf8');
        expect(body.slice(part.start,part.end)).toBe(part.text);
      }
    }
  }
});

it('rejects a detached attribution, stale page and unresolved person',()=>{
  const input=structuredClone(selections);
  const moment=input[0].selections[0];
  moment.grading[0].start++;
  expect(()=>battleMoments(entities,input)).toThrow(/skipped battle text/);
  moment.grading[0].start--;
  moment.people.push('unresolved');
  expect(()=>battleMoments(entities,input)).toThrow(/invalid battle moment identity/);
  moment.pages[0].hash='0'.repeat(64);
  expect(()=>battleMoments(entities,input)).toThrow(/changed battle page/);
});
