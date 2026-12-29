import { hasFormat } from './projection';
import { keyOf } from '../../../src/lib/knowledge/evidence';
import { selectRevisions,type Policy } from '../../../src/lib/knowledge/publication';
import { canonical,digest,type Graph } from './records';

export function bookPublication(graph:Graph,policy:Policy){
  if(graph.target!=='research')throw Error('expected research books');
  const entities=new Map(graph.entities.map(e=>[e.id,e]));
  const records=(graph.witnesses??[]).flatMap(({id,hash,payload})=>{
    if(!('hadith' in payload||'address' in payload&&'variants' in payload))return [];
    const entity=entities.get(payload.id);
    if(!entity||('hadith' in payload?!hasFormat(entity,'HADITH'):entity.kind!=='AYAH')||!entity.attestations.includes(id)||
      id!==keyOf('canonical',payload.id)||digest(canonical(payload))!==hash)throw Error('invalid book witness '+id);
    return [{id,hash,payload}];
  });
  const result=selectRevisions(records,policy,r=>r);
  const destinations=new Map(result.selected.map(({record,review})=>[record.payload.id,{...record,reviewed:!!review}]));
  return {target:result.target,destinations,excluded:result.excluded,
    revisions:records.map(({id,hash})=>({record:id,revision:hash}))};
}
