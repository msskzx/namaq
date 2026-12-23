import { readFileSync } from 'node:fs';
import { expect,it } from 'vitest';
import { loadModel } from '../../../src/lib/model/load';
import { keyOf } from '../../../src/lib/knowledge/evidence';
import type { AppStory } from '../../../shared/stories/story';
import { corpus } from './corpus';
import { eventIndex } from './events';
import { storyIndex } from './stories';
import { savedStories } from '../extraction/savedStories';

it('reproduces story placement, preserves textual dates and refuses unresolved rival years',()=>{
  const folders=loadModel('.');
  const {graph}=corpus(folders,folders.flatMap(f=>f.units));
  graph.stories=storyIndex(savedStories());
  const events=new Map(eventIndex(graph).map(e=>[e.event,e]));
  const stories:AppStory[]=JSON.parse(readFileSync('shared/data/events/stories.json','utf8'));
  expect(stories.some(s=>s.when)).toBe(true);
  expect(stories.some(s=>!s.when)).toBe(true);
  for(const story of stories){
    const {when}=events.get(keyOf('EVENT',story.slug))!;
    expect(when?[when.kind==='before'?'before':when.year]:[]).toEqual(story.when?.pages??[]);
  }
  const readings=[...events.values()].flatMap(e=>e.years);
  const text=graph.entities.flatMap(e=>e.facts).filter(f=>f.predicate==='event.year'&&typeof f.value==='string');
  expect(text.length).toBeGreaterThan(0);
  for(const fact of text)for(const ref of fact.evidence)
    expect(readings).toContainEqual(expect.objectContaining({ref,year:fact.value}));
  const used=[...events.values()].flatMap(({when})=>when?.kind==='battle'?[when.event]:[]);
  const rival=used.flatMap(id=>events.get(id)!.years).find(r=>r.disputed&&r.setAside)!;
  const claim=graph.evidence.find(r=>r.evidence.id===rival.ref)!.evidence;
  claim.judgments=[];
  expect(()=>eventIndex(graph)).toThrow(/unresolved story year/);
},30000);
