import { readFileSync } from 'node:fs';
import type { CatalogUtterance } from '../../../src/lib/catalog/types';
import { loadStorePage } from '../../../src/lib/history/sourceStore';
import { keyOf } from '../../../src/lib/knowledge/evidence';
import { canonical,digest,type Graph } from '../assembly/records';

const source='siyar-alam-al-nubala-risalah';
const space=(s:string)=>s.replace(/\s+/gu,' ');

export function locateWords(body:string,excerpt:string,selection:string){
  const words=space(selection.trim());
  if(!words)return;
  const candidates=[words];
  if(words.endsWith('.'))candidates.push(words.slice(0,-1)+'".');
  for(const candidate of candidates){
    if(!space(excerpt).includes(candidate))continue;
    const text=space(body),offset=text.indexOf(candidate);
    if(offset<0)continue;
    if(offset!==text.lastIndexOf(candidate))throw Error('ambiguous utterance');
    const positions=Array.from(body.matchAll(/\s+|\S/g),m=>m.index);
    positions.push(body.length);
    const start=positions[offset],end=positions[offset+words.length-Number(candidate!==words)];
    if(/[\p{L}\p{M}]/u.test((body[start-1]??'')+(body[end]??'')))continue;
    return {start,end,text:body.slice(start,end)};
  }
}

export type Utterance={
  id:string;source:string;utteranceKind:CatalogUtterance['utteranceKind'];
  excerpts:{claim:string;volume:number;range:string;hash:string;start:number;end:number;text:string}[][];
};

type Selection = Omit<Utterance['excerpts'][number][number], 'text' | 'claim'>;

export function readSelection(part: Selection, id: string) {
  const [first,last=first]=part.range.split('-').map(Number);
  if(!Number.isSafeInteger(first)||!Number.isSafeInteger(last)||last<first||last-first>10)throw Error('invalid utterance pages');
  const pages=[];
  for(let n=first;n<=last;n++){
    const page=loadStorePage('.',source,part.volume,String(n));
    if(!page)throw Error('missing utterance page '+n);
    pages.push(page.body);
  }
  const body=pages.join('\n');
  const text=body.slice(part.start,part.end);
  const span=locateWords(body,text,text);
  if(digest(body)!==part.hash||!span||span.start!==part.start||span.end!==part.end)
    throw Error('changed utterance evidence '+id);
  return {body,text};
}

function savedUtterances():Utterance[]{
  const rows:Utterance[]=JSON.parse(readFileSync('data/graph/readings/utterances.json','utf8'));
  for(const row of rows){
    if(row.source!==source||!row.excerpts.length)throw Error('missing utterance source');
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
    entities:witnesses.map(w=>({id:w.payload.id,kind:'UTTERANCE',attestations:[w.id],facts:[]}))};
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
