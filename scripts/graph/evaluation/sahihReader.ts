import type { DatabaseSync } from 'node:sqlite';
import type { SahihSlug } from '../../../shared/sahih';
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
  };
}
