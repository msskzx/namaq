import contexts from '../../../data/graph/readings/utterance-context.json';
import type { CatalogUtterance } from '../../../src/lib/catalog/types';
import { keyOf } from '../../../src/lib/knowledge/evidence';
import { expect,it } from 'vitest';
import { loadCatalog } from '../../../src/lib/catalog/loadCatalog';
import { canonical,digest,verify } from '../assembly/package';
import { sourceGraph } from '../evaluation/sourceCoverage';
import { locateWords,readSelection } from '../../../src/lib/history/siyarSelection';
import { utteranceLayer } from './utterances';

it('keeps the printed words and leaves punctuation outside closing quotes in the source',()=>{
  const body='قال: "هنا\n\n كلمة".';
  const span=locateWords(body,'قال: "هنا كلمة".','هنا كلمة.');
  expect(span?.text).toBe('هنا\n\n كلمة');
  expect(body.slice(span!.start,span!.end)).toBe(span!.text);
  expect(locateWords(body,'قال شيئا آخر','هنا كلمة.')).toBeUndefined();
  expect(locateWords(body,body,'كلم')).toBeUndefined();
  expect(locateWords('قَالَ','قَالَ','قَال')).toBeUndefined();
  expect(()=>locateWords(body+body,body,'هنا كلمة.')).toThrow(/ambiguous/);
});

it('attests every selected excerpt without turning attribution into an edge and rejects rewritten evidence',async()=>{
  const {utterances}=await loadCatalog();
  const graph=utteranceLayer();
  expect(graph.witnesses!.map(w=>w.payload)).toEqual(selections(utterances));
  verify(graph);
  expect(graph.relations).toEqual([]);
  expect(sourceGraph(graph,'sahih').entities).toEqual([]);
  expect(sourceGraph(graph,'siyar').entities).toEqual(graph.entities);
  const witness=graph.witnesses!.find(w=>'excerpts' in w.payload&&w.payload.excerpts.length>1);
  if(!witness||!('excerpts' in witness.payload))throw Error('expected a discontinuous selection');
  const p=witness.payload;
  const selected=utterances.find(u=>canonical([u.kind,u.slug])===p.id)!;
  expect(p.excerpts.map(spans=>spans[0].text.replace(/\s+/gu,' '))).toEqual(
    selected.textArabic.value.split('\n...\n').map(s=>s.replace(/\s+/gu,' ')));
  p.excerpts[0][0].text+=' وفيها يقول';
  witness.hash=digest(canonical(p));
  expect(()=>verify(graph)).toThrow(/utterance selection/);
});

function selections(records:readonly CatalogUtterance[]){
  const source='siyar-alam-al-nubala-risalah';
  return records.map(record=>{
    const {value,claims:keys}=record.textArabic;
    const citations=contexts.filter(c=>Array.isArray(keys)&&keys.includes(c.key)).flatMap(c=>c.passages.map(t=>({claim:c.key,t})));
    const excerpts=value.split('\n...\n').map(part=>{
      const spans=citations.flatMap(({claim,t})=>{
        const {body,text}=readSelection(t,claim);
        const span=locateWords(body,text,part);
        return span?[{claim,...t,...span}]:[];
      });
      if(!spans.length)throw Error('unlocated utterance '+record.slug);
      return spans;
    });
    return {id:keyOf('UTTERANCE',record.slug),source,utteranceKind:record.utteranceKind,excerpts};
  });
}
