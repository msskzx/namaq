import { hasFormat } from './projection';
import { keyOf } from '../../../src/lib/knowledge/evidence';
import { selectRevisions,type Policy } from '../../../src/lib/knowledge/publication';
import type { bookPublication } from './bookPublication';
import { canonical,digest,type Graph } from './records';

export function referencePublication(graph:Graph,books:ReturnType<typeof bookPublication>,policy:Policy){
  if(graph.target!=='research'||policy.target!==books.target)throw Error('reference target mismatch');
  const entities=new Map(graph.entities.map(e=>[e.id,e]));
  const readings=new Map(graph.relations.filter(r=>r.kind==='HAS_READING').map(r=>[r.target,r]));
  const records=(graph.witnesses??[]).flatMap(({id,hash,payload})=>{
    if(!('roots' in payload||'first' in payload||'rawis' in payload||'utteranceKind' in payload))return [];
    const entity=entities.get(payload.id);
    const kind='roots' in payload?'LEXICON_ENTRY':'first' in payload?'COMMENTARY':'rawis' in payload?'READING':'UTTERANCE';
    if(!entity||(kind==='UTTERANCE'||kind==='COMMENTARY'?!hasFormat(entity,kind):entity.kind!==kind)||!entity.attestations.includes(id)||id!==keyOf('canonical',payload.id)||
      digest(canonical(payload))!==hash)throw Error('invalid reference witness '+id);
    const requires:string[]=[];
    if('first' in payload){
      for(let n=payload.from;n<=payload.to;n++)requires.push(keyOf('AYAH',payload.surah+':'+n));
    }else if('roots' in payload)requires.push(...payload.targets);
    else if('rawis' in payload){
      const edge=readings.get(payload.id);
      if(!edge||edge.source!==payload.ayah||edge.evidence.length!==1||edge.evidence[0]!==id||
        edge.qualifiers.some(q=>q.evidence.some(ref=>ref!==id)))throw Error('invalid reading link '+id);
      requires.push(payload.ayah);
    }
    return [{id,hash,payload,requires,kind}];
  });
  const {selected,excluded}=selectRevisions(records,policy,r=>r);
  const destinations=new Map(selected.map(({record,review})=>[record.payload.id,{...record,reviewed:!!review}]));
  let changed=true;
  while(changed){
    changed=false;
    for(const [key,row] of destinations){
      if(row.requires.every(id=>books.destinations.has(id)||destinations.has(id)))continue;
      destinations.delete(key);
      excluded.push({id:row.id,reason:'missing attestation'});
      changed=true;
    }
  }
  return {destinations,excluded,revisions:records.map(({id,hash})=>({record:id,revision:hash}))};
}
