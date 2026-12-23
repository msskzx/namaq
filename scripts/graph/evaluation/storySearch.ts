import { storyMatch } from '../../../shared/stories/storyMatch';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { holdsTerms } from '../../../shared/quran/searchAll';
import { storySearchText,type AppStory } from '../../../shared/stories/story';
import { keyOf } from '../../../src/lib/knowledge/evidence';

export function compareStorySearch(db:DatabaseSync,baseline:AppStory[]){
  const rows=db.prepare('SELECT event,search FROM story ORDER BY ordinal').all();
  const previous=baseline.map(s=>({event:keyOf('EVENT',s.slug),search:storySearchText(s)}));
  const queries={
    titles:baseline.flatMap(s=>s.reports[0].moments.map(m=>m.title)),
    chapters:baseline.map(s=>s.chapter),
    names:baseline.map(s=>s.name),
    places:baseline.flatMap(s=>s.place?[s.place.value]:[]),
  };
  return Object.entries(queries).map(([category,list])=>{
    const unique=new Set(list);
    const changes=[...unique].flatMap(query=>{
      const before=previous.filter(r=>holdsTerms(r.search,query)).map(r=>r.event);
      const after=rows.filter(r=>storyMatch(String(r.event),String(r.search),query)).map(r=>String(r.event));
      return JSON.stringify(before)===JSON.stringify(after)?[]:[{query,before,after}];
    });
    return {category,queries:unique.size,changes};
  });
}

if(process.argv[1]?.endsWith('/storySearch.ts')){
  const root='.cache/graph/research/pages';
  const build=readFileSync(join(root,'current'),'utf8').trim();
  const db=new DatabaseSync(join(root,build,'sqlite/content.sqlite'),{readOnly:true});
  try{
    const baseline=JSON.parse(readFileSync('shared/data/events/stories.json','utf8'));
    console.log(JSON.stringify({build,results:compareStorySearch(db,baseline)},null,2));
  }finally{db.close();}
}
