import { readdirSync } from 'node:fs';
import type { CatalogUtterance } from '../../../src/lib/catalog/types';
import { loadBatch } from '../../../src/lib/history/loadBatch';
import { loadStorePage } from '../../../src/lib/history/sourceStore';
import { keyOf } from '../../../src/lib/knowledge/evidence';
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
  const graph=utteranceLayer();
  expect(graph.witnesses!.map(w=>w.payload)).toEqual(selections(utterances));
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

function selections(records:readonly CatalogUtterance[]){
  const source='siyar-alam-al-nubala-risalah';
  const claims=readdirSync('data/history/batches').sort().flatMap(d=>loadBatch('data/history/batches/'+d).batch.claims);
  return records.map(record=>{
    const {value,claims:keys}=record.textArabic;
    const citations=claims.filter(c=>Array.isArray(keys)&&keys.includes(c.key)).flatMap(c=>c.citations.map(t=>({claim:c.key,t})));
    const excerpts=value.split('\n...\n').map(part=>{
      const spans=citations.flatMap(({claim,t})=>{
        const anchor=/^(\d+)\/(\d+)-p\d+$/.exec(t.passageAnchor??'');
        const range=/^(\d+)(?:-(\d+))?$/.exec(t.pageReference??'');
        if(t.sourceSlug!==source||!anchor||!range||anchor[2]!==range[1])return [];
        const volume=+anchor[1],first=+range[1],last=Number(range[2]??first);
        if(last<first||last-first>10)return [];
        const pages=[];
        for(let n=first;n<=last;n++){
          const page=loadStorePage('.',source,volume,String(n));
          if(!page)throw Error('missing utterance page '+anchor[0]);
          pages.push(page.body);
        }
        const body=pages.join('\n'),span=locateWords(body,t.excerptArabic,part);
        return span?[{claim,volume,range:range[0],hash:digest(body),...span}]:[];
      });
      if(!spans.length)throw Error('unlocated utterance '+record.slug);
      return spans;
    });
    return {id:keyOf('UTTERANCE',record.slug),source,utteranceKind:record.utteranceKind,excerpts};
  });
}
