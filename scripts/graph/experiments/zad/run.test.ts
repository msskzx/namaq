import { expect,it } from 'vitest';
import { comparePairs,compareReadings,overlap } from './run';
import a from './zadA.json';
import b from './zadB.json';

it('requires the source line and both readings before proposing a list citation',()=>{
  compareReadings([a,b]);
  const edited=structuredClone(b);
  const row=edited.find(r=>r.page===110 && r.line===9 && r.predicate==='MARRIED')!;
  row.decision='hold';
  expect(()=>compareReadings([a,edited])).toThrow();
  row.decision='candidate';
  row.line++;
  expect(()=>compareReadings([a,edited])).toThrow(/unanchored/);
});

it('counts an existing excerpt inside a longer quote only once on the same page',()=>{
  expect(overlap('["p","10","30"]','["p","2","11"]')).toBe(true);
  expect(overlap('["p","10","30"]','["q","2","11"]')).toBe(false);
  expect(overlap('["p","10","30"]','["p","30","40"]')).toBe(false);
});

it('checks every cited statement for a reversed marriage but keeps parentage directional',()=>{
  const pair={from:'a',to:'b'};
  const reverse={from:'b',to:'a'};
  const matches=comparePairs([
    {...pair,id:'marriage',kind:'MARRIED',evidence:['other','same']},
    {...pair,id:'child',kind:'CHILD_OF',evidence:['same']},
  ],[
    {evidence:{id:'same',statements:[{quotes:[{anchor:'["p","10","30"]'}]}]}},
    {evidence:{id:'other',statements:[{quotes:[{anchor:'["q","10","30"]'}]}]}},
  ]);
  expect(()=>matches({...reverse,kind:'MARRIED'},'["p","2","11"]')).toThrow(/existing statement/);
  expect(matches({...reverse,kind:'MARRIED'},'["p","30","40"]')).toEqual([{id:'marriage'}]);
  expect(()=>matches({...reverse,kind:'CHILD_OF'},'["p","30","40"]')).toThrow(/existing pair/);
});
