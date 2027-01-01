import { once } from '../../../shared/once';
import { plainName } from '../../../shared/quran/normalize';
import { CHAPTER_BATTLE } from '../../../shared/stories/chapterBattles';
import { chapterOfBab,CHAPTER_OF_STORY,OTHER_CHAPTER } from '../../../src/lib/catalog/storyChapters';
import { sahihVolume } from '../../../src/lib/knowledge/domains/hadith';

const headings=once(()=>{
  const result=new Map<number,string>();
  const {kitabs,data}=sahihVolume('bukhari');
  for(const kitab of kitabs.filter(k=>k.n===63||k.n===64)){
    const file=data.kitabs.find(f=>f.n===kitab.n)!;
    let title:string|undefined;
    let started=kitab.n===64;
    for(const [i,bab] of kitab.babs.entries()){
      const plain=plainName(bab.title);
      if(plain.includes('مبعث'))started=true;
      if(!started)continue;
      if(!/^باب (حدثني|حدثنا|وقال|قال)|^باب:?$/.test(plain))title=bab.title;
      if(!title)continue;
      for(const h of file.hadith)if(h.bab===i)for(const n of [h.n,...h.also??[]])result.set(n,title);
    }
  }
  return result;
});

export const siraHeading=(n:number)=>headings().get(n);

export function storyChapter(slug:string,reports:string[],battle?:string){
  const named=Object.keys(CHAPTER_BATTLE).find(name=>CHAPTER_BATTLE[name]===battle);
  if(named)return named;
  if(CHAPTER_OF_STORY[slug])return CHAPTER_OF_STORY[slug];
  for(const report of reports){
    const [kind,book,n]=JSON.parse(report);
    if(kind!=='REPORT'||book!=='bukhari')continue;
    const title=siraHeading(Number(n));
    if(title)return chapterOfBab(title);
  }
  return OTHER_CHAPTER;
}
