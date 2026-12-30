import { bookEntity } from '../assembly/projection';
import { readFileSync } from 'node:fs';
import type { CatalogUtterance } from '../../../src/lib/catalog/types';
import { readSelection, siyarSource, type Selection } from '../../../src/lib/history/siyarSelection';
import { keyOf } from '../../../src/lib/knowledge/evidence';
import { canonical,digest,type Graph } from '../assembly/records';

export type Utterance={
  id:string;source:string;utteranceKind:CatalogUtterance['utteranceKind'];
  excerpts:(Selection & {claim:string;text:string})[][];
};

function savedUtterances():Utterance[]{
  const rows:Utterance[]=JSON.parse(readFileSync('data/graph/readings/utterances.json','utf8'));
  for(const row of rows){
    if(row.source!==siyarSource||!row.excerpts.length)throw Error('missing utterance source');
    for(const parts of row.excerpts){
      if(!parts.length)throw Error('missing utterance evidence');
      for(const part of parts){
        part.text=readSelection(part,row.id).text;
      }
    }
  }
  return rows;
}

export function utteranceLayer():Graph{
  const witnesses=savedUtterances().map(payload=>({id:keyOf('canonical',payload.id),hash:digest(canonical(payload)),payload}));
  return {schema:1,projection:'integrated',target:'research',relations:[],evidence:[],witnesses,
    entities:witnesses.map(w=>bookEntity(w.payload.id,w.id))};
}

export function verifyUtterances(graph:Graph){
  const actual=graph.witnesses?.filter(w=>'excerpts' in w.payload)??[];
  if(!actual.length)return;
  const expected=utteranceLayer();
  const sorted=(items:typeof actual)=>items.slice().sort((a,b)=>a.id.localeCompare(b.id));
  if(graph.projection!=='integrated'||canonical(sorted(actual))!==canonical(sorted(expected.witnesses!))||
    expected.entities.some(e=>!graph.entities.find(x=>x.id===e.id)?.attestations.includes(e.attestations[0])))
    throw Error('utterance selection mismatch');
}
