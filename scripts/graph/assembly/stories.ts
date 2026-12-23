import { readFileSync } from 'node:fs';
import { z } from 'zod';
import { storyChapter } from './siraChapters';
import { STORY_WHEN } from '../../../src/lib/catalog/storyWhen';
import { keyOf } from '../../../src/lib/knowledge/evidence';
import { verifiedPassages } from '../extraction/eventReadings';
import { canonical,digest } from './records';
import type { CatalogStory } from '../extraction/catalogStories';

const text=z.string().min(1);
const decisions=z.array(z.object({
  slug:text,tags:z.array(text),
  placeTerm:z.object({anchor:text,hash:text,start:z.number().int().nonnegative(),end:z.number().int().positive()}).strict().optional(),
  reports:z.array(z.object({
    report:text,hash:text,
    moments:z.array(z.object({id:text,title:text}).strict()).min(1),
  }).strict()).min(1),
}).strict()).min(1);

export function storyIndex(readings:CatalogStory[],input:unknown=JSON.parse(readFileSync('data/graph/decisions/story-order.json','utf8'))){
  const available=new Map(readings.map(r=>[r.id,r]));
  const ids=new Set<string>();
  function unique(id:string){
    if(ids.has(id))throw Error('duplicate story selection '+id);
    ids.add(id);
    return id;
  }
  return decisions.parse(input).map(({slug,tags,reports,placeTerm})=>{
    const event=unique(keyOf('EVENT',slug));
    const selected=reports.map(({report,hash,moments})=>{
      const id=unique(keyOf('CATALOG_STORY',event,report));
      const reading=available.get(id);
      if(!reading||digest(canonical(reading))!==hash||reading.moments.length!==moments.length)
        throw Error('stale story selection '+id);
      const spans=moments.map(({id,title},i)=>{
        const {start,end}=reading.moments[i];
        if(start<reading.start||end>reading.end||start>=end||i>0&&start<reading.moments[i-1].end)
          throw Error('invalid story span '+id);
        return {id:unique(id),title,start,end};
      });
      return {reading,spans};
    });
    const first=selected[0];
    const {name,quote,start}=first.reading;
    if(selected.some(s=>s.reading.name!==name))throw Error('inconsistent story name '+slug);
    const when=STORY_WHEN[slug];
    const chapter=storyChapter(slug,reports.map(r=>r.report),when?.kind==='battle'?when.slug:undefined);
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
