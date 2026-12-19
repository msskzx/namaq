import { expect,it } from 'vitest';
import { ayahIndex } from '../../src/lib/knowledge/domains/quran';
import { sahih } from '../../src/lib/knowledge/domains/hadith';
import { library, verseRecords } from './library';
import { canonical,digest,verify } from './package';

it('rejects changed reading evidence, endpoints and non-research use',()=>{
  const markers=new Map<string,number[]>();
  const index=ayahIndex(markers);
  const shifted=verseRecords([index.get('4:163')!],markers);
  expect(shifted.witnesses!.some(w=>'rawis' in w.payload && w.payload.at[0]===25 && w.payload.locus[0]===24)).toBe(true);
  verify(shifted,shifted);
  const forged=structuredClone(index.get('1:4')!);
  forged.variants[0].readings[0].text='forged';
  const altered=verseRecords([forged],markers);
  expect(()=>verify(altered,altered)).toThrow(/unverified verse/);
  const graph = verseRecords([index.get('1:4')!],markers);
  expect(graph.relations).toHaveLength(2);
  verify(graph,graph);
  const witness = graph.witnesses!.find(w=>'rawis' in w.payload)!;
  expect(witness.payload).toMatchObject({text:'مَٰلِكِ',rawis:expect.arrayContaining([expect.objectContaining({id:'hafs'})])});
  for (const target of ['prod','preview'] as const) {
    const bad={...graph,target};
    expect(()=>verify(bad,bad)).toThrow();
  }
  const bad = structuredClone(graph);
  bad.relations[0].to=bad.relations[1].to;
  expect(()=>verify(bad,bad)).toThrow();
  Object.assign(witness.payload,{text:'different'});
  witness.hash=digest(canonical(witness.payload));
  expect(()=>verify(graph,graph)).toThrow();
});
it('reuses verified editions and accounts for unusable source records',()=>{
  const {graph,held}=library();
  expect(new Set(graph.entities.map(e=>e.id)).size).toBe(graph.entities.length);
  const count = (kind:string)=>graph.entities.filter(e=>e.kind===kind).length;
  expect(count('AYAH')).toBe(6236);
  expect(count('LEXICON_ENTRY')).toBe(8229);
  expect(count('HADITH')).toBe(10456);
  expect(count('COMMENTARY')).toBe(1793);
  expect(count('READING')).toBe(4131);
  expect(held.some(x=>x.book==='bukhari' && x.index===5097)).toBe(true);
  expect(()=>sahih('bukhari',5097)).toThrow(/unverified/);
  const entry=graph.entities.find(e=>e.kind==='LEXICON_ENTRY')!;
  expect(JSON.parse(entry.id)[0]).toBe('LEXICON');
  expect(graph.witnesses!.some(w=>w.id===entry.attestations[0] && w.payload.id===entry.id)).toBe(true);
},60000);
