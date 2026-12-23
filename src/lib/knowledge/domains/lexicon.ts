import { readFileSync } from 'node:fs';
import { countLemmas } from '../../quran/lemmas';
import { sha256 } from '../../../../scripts/inputs/pinned';
import { maqayisDictionary,mukhtarDictionary } from '../../../../scripts/lexicon/dictionaries';
import { keyOf } from '../evidence';

export type Dictionary='maqayis'|'mukhtar';

export function lexicon(book:Dictionary) {
  const morphology='data/quran/quranic-corpus-morphology-0.4.txt';
  const text=readFileSync(morphology,'utf8');
  const {lemmas}=countLemmas(text);
  const {data}=book==='maqayis'?maqayisDictionary(lemmas):mukhtarDictionary(lemmas);
  const path='turath-'+data.source.book;
  const aliases='scripts/lexicon/aliases.json';
  const pinned={[path]:data.source.sha,[morphology]:sha256(Buffer.from(text)),
    ...(book==='mukhtar'&&{[aliases]:sha256(readFileSync(aliases))})};
  const source={...data.source,path,hash:data.source.sha,pinned};
  const roots=new Map<number,string[]>();
  for(const [root,ordinal] of Object.entries(data.roots)){
    if(!data.entries[ordinal])throw Error('unresolved dictionary root '+root);
    roots.set(ordinal,[...roots.get(ordinal)??[],root]);
  }
  const offsets=new Map<number,number>();
  const candidates=data.entries.map((row,ordinal)=>{
    const [heading,,,,raw]=row;
    const [volume,from,to,page]=row.length===6?[row[1],row[2],row[3],row[5]]:[1,row[1],row[2],row[3]];
    const offset=offsets.get(page)??0;
    offsets.set(page,offset+1);
    const id=keyOf('LEXICON',path,String(page),String(offset));
    return {id,book,ordinal,heading,volume,from,to,page,raw,source,roots:roots.get(ordinal)??[]};
  });
  const entries=candidates.map(e=>{
    const points='points' in data?data.points[e.ordinal]??[]:[];
    return {...e,targets:points.map(index=>{
      const target=candidates[index];
      if(!target?.heading)throw Error('unresolved dictionary pointer '+e.id);
      return target.id;
    })};
  });
  return {
    exact:(heading:string)=>heading?entries.filter(e=>e.heading===heading):[],
    lookup:(key:string)=>Object.hasOwn(data.roots,key)?entries[data.roots[key]]:undefined,
    entries,
  };
}

export type DictionaryEntry=ReturnType<typeof lexicon>['entries'][number];
