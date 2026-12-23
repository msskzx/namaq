import { DatabaseSync } from 'node:sqlite';
import type { Dictionary,DictionaryEntry } from '../../../src/lib/knowledge/domains/lexicon';
import { foldDictionary } from '../writers/sqlite';

export function dictionaryReader(db:DatabaseSync,book:Dictionary){
  const select='SELECT record FROM dictionary_entry d JOIN source_record e ON d.ref=e.id WHERE d.book=? AND ';
  const at=db.prepare(select+'d.ordinal=?');
  const exact=db.prepare(select+'d.heading=? ORDER BY d.ordinal');
  const root=db.prepare('SELECT record FROM dictionary_root r JOIN source_record e ON r.ref=e.id WHERE r.book=? AND r.root=?');
  const search=db.prepare(`SELECT ordinal FROM dictionary_entry WHERE book='mukhtar'
    AND ((folded<>'' AND folded=?1) OR instr(search,?2)>0)
    ORDER BY CASE WHEN (folded<>'' AND folded=?1) THEN 0 WHEN instr(search,?2)=1 THEN 1 ELSE 2 END,ordinal LIMIT ?3 OFFSET ?4`);
  function decode(row:ReturnType<typeof at.get>):DictionaryEntry|undefined{
    return row && JSON.parse(String(row.record)).witness.payload;
  }
  return {
    at:(index:number)=>decode(at.get(book,index)),
    lookup:(key:string)=>decode(root.get(book,key)),
    exact:(heading:string)=>heading?exact.all(book,heading).map(decode):[],
    search(query:string,limit:number,offset=0){
      if(book!=='mukhtar')throw Error('search requires Mukhtar');
      const typed=foldDictionary(query.trim());
      return search.all({'?1':typed.replace(/\s/g,''),'?2':typed,'?3':limit,'?4':offset}).map(r=>Number(r.ordinal));
    },
  };
}
