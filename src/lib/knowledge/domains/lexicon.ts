import type { MaqayisData } from '@shared/lexicon/maqayis';
import type { MukhtarData } from '@shared/lexicon/mukhtar';
import { keyOf } from '../evidence';
import { registeredInputs } from './registered';

export function lexicon(book:'maqayis'|'mukhtar') {
  const {path,hash,text,pinned} = registeredInputs()('lexicon:'+book,'shared/data/lexicon/'+book+'.js');
  const body = /^export default JSON\.parse\((.*)\);$/.exec(text.trim())?.[1];
  if (!body) throw new Error('invalid lexicon artifact '+path);
  const data:MaqayisData|MukhtarData = JSON.parse(JSON.parse(body));
  const source = {...data.source,path,hash,pinned};
  const candidates = data.entries.map(row=>{
    const [heading,,,,raw] = row;
    const [volume,from,to,page] = row.length===6 ? [row[1],row[2],row[3],row[5]] : [1,row[1],row[2],row[3]];
    const id = keyOf('LEXICON',book,heading,String(volume),String(from),String(to),String(page));
    return {id,heading,volume,from,to,page,raw,source};
  });
  const counts = new Map<string,number>();
  for (const {id} of candidates) counts.set(id,(counts.get(id)??0)+1);
  const entries = candidates.map(entry=>({...entry,id:entry.heading && counts.get(entry.id)===1 ? entry.id : null}));
  return {
    exact:(heading:string)=>heading ? entries.filter(e=>e.heading===heading) : [],
    lookup:(key:string)=>Object.hasOwn(data.roots,key) ? entries[data.roots[key]] : undefined,
    entries,
  };
}
