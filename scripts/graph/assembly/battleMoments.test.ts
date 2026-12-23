import { readFileSync } from 'node:fs';
import { expect,it } from 'vitest';
import type { AppBattle } from '../../../shared/battles/battle';
import { keyOf } from '../../../src/lib/knowledge/evidence';
import selections from '../../../data/graph/decisions/battle-moments.json';
import { battleMoments } from './battleMoments';

const battles:AppBattle[]=JSON.parse(readFileSync('shared/data/battles/battles.json','utf8'));
const entities=new Set(battles.flatMap(b=>[keyOf('EVENT',b.slug),
  ...b.moments.flatMap(m=>m.people.map(p=>keyOf('PERSON',p.slug)))]));

it('keeps each moment in order with the chain, words, attribution, edition and linked people',()=>{
  const result=battleMoments(entities);
  expect(result.size).toBeGreaterThan(0);
  for(const battle of battles){
    const moments=result.get(keyOf('EVENT',battle.slug))??[];
    expect(moments).toHaveLength(battle.moments.length);
    for(const [i,m] of moments.entries()){
      const previous=battle.moments[i];
      const printed=(parts:typeof m.quote)=>parts.map(p=>p.text).join(' ').replace(/\s+/gu,' ');
      expect(m.title).toBe(previous.title);
      expect(m.people).toEqual(previous.people.map(p=>keyOf('PERSON',p.slug)));
      expect(printed(m.chain)).toBe(previous.isnad);
      expect(printed(m.quote)).toBe(previous.quote);
      expect(printed(m.grading)).toBe(previous.grading);
      expect(m.quote[0].url).toBe(previous.url);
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
