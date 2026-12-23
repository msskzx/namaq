import { readFileSync } from 'node:fs';
import { isHadithSource,type CatalogEvent,type CatalogReport } from '../../../src/lib/catalog/types';
import { keyOf } from '../../../src/lib/knowledge/evidence';
import { digest } from '../assembly/records';

const work='siyar-alam-al-nubala-risalah';
const space=(s:string)=>s.replace(/\s+/gu,' ');

export function locatePageStory(text:string,moments:CatalogReport['moments']) {
  const words=moments.map(m=>space(m.text)).join(' ');
  const normalized=space(text);
  const offset=normalized.indexOf(words);
  if(!words.trim()||offset<0||offset!==normalized.lastIndexOf(words)) throw Error('missing or ambiguous page story');
  const positions:number[]=[];
  for(const match of text.matchAll(/\s+|\S/g)) positions.push(match.index);
  positions.push(text.length);
  let cursor=offset;
  const spans=moments.map(m=>{
    if(m.turns&&m.turns.map(t=>t.text).join(' ')!==m.text) throw Error('page turns differ from printed moment');
    const start=positions[cursor];
    cursor+=space(m.text).length;
    return {start,end:positions[cursor++],people:m.people,turns:m.turns};
  });
  const start=positions[offset],end=positions[offset+words.length];
  return {start,end,quote:text.slice(start,end),moments:spans};
}

export function pageReadings(events:readonly CatalogEvent[]) {
  return events.flatMap(event=>(event.reports??[]).flatMap(catalog=>{
    const {source,moments,isnad,grading}=catalog;
    if(isHadithSource(source)) return [];
    const {slug,volume,page,endPage=page}=source;
    if(slug!==work||!Number.isSafeInteger(volume)||!Number.isSafeInteger(page)||!Number.isSafeInteger(endPage)||endPage<page)
      throw Error('unsupported page source');
    let text='';
    const pages:Array<{path:string;page:number;start:number;end:number;hash:string}>=[];
    for(let n=page;n<=endPage;n++){
      const path='data/history/sources/'+work+'/v'+volume+'/'+n+'.md';
      const body=readFileSync(path,'utf8');
      if(text) text+='\n';
      pages.push({path,page:n,start:text.length,end:text.length+body.length,hash:digest(body)});
      text+=body;
    }
    const selected=locatePageStory(text,moments);
    const verses=(event.ayat??[]).flatMap(v=>v.evidence.flatMap(e=>{
      if(!('page' in e)||e.source!==slug||e.volume!==volume) return [];
      const location=pages.find(p=>p.page===e.page);
      if(!location) return [];
      const start=text.indexOf(e.quote,Math.max(selected.start,location.start));
      const end=start+e.quote.length;
      if(start<0||end>Math.min(location.end,selected.end)) return [];
      if(text.slice(start+1,Math.min(location.end,selected.end)).includes(e.quote)) throw Error('ambiguous verse quote');
      return [{start,end,quote:e.quote,kind:v.kind,from:v.from,to:v.to,about:v.about,attribution:v.report,others:v.others,evidence:v.evidence}];
    }));
    const eventId=keyOf('EVENT',event.slug);
    const report=keyOf('PAGE',slug,String(volume),String(page),String(endPage),String(selected.start));
    return [{catalog,reading:{id:keyOf('CATALOG_STORY',eventId,report),event:eventId,report,name:event.name,origin:'catalog' as const,
      pages,source,sourceHash:digest(text),chainText:isnad,grading,route:0,...selected,verses}}];
  }));
}

export function pageSelections(events:readonly CatalogEvent[]) {
  return pageReadings(events).map(r=>r.reading).sort((a,b)=>a.id.localeCompare(b.id,'en'));
}
