import { readFileSync } from 'node:fs';
import { findHadith } from '../../../shared/sahih';
import { sahihVolume } from '../../../src/lib/knowledge/domains/hadith';
import { keyOf } from '../../../src/lib/knowledge/evidence';
import { canonical,digest } from '../assembly/records';
import type { CatalogStory } from './catalogStories';

type PageStory=Extract<CatalogStory,{pages:unknown}>;
type Turn=NonNullable<CatalogStory['moments'][number]['turns']>[number];
type SavedStory={
  event:string;report:string;name:string;route:number;start:number;end:number;hash:string;
  manual?:boolean;basis?:Exclude<CatalogStory,PageStory>['basis'];grading?:PageStory['grading'];
  source?:PageStory['source'];chain?:string|[number,number];
  moments:Array<{start:number;end:number;people?:string[];turns?:(Omit<Turn,'text'|'lead'>&{length:number;lead?:number})[]}>;
  verses:Omit<CatalogStory['verses'][number],'quote'>[];
};

function printedPages(source:PageStory['source']){
  const {slug,volume,page,endPage=page}=source;
  if(slug!=='siyar-alam-al-nubala-risalah'||![volume,page,endPage].every(n=>Number.isSafeInteger(n)&&n>0)||page>endPage)
    throw Error('invalid story source');
  const pages:PageStory['pages']=[];
  let text='';
  for(let n=page;n<=endPage;n++){
    const path='data/history/sources/'+slug+'/v'+volume+'/'+n+'.md';
    const body=readFileSync(path,'utf8');
    if(text)text+='\n';
    pages.push({path,page:n,start:text.length,end:text.length+body.length,hash:digest(body)});
    text+=body;
  }
  return {text,pages,sourceHash:digest(text)};
}

export function savedStories(includePages=true,rows:SavedStory[]=JSON.parse(readFileSync('data/graph/readings/stories.json','utf8'))):CatalogStory[]{
  const books={bukhari:sahihVolume('bukhari'),muslim:sahihVolume('muslim')};
  function report(row:SavedStory){
    if(row.source)return printedPages(row.source);
    const [kind,book,n]=JSON.parse(row.report);
    if(kind!=='HADITH'||(book!=='bukhari'&&book!=='muslim'))throw Error('invalid story report');
    const volume=books[book as keyof typeof books];
    const hit=findHadith(volume.data,Number(n));
    const record=hit&&volume.record(hit);
    const route=record&&record.hadith.routes[row.route];
    if(!record||record.id!==row.report||!route)throw Error('missing story route '+row.report);
    return {text:route.text,sourceHash:volume.hash};
  }
  return rows.filter(row=>includePages||!row.source).map(row=>{
    const {text,...edition}=report(row);
    const {hash,chain,moments,verses,...selection}=row;
    const {event,report:ref,start,end}=selection;
    const payload={
      ...selection,...edition,id:keyOf('CATALOG_STORY',event,ref),origin:'catalog',
      chainText:Array.isArray(chain)?text.slice(...chain):chain,quote:text.slice(start,end),
      moments:moments.map(({turns,...moment})=>{
        const printed=text.slice(moment.start,moment.end);
        const words=row.source?printed.replace(/\s+/gu,' '):printed;
        let offset=0;
        const parts=turns?.map(({length,lead,...turn})=>{
          const text=words.slice(offset,offset+length);
          offset+=length+1;
          return {...turn,text,lead:lead===undefined?undefined:text.slice(0,lead)};
        });
        if(parts&&parts.map(t=>t.text).join(' ')!==words)throw Error('turns differ from printed moment');
        return {...moment,turns:parts};
      }),
      verses:verses.map(v=>({...v,quote:text.slice(v.start,v.end)}))
    };
    if(digest(canonical(payload))!==hash)throw Error('changed story evidence '+payload.id);
    return payload as CatalogStory;
  });
}
