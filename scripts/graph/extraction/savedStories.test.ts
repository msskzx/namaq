import { readFileSync } from 'node:fs';
import { expect,it } from 'vitest';
import { savedStories } from './savedStories';
import { loadCatalog } from '../../../src/lib/catalog/loadCatalog';
import { storySelections } from './catalogStories';
import { pageSelections } from './pageStories';
import { canonical } from '../assembly/records';

it('reconstructs the reviewed turns and verse locations from the original reports',async()=>{
  const {events}=await loadCatalog();
  const previous=[...storySelections(events),...pageSelections(events)];
  expect(previous.length).toBeGreaterThan(0);
  expect(canonical(savedStories())).toBe(canonical(previous));
});

it('refuses reassigned speech even when the words and source address still match',()=>{
  const rows:NonNullable<Parameters<typeof savedStories>[1]>=JSON.parse(readFileSync('data/graph/readings/stories.json','utf8'));
  const turn=rows.flatMap(r=>r.moments.flatMap(m=>m.turns??[])).find(t=>t.speaker?.person)!;
  Object.assign(turn.speaker!,{person:'wrong-person'});
  expect(()=>savedStories(true,rows)).toThrow(/changed story evidence/);
});
