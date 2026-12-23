import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { deepStrictEqual as equal,ok } from 'node:assert';
import { DatabaseSync } from 'node:sqlite';
import maqayis from '../../../shared/data/lexicon/maqayis';
import mukhtar from '../../../shared/data/lexicon/mukhtar';
import { mukhtarSearch } from '../../../shared/lexicon/mukhtar';
import { dictionaryReader } from './dictionaryReader';

export function compareDictionaries(db:DatabaseSync,optional=db){
  return (['maqayis','mukhtar'] as const).map(book=>{
    const phone=book==='maqayis'?maqayis:mukhtar;
    const source=book==='maqayis'?optional:db;
    const reader=dictionaryReader(source,book);
    const ids=phone.entries.map((row,i)=>{
      const entry=reader.at(i);
      ok(entry,book+' '+i);
      const {heading,from,to,raw,page,volume,source}=entry;
      equal([source.book,source.sha],[phone.source.book,phone.source.sha]);
      equal(book==='maqayis'?[heading,volume,from,to,raw,page]:[heading,from,to,page,raw],row);
      return entry.id;
    });
    equal(reader.at(ids.length),undefined);
    let pointers=0;
    phone.entries.forEach((_,i)=>{
      const targets=book==='mukhtar'?(mukhtar.points[i]??[]):[];
      equal(reader.at(i)?.targets,targets.map(index=>ids[index]));
      pointers+=targets.length;
    });
    const roots=Object.entries(phone.roots);
    equal(source.prepare('SELECT count(*) AS n FROM dictionary_root WHERE book=?').get(book)?.n,roots.length);
    for(const [root,index] of roots)equal(reader.lookup(root)?.id,ids[index]);
    const queries=book==='mukhtar'?['امت','الْأَمْتُ','ك ت ب','كتب','ءبد','   ','zzzzz']:[];
    for(const query of queries){
      const expected=mukhtarSearch(query);
      equal(reader.search(query,ids.length),expected);
      equal(reader.search(query,10,5),expected.slice(5,15));
    }
    return {book,entries:ids.length,roots:roots.length,pointers,queries:queries.length};
  });
}

if(process.argv[1]?.endsWith('/dictionaryComparison.ts')){
  const root='.cache/graph/research/pages';
  const build=readFileSync(join(root,'current'),'utf8').trim();
  const db=new DatabaseSync(join(root,build,'sqlite/content.sqlite'),{readOnly:true});
  try{
    console.log({build,results:compareDictionaries(db)});
  }finally{db.close();}
}
