import { expect,it } from 'vitest';
import { loadModel } from '../../../src/lib/model/load';
import { keyOf } from '../../../src/lib/knowledge/evidence';
import { STORY_WHEN } from '../../../src/lib/catalog/storyWhen';
import { corpus } from './corpus';
import { eventIndex } from './events';
import { storyIndex } from './stories';
import { savedStories } from '../extraction/savedStories';

it('reproduces story placement, preserves textual dates and refuses unresolved rival years',()=>{
  const folders=loadModel('.');
  const {graph}=corpus(folders,folders.flatMap(f=>f.units));
  graph.stories=storyIndex(savedStories());
  const events=new Map(eventIndex(graph).map(e=>[e.event,e]));
  expect(graph.stories.some(s=>events.get(s.event)?.when)).toBe(true);
  expect(graph.stories.some(s=>!events.get(s.event)?.when)).toBe(true);
  for(const {event} of graph.stories){
    const expected=STORY_WHEN[JSON.parse(event)[1]];
    const {when}=events.get(event)!;
    expect(when?.kind).toBe(expected?.kind);
    if(!expected)continue;
    if('slug' in expected){
      const source=keyOf('EVENT',expected.slug);
      const years=events.get(source)!.years.filter(r=>!r.setAside);
      expect(years.length).toBeGreaterThan(0);
      expect(when).toMatchObject({event:source,year:years[0].year});
    }else if('year' in expected)expect(when).toMatchObject({year:expected.year});
  }
  const readings=[...events.values()].flatMap(e=>e.years);
  const text=graph.entities.flatMap(e=>e.facts).filter(f=>f.predicate==='EVENT_DATE'&&f.role==='year'&&typeof f.value==='string');
  expect(text.length).toBeGreaterThan(0);
  for(const fact of text)for(const ref of fact.evidence)
    expect(readings).toContainEqual(expect.objectContaining({ref,year:fact.value}));
  const used=[...events.values()].flatMap(({when})=>when?.kind==='battle'?[when.event]:[]);
  const rival=used.flatMap(id=>events.get(id)!.years).find(r=>r.disputed&&r.setAside)!;
  const claim=graph.evidence.find(r=>r.evidence.id===rival.ref)!.evidence;
  claim.reportJudgments=[];
  expect(()=>eventIndex(graph)).toThrow(/unresolved story year/);
});
