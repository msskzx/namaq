import type { DatabaseSync } from 'node:sqlite';
import type { canonicalAyah,mushafLayout,readingAt } from '../../../src/lib/knowledge/domains/quran';
import type { MushafPage } from '../../../shared/quran/readerPage';
import { keyOf } from '../../../src/lib/knowledge/evidence';

type Verse=ReturnType<typeof canonicalAyah>;
type Layout=ReturnType<typeof mushafLayout>['pages'][number];
type Reading=ReturnType<typeof readingAt>;

export function quranReader(db:DatabaseSync){
  const page=db.prepare('SELECT record FROM mushaf_page WHERE page=?');
  const start=db.prepare('SELECT page FROM ayah WHERE address=?');
  const verse=db.prepare('SELECT record FROM ayah a JOIN source_record e ON a.ref=e.id WHERE address=?');
  const readings=db.prepare(`SELECT e.record FROM relation r JOIN citation c ON c.edge=r.id
    JOIN source_record e ON e.id=c.ref WHERE r.source=? AND r.kind='HAS_READING'`);
  function ayah(address:string):Verse|undefined{
    const row=verse.get(address);
    return row&&JSON.parse(String(row.record)).witness.payload;
  }
  return {
    ayah,
    addresses:()=>db.prepare('SELECT address FROM ayah ORDER BY surah,verse').all().map(r=>String(r.address)),
    pageOf:(address:string)=>start.get(address)?.page,
    readings:(address:string)=>readings.all(keyOf('AYAH',address))
      .map((r):Reading=>JSON.parse(String(r.record)).witness.payload)
      .sort((a,b)=>a.variant-b.variant||a.form-b.form),
    page(n:number):MushafPage|undefined{
      const row=page.get(n);
      if(!row)return;
      const layout:Layout=JSON.parse(String(row.record));
      const words=new Map<string,string[]>();
      const items=layout.items.map(item=>{
        if(!('line' in item))return item;
        const line=item.line.flatMap((part):(string|number)[]=>{
          if(typeof part!=='object')return [part];
          const {address,from,count}=part;
          const tokens=words.get(address)??ayah(address)?.text.split(' ');
          if(!tokens||from<0||count<1||from+count>tokens.length)throw Error('invalid page run '+address);
          words.set(address,tokens);
          return tokens.slice(from,from+count);
        });
        return {...item,line};
      });
      return {juz:layout.juz,items};
    },
  };
}
