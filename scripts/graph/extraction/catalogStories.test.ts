import { expect,it } from 'vitest';
import { loadCatalog } from '../../../src/lib/catalog/loadCatalog';
import { savedStories } from './savedStories';
import { additions,verifyCatalog } from './catalogStories';
import { locateStory,storySelections } from './hadithStories';
import { combine } from '../assembly/core';
import { graphAnswer } from '../evaluation/readerComparison';
import type { Graph } from '../assembly/records';

it('requires contiguous printed moments in one unambiguous route and exact speaker text',()=>{
  const route={text:'a b',volume:1,pages:[1],shamela:1};
  const moments=['a','b'].map(text=>({text,title:text,people:[]}));
  expect(locateStory([route],moments).quote).toBe(route.text);
  for(const routes of [[route,route],[{...route,text:'b a'}],[{...route,text:'a x b'}],[{...route,text:'a a b'}]])
    expect(()=>locateStory(routes,moments)).toThrow();
  expect(()=>locateStory([route],[{...moments[0],turns:[{text:'other'}]}])).toThrow(/turns/);
});

it('keeps mentions separate from roles, binds verse evidence and rejects reassignment',()=>{
  const stories=savedStories();
  const ids=new Set(stories.map(s=>s.report));
  for(const s of stories) {
    for(const m of s.moments) for(const slug of m.people) ids.add(JSON.stringify(['PERSON',slug]));
    for(const v of s.verses) {
      const [surah,start]=v.from.split(':').map(Number);
      for(let n=start;n<=Number(v.to.split(':')[1]);n++) ids.add(JSON.stringify(['AYAH',surah+':'+n]));
    }
  }
  const base:Graph={schema:1,target:'research',projection:'integrated',relations:[],evidence:[],
    entities:[...ids].map(id=>({id,kind:JSON.parse(id)[0],facts:[],attestations:[id]}))};
  const graph=combine(base,additions(base,stories));
  expect(verifyCatalog(graph).relations).toEqual([]);
  const roles=graph.relations.filter(e=>e.kind==='INVOLVED_IN');
  expect(roles.length).toBeGreaterThan(0);
  const refs=new Set(graph.witnesses?.filter(w=>'action' in w.payload).map(w=>w.id));
  for(const role of roles) expect(role.evidence.every(ref=>refs.has(ref))).toBe(true);
  const revelation=graph.relations.find(e=>e.kind==='REVEALED_ABOUT'&&JSON.parse(e.target)[0]==='EVENT')!;
  const other={...revelation,evidence:['independent'] as const};
  const prior={...base,relations:[other]};
  const mixed=combine(prior,additions(prior,stories));
  expect(mixed.relations.filter(e=>e.id===other.id).map(e=>e.evidence)).toEqual([[...revelation.evidence,'independent'].sort()]);
  expect(verifyCatalog(mixed).relations).toEqual([other]);
  const answers=graphAnswer(graph,{kind:'story',event:JSON.parse(revelation.target)[1],ayah:JSON.parse(revelation.source)[1]});
  expect(answers.length).toBeGreaterThan(0);
  for(const answer of answers) expect(answer).toMatchObject({verseQuote:expect.any(String),range:expect.any(Array)});
  const witness=graph.witnesses!.find(w=>'turn' in w.payload)!;
  if(!('turn' in witness.payload)) throw Error('missing speech');
  witness.payload.turn++;
  expect(()=>verifyCatalog(graph)).toThrow(/story evidence/);
  witness.payload.turn--;
  graph.relations[0]={...graph.relations[0],target:'wrong'};
  expect(()=>verifyCatalog(graph)).toThrow(/binding/);
});

it('finds the original turn without treating every person mentioned as its speaker',async()=>{
  const stories=storySelections((await loadCatalog()).events);
  const story=stories.find(s=>s.moments.some(m=>m.turns?.some(t=>t.speaker?.person)))!;
  const moment=story.moments.find(m=>m.turns?.some(t=>t.speaker?.person))!;
  const speaker=moment.turns!.find(t=>t.speaker?.person)!.speaker!.person!;
  const graph:Graph={schema:1,target:'research',projection:'integrated',entities:[],relations:[],evidence:[],
    witnesses:[{id:'ref',hash:'test',payload:story}]};
  const query={kind:'storyReferences',person:speaker,event:JSON.parse(story.event)[1]};
  expect(graphAnswer(graph,query)).toContainEqual(expect.objectContaining({kind:'speaker',start:moment.start,end:moment.end,report:story.report}));
  expect(graphAnswer(graph,{...query,event:'other'})).toEqual([]);
});

it('projects only explicit person attributions, including every ayah in the reported range',async()=>{
  const stories=storySelections((await loadCatalog()).events);
  const ids=new Set(stories.map(s=>s.report));
  const expected=new Set<string>();
  for(const story of stories)for(const verse of story.verses){
    const [s,a]=verse.from.split(':').map(Number);
    for(let n=a;n<=Number(verse.to.split(':')[1]);n++){
      const ayah=s+':'+n;
      ids.add(JSON.stringify(['AYAH',ayah]));
      if(verse.kind==='REVEALED_ABOUT'&&verse.about)expected.add(verse.about+'/'+ayah);
    }
  }
  const base:Graph={schema:1,target:'research',projection:'integrated',relations:[],evidence:[],
    entities:[...ids].map(id=>({id,kind:JSON.parse(id)[0],facts:[],attestations:[id]}))};
  const graph=additions(base,stories);
  const links=graph.relations.filter(e=>e.kind==='REVEALED_ABOUT'&&JSON.parse(e.target)[0]==='PERSON');
  expect(links.length).toBeGreaterThan(0);
  expect(new Set(links.map(e=>JSON.parse(e.target)[1]+'/'+JSON.parse(e.source)[1]))).toEqual(expected);
  for(const edge of links){
    const answer=graphAnswer(graph,{kind:'revelation',person:JSON.parse(edge.target)[1],ayah:JSON.parse(edge.source)[1]});
    expect(answer).toContainEqual(expect.objectContaining({quote:expect.any(String),range:expect.any(Array)}));
  }
});
