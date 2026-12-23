import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { deepStrictEqual as equal,ok } from 'node:assert';
import { DatabaseSync } from 'node:sqlite';
import { lexicon } from '../../../src/lib/knowledge/domains/lexicon';
import { dictionaryReader } from './dictionaryReader';

export function compareDictionaries(db:DatabaseSync,optional=db){
  return (['maqayis','mukhtar'] as const).map(book=>{
    const {entries}=lexicon(book);
    const source=book==='maqayis'?optional:db;
    const reader=dictionaryReader(source,book);
    const ids=new Set(entries.map(entry=>entry.id));
    let roots=0,pointers=0;
    for(const entry of entries){
      equal(reader.at(entry.ordinal),entry);
      for(const root of entry.roots){
        equal(reader.lookup(root)?.id,entry.id);
        roots++;
      }
      for(const target of entry.targets){
        ok(ids.has(target));
        pointers++;
      }
    }
    equal(reader.at(entries.length),undefined);
    equal(source.prepare('SELECT count(*) AS n FROM dictionary_root WHERE book=?').get(book)?.n,roots);
    return {book,entries:entries.length,roots,pointers};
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
