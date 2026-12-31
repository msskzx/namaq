import { withResearchReadings } from '../assembly/researchReadings';
import { expect,it } from 'vitest';
import { graphAnswer } from './readerComparison';
import type { Graph } from '../assembly/records';

it('keeps pending research readings out of reader roster answers',()=>{
  const graph:Graph={schema:1,projection:'integrated',target:'research',entities:[],relations:[],witnesses:[],evidence:[]};
  const research=withResearchReadings(graph);
  expect(graphAnswer(research,{kind:'roster',event:'uhud'})).toEqual([]);
});

it('cannot recover an answer from copied assets after losing its relation',()=>{
  const graph:Graph={schema:1,projection:'integrated',target:'research',entities:[],relations:[],evidence:[]};
  const withCopies={...graph,assets:{battles:[{slug:'badr',present:[{slug:'p'}]}]}};
  expect(graphAnswer(withCopies,{kind:'attendance',person:'p',event:'badr'})).toEqual([]);
});

it('does not read a revelation about a person as an event at the same verse',()=>{
  const graph:Graph={schema:1,projection:'integrated',target:'research',entities:[],relations:[],evidence:[]};
  const verse=JSON.stringify(['AYAH','2:196']);
  for(const kind of ['PERSON','EVENT']){
    const id=JSON.stringify([kind,'a']);
    graph.entities.push({id,kind,attestations:[id],facts:[]});
    graph.relations.push({id,kind:'REVEALED_ABOUT',source:verse,target:id,evidence:[id],qualifiers:[]});
    const payload={id,ordinal:0,surah:2,from:196,to:196,first:1,last:1,text:'نص',source:{path:'p',hash:'h',pinned:{'quranpedia-tafsir-book-3':'q','turath-42':'t','shared/data/quran/surahs.json':'s'},version:'v',editor:'e',publisher:'p',edition:'e'}};
    graph.witnesses=[...graph.witnesses??[],{id,hash:'h',payload}];
  }
  expect(graphAnswer(graph,{kind:'story',ayah:'2:196'})).toMatchObject([{id:JSON.stringify(['EVENT','a'])}]);
});

it('returns only the attested inclusive range from a packaged commentary',()=>{
  const graph:Graph={schema:1,projection:'integrated',target:'research',entities:[],relations:[],evidence:[]};
  const payload={id:'passage',ordinal:0,surah:2,from:2,to:4,first:12,last:13,text:'نص',source:{path:'p',hash:'h',pinned:{'quranpedia-tafsir-book-3':'q','turath-42':'t','shared/data/quran/surahs.json':'s'},version:'v',editor:'e',publisher:'p',edition:'e'}};
  graph.witnesses=[{id:'w',hash:'h',payload}];
  for(const ayah of ['2:2','2:4']) expect(graphAnswer(graph,{kind:'tafsir',ayah})).toEqual([payload]);
  for(const ayah of ['2:1','2:5','3:2']) expect(graphAnswer(graph,{kind:'tafsir',ayah})).toEqual([]);
});

it('reports each account with its own wording when accounts share a battle link',()=>{
  const refs=['a','b','plain'] as const;
  const graph={entities:[],relations:[{kind:'ABSENT_FROM',source:'["PERSON","p"]',target:'["EVENT","e"]',
    evidence:refs,qualifiers:refs.filter(ref=>ref!=='plain').map(ref=>({predicate:'said',value:ref,evidence:[ref]}))}],
    evidence:refs.map(id=>({evidence:{id,assertion:{status:'PROPOSED'},statements:[]}}))} as unknown as Graph;
  const answers=graphAnswer(graph,{kind:'battle',person:'p',event:'e'});
  expect(answers).toMatchObject([{qualifiers:{said:'a'}},{qualifiers:{said:'b'}},{kind:'ABSENT_FROM'}]);
  expect(answers[2]).not.toHaveProperty('qualifiers');
});
