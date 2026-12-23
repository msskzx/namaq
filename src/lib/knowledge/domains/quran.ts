import { RIWAYAT } from '@shared/quran/qiraat';
import surahs from '@shared/data/quran/surahs.json';
import { once } from '@shared/once';
import { readFileSync } from 'node:fs';
import { mushafPages } from '../../../../scripts/quran/buildMushaf';
import { qiraatEdition } from '../../../../scripts/quran/buildQiraat';
import { readLock,sha256 } from '../../../../scripts/inputs/pinned';
import { keyOf } from '../evidence';

type Variant = {at:[number,number];readings:{text:string;rawis:number[]}[]};
type Address = {page:number;path:string;hash:string;item:number;token:number};
type Ayah = {id:string;address:string;text:string;start:Address;end:Address;witness:string;
  variants:Variant[];readingSource:{path:string;hash:string;source:Record<string,string>}};

const edition=once(()=>{
  const pages=mushafPages();
  const {data,inputs}=qiraatEdition(pages);
  const lock=readLock();
  const pinned:Record<string,string>={};
  for(const name of ['kfgqpc-hafs-data-v18','quran-qcf4-1.1.0',...inputs])pinned[name]=lock[name].sha256;
  for(const file of ['scripts/quran/madinaSpelling.json','scripts/quran/qiraatCorrections.json','scripts/quran/qiraatVowels.json','shared/data/quran/surahs.json'])
    pinned[file]=sha256(readFileSync(file));
  const hash=(value:unknown)=>sha256(Buffer.from(JSON.stringify(value)+'\n'));
  return {pages:pages.map(data=>({data,hash:hash(data)})),pinned,readings:data,
    readingSource:{path:'quranpedia-qiraat',hash:hash(data),source:data.source}};
});

export function ayahIndex(markers?:Map<string,number[]>) {
  const {pages,pinned,readings,readingSource}=edition();
  const variants=structuredClone(readings.ayat);
  const index = new Map<string,Ayah>();
  const keys = surahs.flatMap(s=>Array.from({length:s.numberOfAyat},(_,i)=>s.number+':'+(i+1)));
  let surah = 0;
  let skipped:number[] = [];
  let start:Address | undefined;
  const words:string[] = [];
  for (let page=1;page<=604;page++) {
    const {data,hash}=pages[page-1];
    for (const [item,row] of data.items.entries()) {
      if ('surah' in row) {
        if (words.length || row.surah!==surah+1) throw new Error('invalid heading '+page);
        surah = row.surah;
      }
      if (!('line' in row)) continue;
      for (const [token,value] of row.line.entries()) {
        if (value==='۞') {skipped.push(words.length+skipped.length); continue;}
        const end = {page,path:'quran-qcf4-1.1.0',hash,item,token};
        if (typeof value==='string') {
          start ??= end;
          words.push(value);
          continue;
        }
        const address = surah+':'+value;
        if (!start || address!==keys[index.size]) throw new Error('invalid verse '+address);
        if (skipped.length) markers?.set(address,skipped);
        skipped=[];
        index.set(address,{id:keyOf('AYAH',address),address,text:words.join(' '),start,end,
          witness:pinned['kfgqpc-hafs-data-v18'],variants:variants[address]??[],readingSource:structuredClone(readingSource)});
        words.length=0;
        start=undefined;
      }
    }
  }
  if (words.length || index.size!==keys.length || Object.keys(variants).some(key=>!index.has(key))) throw new Error('incomplete Quran');
  return index;
}

export function canonicalAyah(index:ReadonlyMap<string,Ayah>,address:string,text?:string) {
  const verse = index.get(address);
  if (!verse || (text!==undefined && text!==verse.text)) throw new Error('invalid canonical text '+address);
  return verse;
}

export function readingAt(verse:Ayah,variant:number,form:number,markers:ReadonlyMap<string,number[]>) {
  const group = verse.variants[variant];
  const reading = group?.readings[form];
  if (!reading?.text.trim() || !reading.rawis.length || !group.at.every(Number.isSafeInteger) ||
      group.at[0]<0 || group.at[1]<group.at[0]) throw new Error('invalid reading '+verse.address);
  const skipped=markers.get(verse.address)??[];
  const locus=group.at.map(i=>i-skipped.filter(marker=>marker<i).length);
  if (group.at.some(i=>skipped.includes(i)) || locus[1]>=verse.text.split(' ').length) throw new Error('invalid locus '+verse.address);
  const rawis = reading.rawis.map(id=>{
    if (!Number.isSafeInteger(id) || !RIWAYAT[id-1]) throw new Error('unknown rawi '+id);
    return RIWAYAT[id-1];
  });
  return {id:keyOf('READING',verse.address,...group.at.map(String),reading.text,rawis.map(r=>r.id).sort().join(',')),
    ayah:verse.id,variant,form,at:group.at,locus,text:reading.text,rawis,source:verse.readingSource};
}

type Run={address:string;from:number;count:number};
export function mushafLayout(){
  const {pages,pinned}=edition();
  let surah=0,ayah=1,word=0;
  const layout=pages.map(({data,hash},i)=>{
    const items=data.items.map(item=>{
      if('surah' in item){
        surah=item.surah;
        ayah=1;
        word=0;
      }
      if(!('line' in item))return {...item};
      const line:(Run|number|'۞')[]=[];
      for(const token of item.line){
        if(typeof token==='number'){
          if(token!==ayah)throw Error('wrong ayah ending '+surah+':'+ayah);
          line.push(token);
          ayah++;
          word=0;
        }else if(token==='۞')line.push(token);
        else{
          const last=line.at(-1);
          if(typeof last==='object')last.count++;
          else line.push({address:surah+':'+ayah,from:word,count:1});
          word++;
        }
      }
      return {...item,line};
    });
    return {page:i+1,juz:data.juz,hash,items};
  });
  return {pinned:{...pinned},pages:layout};
}
