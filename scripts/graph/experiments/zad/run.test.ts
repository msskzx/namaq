import { expect,it } from 'vitest';
import { compareReadings,overlap } from './run';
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
