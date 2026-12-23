import { z } from 'zod';
import { findHadith } from '../../../shared/sahih';
import { sahihVolume } from '../../../src/lib/knowledge/domains/hadith';
import { chapterReadings } from '../discovery/discover';
import { digest } from '../assembly/records';

const positive=z.number().int().positive();
const index=z.number().int().nonnegative();
const hash=z.string().regex(/^[0-9a-f]{64}$/);
export const sahihReference=z.union([
  z.object({book:z.enum(['bukhari','muslim']),kitab:positive,bab:index,entry:z.string().trim().min(1),hash}).strict(),
  z.object({book:z.enum(['bukhari','muslim']),n:positive,route:index,hash}).strict()
]);

export function sahihReader(){
  const volumes=new Map<string,ReturnType<typeof sahihVolume>>();
  return (ref:z.infer<typeof sahihReference>)=>{
    const {book,hash}=ref;
    const volume=volumes.get(book)??sahihVolume(book);
    volumes.set(book,volume);
    const label=book==='bukhari'?'Bukhari':'Muslim';
    if('n' in ref){
      const found=findHadith(volume.data,ref.n);
      const passage=found&&volume.record(found)?.hadith.routes[ref.route]?.text;
      if(!passage||digest(passage)!==hash)throw Error('invalid report passage '+ref.n);
      return {source:'hadith:'+book+':'+ref.n,paragraphs:[{anchor:label+' '+ref.n+', route '+(ref.route+1),passage}]};
    }
    const chapter=Array.from(chapterReadings(volume)).find(c=>c.kitab===ref.kitab&&c.bab===ref.bab);
    if(!chapter||chapter.hash!==hash)throw Error('invalid chapter passage');
    const [heading,...body]=chapter.text.split('\n');
    const list=body.join('\n');
    const start=list.indexOf(':');
    const entries=list.slice(start+1).split(/[،.]/).map(e=>e.trim());
    if(start<0||entries.filter(e=>e===ref.entry).length!==1)throw Error('invalid roster entry');
    return {source:'hadith:'+book+':chapter:'+ref.kitab+':'+ref.bab,
      paragraphs:[{anchor:label+' '+ref.kitab+' · '+heading,passage:ref.entry}]};
  };
}
