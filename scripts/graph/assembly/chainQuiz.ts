import { fortyMap, matchesRoute, refOf } from '../../hadith/buildForty';
import { chainPool } from '../../../shared/quiz/chainPool';
import { keyOf } from '../../../src/lib/knowledge/evidence';
import type { bookPublication } from './bookPublication';

export function chainQuiz(books:ReturnType<typeof bookPublication>){
  const candidates=fortyMap().flatMap(entry=>{
    if(entry.source||entry.partial||!entry.bukhari||entry.others?.length)return [];
    const selected=(['bukhari','muslim'] as const).flatMap(book=>(entry[book]??[]).map(item=>{
      const ref=refOf(item);
      const id=keyOf('HADITH',book,String(ref.n));
      const p=books.destinations.get(id)?.payload;
      if(!p||!('hadith' in p))return;
      const routes=p.hadith.routes.filter(r=>matchesRoute(r.route,ref.routes));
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
