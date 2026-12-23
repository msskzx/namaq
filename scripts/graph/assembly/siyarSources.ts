import { citeSource } from '../../../shared/quiz/sources';
import type { Evidence } from '../../../src/lib/knowledge/evidence';
import { loadStorePage } from '../../../src/lib/history/sourceStore';
import { quotesOf } from '../../../src/lib/model/eventFacts';
import { digest } from './records';

export function siyarSources(records:Evidence[]){
  const pieces=records.flatMap(record=>{
    return record.statements.flatMap(({statement,quotes})=>quotes.map(q=>{
      const {volume,page,layer,witness,unit}=q;
      if(layer!=='MAIN'||witness.slug!=='siyar-alam-al-nubala-risalah')throw Error('unexpected event edition '+q.id);
      const body=loadStorePage('.',witness.slug,volume,page)?.body;
      const [,start,end]=JSON.parse(q.anchor);
      if(!body||digest(body)!==q.pageHash||body.slice(Number(start),Number(end))!==q.raw)throw Error('stale event citation '+q.id);
      return {source:witness.slug,unit,statement:statement.id,volume,page:Number(page),body,start:Number(start),end:Number(end)};
    }));
  });
  if(!pieces.length)throw Error('missing Siyar passages');
  return quotesOf(pieces).map(citeSource);
}
