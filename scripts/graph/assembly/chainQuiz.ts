import { readFileSync } from 'node:fs';
import { chainPool } from '../../../shared/quiz/chainPool';
import { keyOf } from '../../../src/lib/knowledge/evidence';
import type { bookPublication } from './bookPublication';

type Ref=number|{n:number;partial?:boolean;routes?:string[]};
type Selection={n:number;source?:string;partial?:boolean;bukhari?:Ref[];muslim?:Ref[];others?:unknown[]};

export function chainQuiz(books:ReturnType<typeof bookPublication>){
  const {entries}:{entries:Selection[]}=JSON.parse(readFileSync('data/hadith/forty-map.json','utf8'));
  const candidates=entries.flatMap(entry=>{
    if(entry.source||entry.partial||!entry.bukhari||entry.others?.length)return [];
    const selected=(['bukhari','muslim'] as const).flatMap(book=>(entry[book]??[]).map(item=>{
      const ref=typeof item==='number'?{n:item}:item;
      const id=keyOf('HADITH',book,String(ref.n));
      const p=books.destinations.get(id)?.payload;
      if(!p||!('hadith' in p))return;
      const routes=p.hadith.routes.filter(r=>!ref.routes||r.route&&ref.routes.includes(r.route));
      if(!routes.length||ref.routes?.some(label=>!routes.some(r=>r.route===label)))return;
      return {id,book,ref,routes};
    }));
    if(selected.some(row=>!row))return [];
    const texts=selected.flatMap(row=>row!.routes.map(r=>r.text));
    return selected.flatMap(row=>{
      if(!row||row.book!=='bukhari'||row.ref.partial)return [];
      const [route]=row.routes;
      if(!route.chain||!route.isnadEnd)return [];
      return [{id:row.id,entry:entry.n,chain:route.chain,texts}];
    });
  });
  return chainPool(candidates).map(([index,at,wrong])=>{
    const {id,entry}=candidates[index];
    return {id,entry,at,wrong};
  });
}
