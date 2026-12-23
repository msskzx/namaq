import { expect,it } from 'vitest';
import type { CatalogEvent } from '../../../src/lib/catalog/types';
import { storyIndex } from '../assembly/stories';
import { savedStories,storyEvents,storyReports } from './savedStories';

function edited(change:(event:CatalogEvent)=>CatalogEvent){
  const events=storyEvents();
  const event=events.find(e=>e.tags?.length&&e.reports?.[0].moments.some(m=>m.turns?.some(t=>t.speaker?.person)))!;
  const from=events.map(e=>e===event?change(e):e);
  const readings=savedStories(true,from);
  return {event,readings:readings.filter(r=>r.event===JSON.stringify(['EVENT',event.slug])),
    story:()=>storyIndex(readings,undefined,storyReports(from)).find(s=>s.event===JSON.stringify(['EVENT',event.slug]))!};
}

it('builds a story from its event file, so an edit there reaches the app',()=>{
  const {event,readings,story}=edited(e=>({...e,name:'اسم آخر',tags:[],reports:e.reports!.map((r,i)=>i?r:{...r,
    moments:r.moments.map(m=>({...m,title:'عنوان آخر',people:['another-person'],
      turns:m.turns?.map(t=>t.speaker?.person?{...t,speaker:{...t.speaker,person:'another-person'}}:t)}))})}));
  const told=readings.find(r=>r.moments.every(m=>m.people.includes('another-person')))!;
  expect(readings).toHaveLength(event.reports!.length);
  expect(readings.every(r=>r.name==='اسم آخر')).toBe(true);
  const speakers=told.moments.flatMap(m=>m.turns??[]).flatMap(t=>t.speaker?.person??[]);
  expect(speakers.length).toBeGreaterThan(0);
  expect(new Set(speakers)).toEqual(new Set(['another-person']));
  expect(story().tags).toEqual([]);
  expect(story().reports[0].moments.every(m=>m.title==='عنوان آخر')).toBe(true);
  expect(story().search).toContain('عنوان آخر');
});

it('stops when an event file tells a report, moment or story that the order does not list',()=>{
  expect(()=>edited(e=>({...e,reports:[]})).story()).toThrow(/reports differ/);
  expect(()=>edited(e=>({...e,reports:[...e.reports!,storyEvents().find(o=>o!==e&&o.reports?.length)!.reports![0]]})).story()).toThrow(/reports differ/);
  const [first,...rest]=storyReports();
  expect(()=>storyIndex(savedStories(),undefined,new Map([first,...rest,['a-new-story',first[1]]]))).toThrow(/a-new-story/);
  const [slug,story]=first;
  const longer={...story,reports:story.reports.map(r=>({...r,titles:[...r.titles,'لحظة زائدة']}))};
  expect(()=>storyIndex(savedStories(),undefined,new Map([[slug,longer],...rest]))).toThrow(/stale story/);
});
