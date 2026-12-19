import type { UnitFile } from '../../model/types';
import { keyOf } from '../evidence';
import { canonicalAyah,type ayahIndex } from './quran';
import { registeredInputs } from './registered';

type Tafsir = {source:{version:string;editor:string;edition:string;publisher:string};
  passages:[number,number,number,number,number,string][]};

export function tafsir(index:ReturnType<typeof ayahIndex>,address?:string) {
  if (address!==undefined) canonicalAyah(index,address);
  const [chapter,verse] = address?.split(':').map(Number) ?? [];
  const {path,hash,text,pinned} = registeredInputs()('quran:tafsir','shared/data/quran/tafsirSadi.json');
  const data:Tafsir = JSON.parse(text);
  return data.passages.flatMap(([surah,from,to,first,last,body])=>{
    if (address!==undefined && (surah!==chapter || verse<from || verse>to)) return [];
    canonicalAyah(index,surah+':'+from);
    canonicalAyah(index,surah+':'+to);
    if (!body.trim() || first<1 || last<first) throw new Error('missing passage '+address);
    return [{id:keyOf('COMMENTARY','sadi',String(surah),String(from),String(to),String(first),String(last)),
      surah,from,to,first,last,text:body,source:{...data.source,path,hash,pinned}}];
  });
}

export function quotationCandidates(verses:readonly {address:string;text:string}[],quote:string) {
  return quote.trim() ? verses.filter(v=>v.text.includes(quote)).map(v=>v.address) : [];
}

export function commentaryLinks(file:Pick<UnitFile,'sharhLinks'|'eventLinks'>) {
  return structuredClone({sharhLinks:file.sharhLinks??[],eventLinks:file.eventLinks??[]});
}
