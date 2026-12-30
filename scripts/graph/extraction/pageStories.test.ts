import { expect,it } from 'vitest';
import { loadCatalog } from '../../../src/lib/catalog/loadCatalog';
import { locatePageStory,pageSelections } from './pageStories';
import { additions,storyReferences } from './catalogStories';
import { graphAnswer } from '../evaluation/readerComparison';
import type { Graph } from '../assembly/records';

it('locates the full sequence across whitespace without rewriting the printed quote',()=>{
  const moments=['قال','نعم'].map(text=>({title:text,text,people:[]}));
  const quote='قال\n\n نعم';
  const story=locatePageStory('قبله '+quote+' بعده',moments);
  expect(story.quote).toBe(quote);
  expect(story.moments.map(m=>story.quote.slice(m.start-story.start,m.end-story.start))).toEqual(moments.map(m=>m.text));
  for(const text of [quote+' '+quote,'قال لا نعم','نعم قال']) expect(()=>locatePageStory(text,moments)).toThrow();
});

it('anchors page selections to events without fabricating hadith nodes or report edges',async()=>{
  const stories=pageSelections((await loadCatalog()).events);
  const verses=new Set<string>();
  for(const story of stories) for(const v of story.verses) {
    expect(story.quote.slice(v.start-story.start,v.end-story.start)).toBe(v.quote);
    const [s,a]=v.from.split(':').map(Number);
    for(let n=a;n<=Number(v.to.split(':')[1]);n++) verses.add(JSON.stringify(['AYAH',s+':'+n]));
  }
  const base:Graph={schema:1,target:'research',projection:'integrated',relations:[],evidence:[],
    entities:[...verses].map(id=>({id,kind:'AYAH',facts:[],attestations:[id]}))};
  const layer=additions(base,stories);
  expect(layer.relations.length).toBeGreaterThan(0);
  expect(layer.relations.every(e=>['SPEAKS_IN','INVOLVED_IN'].includes(e.kind)?JSON.parse(e.target)[0]==='EVENT':e.kind==='REVEALED_ABOUT'?['PERSON','EVENT'].includes(JSON.parse(e.target)[0])&&verses.has(e.source):e.kind!=='TOLD_IN'&&verses.has(e.source))).toBe(true);
  for(const story of stories)
    expect(graphAnswer(layer,{kind:'story',event:JSON.parse(story.event)[1]})).toContain(story);
  expect([...storyReferences(layer)].some(r=>r.kind==='speaker')).toBe(true);
});
