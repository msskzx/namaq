import { expect,it } from 'vitest';
import { loadCatalog } from '../../../src/lib/catalog/loadCatalog';
import { canonical,digest,verify } from '../assembly/package';
import { sourceGraph } from '../evaluation/sourceCoverage';
import { locateWords,utteranceLayer } from './utterances';

it('keeps the printed words and leaves punctuation outside closing quotes in the source',()=>{
  const body='قال: "هنا\n\n كلمة".';
  const span=locateWords(body,'قال: "هنا كلمة".','هنا كلمة.');
  expect(span?.text).toBe('هنا\n\n كلمة');
  expect(body.slice(span!.start,span!.end)).toBe(span!.text);
  expect(locateWords(body,'قال شيئا آخر','هنا كلمة.')).toBeUndefined();
  expect(locateWords(body,body,'كلم')).toBeUndefined();
  expect(()=>locateWords(body+body,body,'هنا كلمة.')).toThrow(/ambiguous/);
});

it('attests every selected excerpt without turning attribution into an edge and rejects rewritten evidence',async()=>{
  const {utterances}=await loadCatalog();
  const graph=utteranceLayer(utterances);
  verify(graph,graph);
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
  expect(()=>verify(graph,graph)).toThrow(/utterance selection/);
});
