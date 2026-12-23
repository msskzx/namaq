import { readFileSync } from 'node:fs';
import { findHadith, type SahihRoute } from '../../../shared/sahih';
import type { CatalogEvent, CatalogReport, CatalogTurn } from '../../../src/lib/catalog/types';
import { keyOf } from '../../../src/lib/knowledge/evidence';
import { sahihVolume } from '../../../src/lib/knowledge/domains/hadith';
import { digest } from '../assembly/records';

function uniqueSpan(text:string,quote:string) {
  const start=text.indexOf(quote);
  if(!quote.trim()||start<0||text.lastIndexOf(quote)!==start) return;
  return {start,end:start+quote.length};
}

export function locateStory(routes:SahihRoute[],moments:CatalogReport['moments']) {
  if(!moments.length) throw Error('empty story');
  for(const m of moments) {
    if(m.turns&&m.turns.map(t=>t.text).join(' ')!==m.text) throw Error('turns differ from the printed moment');
    for(const turn of m.turns??[]) {
      if(turn.lead&&!turn.text.startsWith(turn.lead)) throw Error('invalid lead');
      if(turn.speaker?.person&&!turn.lead&&!turn.teller&&!turn.witness) throw Error('unattributed speaker');
    }
  }
  const matches=routes.flatMap(({text},route)=>{
    const spans:Array<{start:number;end:number} & Pick<CatalogReport['moments'][number],'people'|'turns'>>=[];
    for(const moment of moments) {
      const span=uniqueSpan(text,moment.text);
      const previous=spans.at(-1);
      if(!span||previous&&(span.start<previous.end||text.slice(previous.end,span.start).trim())) return [];
      spans.push({...span,people:moment.people,turns:moment.turns});
    }
    const start=spans[0].start,end=spans[spans.length-1].end;
    return [{route,start,end,quote:text.slice(start,end),moments:spans}];
  });
  if(matches.length!==1) throw Error('missing or ambiguous report route');
  return matches[0];
}

function pledgeBasis() {
  const path='data/history/sources/siyar-alam-al-nubala-risalah/v1/241.md';
  const text=readFileSync(path,'utf8');
  const end=text.indexOf('أخبرنا الخضر');
  const quote=text.slice(0,end).trim();
  if(end<0||!quote.includes('ليلة العقبة الأولى')||!quote.includes('أخرجاه عن قتيبة، عن الليث، عن يزيد بن أبي حبيب')) throw Error('missing pledge identification');
  return {path,hash:digest(text),quote};
}

function abuDharrReading(text:string) {
  const spans:[number,number,number,string,string][]=[
    [534,543,631,'abu-dharr-al-ghifari','أبو ذر'],
    [1256,1273,1313,'unays-ibn-junadah-al-ghifari','أنيس'],
    [4175,4196,4256,'abu-bakr-as-siddiq','أبو بكر'],
    [4485,4526,4705,'prophet-muhammad','رسول الله ﷺ'],
  ];
  const moments=spans.map(([start,leadEnd,end,person,name])=>{
    const turn:CatalogTurn={text:text.slice(start,end),lead:text.slice(start,leadEnd),speaker:{person,name},
      ...(person==='abu-dharr-al-ghifari'?{teller:true}:{})};
    return {start,end,people:[person],turns:[turn]};
  });
  return {route:0,start:160,end:text.length,quote:text.slice(160),moments};
}

export function hadithReadings(events:readonly CatalogEvent[]) {
  const books={bukhari:sahihVolume('bukhari'),muslim:sahihVolume('muslim')};
  return events.flatMap(event=>{
    const reports:{source:{slug:string;hadith:number};catalog?:CatalogReport}[]=[];
    for(const catalog of event.reports??[]) {
      if('hadith' in catalog.source) reports.push({source:catalog.source,catalog});
    }
    if(event.slug==='islam-of-abu-dharr') reports.push({source:{slug:'sahih-muslim',hadith:2473}});
    return reports.flatMap(({source,catalog})=>{
      const book=source.slug==='sahih-al-bukhari'?'bukhari':source.slug==='sahih-muslim'?'muslim':undefined;
      if(!book) throw Error('unsupported collection '+source.slug);
      const volume=books[book],hit=findHadith(volume.data,source.hadith),record=hit&&volume.record(hit);
      if(!record||record.hadith.n!==source.hadith) throw Error('unverified story report '+event.slug);
      const manual=!catalog;
      const selected=manual?abuDharrReading(record.hadith.routes[0].text):locateStory(record.hadith.routes,catalog.moments);
      const route=record.hadith.routes[selected.route];
      const verses=(event.ayat??[]).flatMap(v=>v.evidence.flatMap(e=>{
        if(!('hadith' in e)||e.source!==source.slug||e.hadith!==source.hadith) return [];
        const span=uniqueSpan(route.text,e.quote);
        if(!span) throw Error('ambiguous verse evidence '+event.slug);
        return [{...span,quote:e.quote,kind:v.kind,from:v.from,to:v.to,about:v.about,attribution:v.report}];
      }));
      const eventId=keyOf('EVENT',event.slug);
      const basis=event.slug==='first-pledge-of-aqaba'&&book==='bukhari'&&source.hadith===3893?pledgeBasis():undefined;
      return [{catalog,reading:{id:keyOf('CATALOG_STORY',eventId,record.id),event:eventId,report:record.id,name:event.name,
        origin:'catalog' as const,sourceHash:volume.hash,...selected,verses,basis,
        chainText:manual?route.text.slice(0,185):catalog.isnad,manual}}];
    });
  });
}

export function storySelections(events:readonly CatalogEvent[]) {
  return hadithReadings(events).map(r=>r.reading).sort((a,b)=>a.id.localeCompare(b.id,'en'));
}
