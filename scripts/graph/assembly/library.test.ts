import { hasFormat } from './projection';
import { expect,it } from 'vitest';
import { ayahIndex } from '../../../src/lib/knowledge/domains/quran';
import { lexicon } from '../../../src/lib/knowledge/domains/lexicon';
import { tafsir } from '../../../src/lib/knowledge/domains/tafsir';
import { sahihVolume,sahih } from '../../../src/lib/knowledge/domains/hadith';
import { library, verseRecords } from './library';
import { canonical,digest,verify } from './package';

it('rejects changed reading evidence, endpoints and non-research use',()=>{
  const markers=new Map<string,number[]>();
  const index=ayahIndex(markers);
  const shifted=verseRecords([index.get('4:163')!],markers);
  expect(shifted.witnesses!.some(w=>'rawis' in w.payload && w.payload.at[0]===25 && w.payload.locus[0]===24)).toBe(true);
  verify(shifted);
  const forged=structuredClone(index.get('1:4')!);
  forged.variants[0].readings[0].text='forged';
  const altered=verseRecords([forged],markers);
  expect(()=>verify(altered)).toThrow(/unverified verse/);
  const graph = verseRecords([index.get('1:4')!],markers);
  expect(graph.relations).toHaveLength(2);
  verify(graph);
  const witness = graph.witnesses!.find(w=>'rawis' in w.payload)!;
  expect(witness.payload).toMatchObject({text:'مَٰلِكِ',rawis:expect.arrayContaining([expect.objectContaining({id:'hafs'})])});
  for (const target of ['prod','preview'] as const) {
    const bad={...graph,target};
    expect(()=>verify(bad)).toThrow();
  }
  const bad = structuredClone(graph);
  bad.relations[0].target=bad.relations[1].target;
  expect(()=>verify(bad)).toThrow();
  Object.assign(witness.payload,{text:'different'});
  witness.hash=digest(canonical(witness.payload));
  expect(()=>verify(graph)).toThrow();
});
it('reuses verified editions and accounts for unusable source records',()=>{
  const {graph,held}=library();
  expect(new Set(graph.entities.map(e=>e.id)).size).toBe(graph.entities.length);
  const count = (kind:string)=>graph.entities.filter(e=>e.kind===kind||hasFormat(e,kind)).length;
  const index=ayahIndex();
  expect(count('AYAH')).toBe(index.size);
  const entries=[...lexicon('maqayis').entries,...lexicon('mukhtar').entries];
  expect(count('LEXICON_ENTRY')).toBe(entries.filter(e=>e.id && e.raw.trim()).length);
  const reports=(['bukhari','muslim'] as const).flatMap(book=>sahihVolume(book).data.kitabs.flatMap(f=>f.hadith));
  const usable=reports.filter(h=>h.routes.length && h.routes.every(r=>r.text.trim() && r.pages.length));
  expect(count('HADITH')).toBe(usable.length);
  expect(count('COMMENTARY')).toBe(tafsir(index).length);
  expect(count('READING')).toBe([...index.values()].flatMap(v=>v.variants.flatMap(g=>g.readings)).length);
  expect(held.length).toBe(entries.length+reports.length-count('LEXICON_ENTRY')-count('HADITH'));
  for (const row of held) if (row.book==='bukhari' || row.book==='muslim') {
    const book=row.book;
    expect(()=>sahih(book,row.index)).toThrow(/unverified/);
  }
  const entry=graph.entities.find(e=>e.kind==='LEXICON_ENTRY')!;
  expect(graph.entities.every(e=>JSON.parse(e.id)[0]===e.kind)).toBe(true);
  expect(graph.witnesses!.some(w=>w.id===entry.attestations[0] && w.payload.id===entry.id)).toBe(true);
});
