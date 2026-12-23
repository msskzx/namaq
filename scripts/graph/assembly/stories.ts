import { readFileSync } from 'node:fs';
import { z } from 'zod';
import { storyChapter } from './siraChapters';
import { STORY_WHEN } from '../../../src/lib/catalog/storyWhen';
import { keyOf } from '../../../src/lib/knowledge/evidence';
import { verifiedPassages } from '../extraction/eventReadings';
import { canonical } from './records';
import type { CatalogStory } from '../extraction/catalogStories';
import { storyReports } from '../extraction/savedStories';
import { STORY_TAGS } from '../../../src/lib/catalog/types';

const text=z.string().min(1);
const decisions=z.array(z.object({
  slug:text,
  placeTerm:z.object({anchor:text,hash:text,start:z.number().int().nonnegative(),end:z.number().int().positive()}).strict().optional(),
  reports:z.array(z.object({report:text,moments:z.array(text).min(1)}).strict()).min(1),
}).strict()).min(1);

export function storyIndex(readings:CatalogStory[],input:unknown=JSON.parse(readFileSync('data/graph/decisions/story-order.json','utf8')),authored=storyReports()){
  const available=new Map(readings.map(r=>[r.id,r]));
  const ids=new Set<string>();
  function unique(id:string){
    if(ids.has(id))throw Error('duplicate story selection '+id);
    ids.add(id);
    return id;
  }
  const order=decisions.parse(input);
  const unordered=new Set(authored.keys()).difference(new Set(order.map(s=>s.slug)));
  if(unordered.size)throw Error('stories without a place in the order '+[...unordered].join(', '));
  return order.map(({slug,reports,placeTerm})=>{
    const event=unique(keyOf('EVENT',slug));
    const story=authored.get(slug);
    const momentIds=new Map(reports.map(r=>[r.report,r.moments]));
    if(!story||momentIds.size!==reports.length||reports.length!==story.reports.length)throw Error('story reports differ from the event '+slug);
    const tags=story.tags.map(t=>STORY_TAGS[t]);
    const selected=story.reports.map(({reading:told,titles})=>{
      const id=unique(told.id);
      const reading=available.get(id);
      const moments=momentIds.get(told.report);
      if(!reading||canonical(reading)!==canonical(told)||moments?.length!==titles.length)
        throw Error('stale story selection '+id);
      const spans=moments.map((moment,i)=>{
        const {start,end}=reading.moments[i];
        if(start<reading.start||end>reading.end||start>=end||i>0&&start<reading.moments[i-1].end)
          throw Error('invalid story span '+id);
        return {id:unique(moment),title:titles[i],start,end};
      });
      return {reading,spans};
    });
    const first=selected[0];
    const {name,quote,start}=first.reading;
    const when=STORY_WHEN[slug];
    const chapter=storyChapter(slug,selected.map(s=>s.reading.report),when?.kind==='battle'?when.slug:undefined);
    const place=placeTerm&&placeSearchTerm(placeTerm);
    const search=[name,chapter,...place?[place.term]:[],...first.spans.flatMap(m=>[m.title,quote.slice(m.start-start,m.end-start)])].join(' ');
    return {event,chapter,tags,search,...place&&{place},reports:selected.map(({reading,spans})=>({
      witness:keyOf('canonical',reading.id),moments:spans,
    }))};
  });
}

function placeSearchTerm(span:NonNullable<z.infer<typeof decisions>[number]['placeTerm']>){
  const {anchor,hash,start,end}=span;
  const {source,paragraphs}=verifiedPassages([{anchor,hash}]);
  const {passage}=paragraphs[0];
  const term=passage.slice(start,end);
  if(end>passage.length||!term.trim())throw Error('invalid story place term '+anchor);
  return {source,...span,term};
}

export type StoryIndex=ReturnType<typeof storyIndex>;
