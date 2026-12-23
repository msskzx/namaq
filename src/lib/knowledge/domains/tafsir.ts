import type { UnitFile } from '../../model/types';
import { keyOf } from '../evidence';
import { canonicalAyah,type ayahIndex } from './quran';
import { readFileSync } from 'node:fs';
import { sadiEdition } from '../../../../scripts/quran/buildTafsirSadi';
import { SHAMELA_BOOK } from '../../../../scripts/quran/sadiShamela';
import { readLock,sha256 } from '../../../../scripts/inputs/pinned';

function readTafsir(){
  const {data,short}=sadiEdition();
  if(short.length)throw Error('unverified tafsir text '+short[0]);
  const path='quranpedia-tafsir-book-3';
  const shamela='turath-'+SHAMELA_BOOK;
  const surahs='shared/data/quran/surahs.json';
  const lock=readLock();
  const pinned={[path]:lock[path].sha256,[shamela]:lock[shamela].sha256,[surahs]:sha256(readFileSync(surahs))};
  const hash=sha256(Buffer.from(JSON.stringify(data)+'\n'));
  return data.passages.map(([surah,from,to,first,last,text],ordinal)=>{
    if(!text.trim()||text.includes('[…]')||first<1||last<first)throw Error('missing passage '+surah+':'+from);
    return {id:keyOf('COMMENTARY','sadi',String(surah),String(from),String(to),String(first),String(last)),
      surah,from,to,first,last,text,ordinal,source:{...data.source,path,hash,pinned}};
  });
}

let passages:ReturnType<typeof readTafsir>|undefined;
export function sadiPassages(){
  return passages??=readTafsir();
}

export function tafsir(index:ReturnType<typeof ayahIndex>,address?:string) {
  if (address!==undefined) canonicalAyah(index,address);
  const [chapter,verse] = address?.split(':').map(Number) ?? [];
  return sadiPassages().flatMap(p=>{
    if(address!==undefined&&(p.surah!==chapter||verse<p.from||verse>p.to))return [];
    canonicalAyah(index,p.surah+':'+p.from);
    canonicalAyah(index,p.surah+':'+p.to);
    return [structuredClone(p)];
  });
}

export function quotationCandidates(verses:readonly {address:string;text:string}[],quote:string) {
  return quote.trim() ? verses.filter(v=>v.text.includes(quote)).map(v=>v.address) : [];
}

export function commentaryLinks(file:Pick<UnitFile,'sharhLinks'|'eventLinks'>) {
  return structuredClone({sharhLinks:file.sharhLinks??[],eventLinks:file.eventLinks??[]});
}
