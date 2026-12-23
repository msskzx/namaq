import { expect,it } from 'vitest';
import { graphAnswer } from './readerComparison';
import type { Graph } from '../assembly/records';

it('cannot recover an answer from copied assets after losing its relation',()=>{
  const graph:Graph={schema:1,projection:'integrated',target:'research',entities:[],relations:[],evidence:[]};
  const withCopies={...graph,assets:{battles:[{slug:'badr',present:[{slug:'p'}]}]}};
  expect(graphAnswer(withCopies,{kind:'attendance',person:'p',event:'badr'})).toEqual([]);
});

it('returns only the attested inclusive range from a packaged commentary',()=>{
  const graph:Graph={schema:1,projection:'integrated',target:'research',entities:[],relations:[],evidence:[]};
  const payload={id:'passage',ordinal:0,surah:2,from:2,to:4,first:12,last:13,text:'نص',source:{path:'p',hash:'h',pinned:{'quranpedia-tafsir-book-3':'q','turath-42':'t','shared/data/quran/surahs.json':'s'},version:'v',editor:'e',publisher:'p',edition:'e'}};
  graph.witnesses=[{id:'w',hash:'h',payload}];
  for(const ayah of ['2:2','2:4']) expect(graphAnswer(graph,{kind:'tafsir',ayah})).toEqual([payload]);
  for(const ayah of ['2:1','2:5','3:2']) expect(graphAnswer(graph,{kind:'tafsir',ayah})).toEqual([]);
});
