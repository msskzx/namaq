import saved from '../../../data/graph/readings/siyar-v4-16-25.json';
import { expect,it } from 'vitest';
import { entries,readingFingerprint,instructions,siyarBatch } from './entry';
import { entryReadings } from './people';

it('retains uncued text, repeated printed headings and headings split over paragraphs',()=>{
  const text=['١٦','- اسم','خرج','١٧ - اسم','١٧ - اسم','عاد','١٨ - اسم'];
  const input=text.map((text,i)=>({anchor:String(i),text}));
  expect(entries(input,16,17).flatMap(e=>e.paragraphs)).toEqual(input.slice(0,-1));
  expect(()=>entries(input.slice(0,-1),16,17)).toThrow(/incomplete/);
  expect(()=>entries([...input.slice(0,3),input[6]],16,17)).toThrow(/unexpected/);
});

it('rejects stale readings when context outside the selected paragraph changes',()=>{
  const packet=siyarBatch();
  const data={fingerprint:readingFingerprint(packet),rows:[]};
  packet.entries[0].paragraphs.at(-1)!.text+=' تغير';
  expect(()=>entryReadings(data,packet)).toThrow(/changed entry/);
});

it('keeps the requested output separate from glossary reading cues',()=>{
  const result=instructions('PERSON',['CHILD_OF']);
  expect(result.target.kind).toBe('entity');
  expect(result.guides[0].include.length).toBeGreaterThan(0);
  expect(result.guides[0].exclude.length).toBeGreaterThan(0);
  expect(()=>instructions('UNKNOWN',[])).toThrow(/unknown entity/);
});

it('replays the saved entry when a discovery cue changes and stops when evidence requirements change',()=>{
  const packet=siyarBatch();
  packet.guide.guides[0].include.push('new discovery cue');
  expect(entryReadings(saved,packet)).toEqual(entryReadings(saved));
  packet.guide.target.definition+=' revised';
  expect(()=>entryReadings(saved,packet)).toThrow(/changed entry/);
});

it('keeps a saved reading valid when only display labels change',()=>{
  const packet=siyarBatch();
  packet.guide.target.label+=' آخر';
  if (packet.guide.target.kind === 'entity') packet.guide.target.types.SAHABI+=' آخر';
  packet.guide.guides[0].target.label+=' آخر';
  expect(entryReadings(saved,packet)).toEqual(entryReadings(saved));
});
