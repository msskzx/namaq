import { storyMatch } from '../../../shared/stories/storyMatch';
import type { DatabaseSync } from 'node:sqlite';
import { holdsTerms } from '../../../shared/quran/searchAll';
import type { StoryIndex } from '../assembly/stories';
import type { CatalogStory } from '../extraction/catalogStories';

type Selection=StoryIndex[number]['reports'][number];

export function findStories(db:DatabaseSync,query:string){
  const matches=[];
  const reports=db.prepare('SELECT reports FROM story WHERE event=?');
  for(const row of db.prepare('SELECT event,search FROM story ORDER BY ordinal').iterate()){
    if(!storyMatch(String(row.event),String(row.search),query))continue;
    const [first]:Selection[]=JSON.parse(String(reports.get(row.event)?.reports));
    const moment=first.moments.find(m=>holdsTerms(m.title,query));
    matches.push({event:String(row.event),witness:first.witness,moment:moment?.id});
  }
  return matches;
}

export function openMoment(db:DatabaseSync,event:string,id:string){
  const story=db.prepare('SELECT reports FROM story WHERE event=?').get(event);
  if(!story)return;
  const reports:Selection[]=JSON.parse(String(story.reports));
  for(const {witness,moments} of reports){
    const selection=moments.find(m=>m.id===id);
    if(!selection)continue;
    const row=db.prepare('SELECT record FROM evidence WHERE id=?').get(witness);
    const source:CatalogStory=JSON.parse(String(row?.record)).witness.payload;
    const {start,end,title}=selection;
    const moment=source.moments.find(m=>m.start===start&&m.end===end);
    if(source.event!==event||!moment)throw Error('unresolved story moment '+id);
    return {title,report:source.report,route:source.route,start,end,witness,
      text:source.quote.slice(start-source.start,end-source.start),people:moment.people,turns:moment.turns};
  }
}
