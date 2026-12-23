import { readFileSync,mkdtempSync,rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { expect,it } from 'vitest';
import { holdsTerms } from '../../../shared/quran/searchAll';
import order from '../../../data/graph/decisions/story-order.json';
import { keyOf } from '../../../src/lib/knowledge/evidence';
import { savedStories,storyReports } from '../extraction/savedStories';
import { STORY_TAGS } from '../../../src/lib/catalog/types';
import { sqliteWriter } from '../writers/sqlite';
import { findStories,openMoment } from '../evaluation/storyReader';
import { storyIndex } from './stories';
import { canonical,digest,type Graph } from './records';

it('recovers ordered stories, titles and exact source passages from the reopened graph',async()=>{
  const readings=savedStories();
  const authored=storyReports();
  const stories=storyIndex(readings.toReversed());
  expect(stories.length).toBeGreaterThan(0);
  const originals=new Map(readings.map(r=>[keyOf('canonical',r.id),r]));
  const witnesses=readings.map(payload=>({id:keyOf('canonical',payload.id),payload,hash:digest(canonical(payload))}));
  const entities:Graph['entities']=stories.map(({event,reports})=>({
    id:event,kind:'EVENT',facts:[],attestations:[reports[0].witness,...reports.slice(1).map(r=>r.witness)],
  }));
  const dir=mkdtempSync(join(tmpdir(),'story-reader-'));
  try{
    await sqliteWriter.write(dir,{schema:1,target:'research',projection:'integrated',stories,witnesses},'test',[{kind:'entities',records:entities}]);
    const graph=sqliteWriter.read(dir,'test');
    const byId=new Map(graph.witnesses?.map(w=>[w.id,w.payload]));
    expect(graph.stories?.map(s=>s.event)).toEqual(order.map(s=>keyOf('EVENT',s.slug)));
    for(const [i,story] of graph.stories!.entries()){
      const selection=order[i];
      const told=authored.get(selection.slug)!;
      expect(story.tags).toEqual(told.tags.map(t=>STORY_TAGS[t]));
      expect(story.reports).toHaveLength(selection.reports.length);
      expect(Boolean(story.place)).toBe(Boolean(selection.placeTerm));
      if(story.place)expect(story.search).toContain(story.place.term);
      for(const [j,report] of story.reports.entries()){
        const source=byId.get(report.witness);
        if(!source||!('origin' in source)||source.origin!=='catalog')throw Error('missing story witness');
        expect(source).toEqual(originals.get(report.witness));
        expect(source.event).toBe(story.event);
        expect(source.report).toBe(selection.reports[j].report);
        expect(report.moments.map(m=>m.id)).toEqual(selection.reports[j].moments);
        expect(report.moments.map(m=>m.title)).toEqual(told.reports[j].titles);
        for(const [k,m] of report.moments.entries()){
          const words=source.quote.slice(m.start-source.start,m.end-source.start);
          expect([m.start,m.end]).toEqual([source.moments[k].start,source.moments[k].end]);
          if(j===0){
            expect(story.search).toContain(m.title);
            expect(story.search).toContain(words);
          }
          const turns=source.moments[k].turns;
          if(turns?.length)expect(turns.map(t=>t.text).join(' ')).toBe(words.replace(/\s+/gu,' '));
        }
      }
    }
    const db=new DatabaseSync(join(dir,'content.sqlite'),{readOnly:true});
    try{
      const query='فاطمة تأخذه عن ظهره';
      const results=findStories(db,query);
      expect(results.map(r=>r.event)).toEqual(stories.filter(s=>holdsTerms(s.search,query)).map(s=>s.event));
      const hit=results.find(r=>r.moment);
      if(!hit?.moment)throw Error('missing title match');
      const moment=openMoment(db,hit.event,hit.moment);
      expect(moment?.title).toBe(query);
      expect(moment?.witness).toBe(hit.witness);
      const source=originals.get(hit.witness)!;
      const span=stories.find(s=>s.event===hit.event)!.reports[0].moments.find(m=>m.id===hit.moment)!;
      expect(moment?.text).toBe(source.quote.slice(span.start-source.start,span.end-source.start));
      expect(openMoment(db,hit.event,'unknown')).toBeUndefined();
      expect(findStories(db,'')).toEqual([]);
    }finally{db.close();}
  }finally{rmSync(dir,{recursive:true,force:true});}
});

it('refuses stale source revisions and duplicate moment identities',()=>{
  const readings=savedStories();
  const input=JSON.parse(readFileSync('data/graph/decisions/story-order.json','utf8'));
  const report=input[0].reports[0];
  report.moments[1]=report.moments[0];
  expect(()=>storyIndex(readings,input)).toThrow(/duplicate story/);
  const [first,...rest]=readings;
  expect(()=>storyIndex([{...first,sourceHash:'stale'},...rest])).toThrow(/stale story/);
});
