import { readFileSync,mkdtempSync,rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { expect,it } from 'vitest';
import { holdsTerms } from '../../../shared/quran/searchAll';
import { storySearchText,type AppStory } from '../../../shared/stories/story';
import { keyOf } from '../../../src/lib/knowledge/evidence';
import { savedStories } from '../extraction/savedStories';
import { sqliteWriter } from '../writers/sqlite';
import { findStories,openMoment } from '../evaluation/storyReader';
import { storyIndex } from './stories';
import { canonical,digest,type Graph } from './records';

it('recovers ordered stories, titles and exact source passages from the reopened graph',async()=>{
  const readings=savedStories();
  const stories=storyIndex(readings.toReversed());
  const baseline:AppStory[]=JSON.parse(readFileSync('shared/data/events/stories.json','utf8'));
  expect(baseline.length).toBeGreaterThan(0);
  const witnesses=readings.map(payload=>({id:keyOf('canonical',payload.id),payload,hash:digest(canonical(payload))}));
  const entities:Graph['entities']=stories.map(({event,reports})=>({
    id:event,kind:'EVENT',facts:[],attestations:[reports[0].witness,...reports.slice(1).map(r=>r.witness)],
  }));
  const dir=mkdtempSync(join(tmpdir(),'story-reader-'));
  try{
    await sqliteWriter.write(dir,{schema:1,target:'research',projection:'integrated',stories,witnesses},'test',[{kind:'entities',records:entities}]);
    const graph=sqliteWriter.read(dir,'test');
    const byId=new Map(graph.witnesses?.map(w=>[w.id,w.payload]));
    expect(graph.stories?.map(s=>s.event)).toEqual(baseline.map(s=>keyOf('EVENT',s.slug)));
    for(const [i,story] of graph.stories!.entries()){
      const previous=baseline[i];
      expect([story.chapter,story.tags]).toEqual([previous.chapter,previous.tags]);
      expect(story.reports).toHaveLength(previous.reports.length);
      const spaced=(s:string)=>s.replace(/\s+/gu,' ');
      const place=previous.place;
      expect(Boolean(story.place)).toBe(Boolean(place));
      if(story.place)expect(place?.value).toContain(story.place.term);
      expect(spaced(story.search)).toBe(spaced(storySearchText({...previous,place:place&&{...place,value:story.place!.term}})));
      for(const [j,report] of story.reports.entries()){
        const source=byId.get(report.witness);
        if(!source||!('origin' in source)||source.origin!=='catalog')throw Error('missing story witness');
        const old=previous.reports[j];
        expect(source.event).toBe(story.event);
        expect(source.chainText).toBe(old.isnad);
        expect(report.moments.map(m=>m.title)).toEqual(old.moments.map(m=>m.title));
        for(const [k,m] of report.moments.entries()){
          const words=source.quote.slice(m.start-source.start,m.end-source.start);
          expect(spaced(words)).toBe(spaced(old.moments[k].text));
          const turns=source.moments[k].turns;
          if(turns?.length)expect(turns.map(t=>t.text).join(' ')).toBe(spaced(words));
          expect(source.moments[k].people).toEqual(old.moments[k].people?.map(p=>p.slug));
          expect(turns?.map(t=>[t.speaker,t.lead,t.text.slice(t.lead?.length??0).trimStart()])??[])
            .toEqual(old.moments[k].turns?.map(t=>[t.speaker,t.lead,t.text])??[]);
        }
      }
    }
    const db=new DatabaseSync(join(dir,'content.sqlite'),{readOnly:true});
    try{
      const query='فاطمة تأخذه عن ظهره';
      const results=findStories(db,query);
      expect(results.map(r=>r.event)).toEqual(baseline.filter(s=>holdsTerms(storySearchText(s),query)).map(s=>keyOf('EVENT',s.slug)));
      const hit=results.find(r=>r.moment);
      if(!hit?.moment)throw Error('missing title match');
      const moment=openMoment(db,hit.event,hit.moment);
      expect(moment?.title).toBe(query);
      expect(moment?.witness).toBe(hit.witness);
      expect(moment?.text).toBe(baseline.flatMap(s=>s.reports[0].moments).find(m=>m.title===query)?.text);
      expect(openMoment(db,hit.event,'unknown')).toBeUndefined();
      expect(findStories(db,'')).toEqual([]);
    }finally{db.close();}
  }finally{rmSync(dir,{recursive:true,force:true});}
});

it('refuses stale source revisions and duplicate moment identities',()=>{
  const readings=savedStories();
  const input=JSON.parse(readFileSync('data/graph/decisions/story-order.json','utf8'));
  const report=input[0].reports[0];
  report.moments[1].id=report.moments[0].id;
  expect(()=>storyIndex(readings,input)).toThrow(/duplicate story/);
  report.hash='stale';
  expect(()=>storyIndex(readings,input)).toThrow(/stale story/);
});
