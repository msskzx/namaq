import type { DatabaseSync } from 'node:sqlite';
import { plainText,type SahihSlug,type SahihHit } from '../../../shared/sahih';
import type { sahih } from '../../../src/lib/knowledge/domains/hadith';
import type { sahihChapters } from '../assembly/sahih';

export function sahihReader(db:DatabaseSync,book:SahihSlug){
  const chapter=db.prepare('SELECT record FROM kitab WHERE book=? AND n=?');
  const number=db.prepare('SELECT record FROM report_number r JOIN source_record e ON r.ref=e.id WHERE r.book=? AND r.n=?');
  return {
    kitab(n:number):ReturnType<typeof sahihChapters>[number]|undefined{
      const row=chapter.get(book,n);
      return row&&JSON.parse(String(row.record));
    },
    report(n:number):ReturnType<typeof sahih>|undefined{
      const row=number.get(book,n);
      return row&&JSON.parse(String(row.record)).witness.payload;
    },
    headings(query:string,limit=Infinity){
      const words=plainText(query).split(' ').filter(Boolean);
      const hits:SahihHit[]=[];
      if(!words.length||limit<=0)return hits;
      const rows=db.prepare(`SELECT k.n AS kitab,k.record->>'$.kitab.title' AS title,
        b.key AS bab,b.value->>'$.title' AS heading,b.value->>'$.from' AS first
        FROM kitab k,json_each(k.record,'$.kitab.babs') b WHERE book=? ORDER BY k.n,b.key`);
      for(const row of rows.iterate(book)){
        if(!row.heading)continue;
        const heading=plainText(row.title+' '+row.heading);
        if(words.every(word=>heading.includes(word)))hits.push({book,kitab:Number(row.kitab),bab:Number(row.bab),n:Number(row.first)});
        if(hits.length===limit)break;
      }
      return hits;
    },
    search(query:string,limit=-1,offset=0){
      const words=plainText(query).split(' ').filter(Boolean);
      if(!words.length)return [];
      const conditions=words.map(()=>'instr(search,?)>0').join(' AND ');
      return db.prepare(`SELECT book,kitab,n,bab FROM route_search WHERE book=? AND ${conditions}
        GROUP BY book,kitab,position,n,bab ORDER BY kitab,position LIMIT ? OFFSET ?`)
        .all(book,...words,limit,offset).map(row=>({...row}));
    },
  };
}
