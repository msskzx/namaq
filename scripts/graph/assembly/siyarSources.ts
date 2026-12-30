import { citationStatements } from '../../../shared/citationStatements';
import { citeSource } from '../../../shared/quiz/sources';
import type { Evidence } from '../../../src/lib/knowledge/evidence';
import { loadStorePage } from '../../../src/lib/history/sourceStore';
import { quotesOf } from '../../../src/lib/model/eventFacts';
import { digest } from './records';

function passages(statements:Evidence['statements']){
  return statements.flatMap(({statement,quotes})=>quotes.map(q=>{
    const {volume,page,layer,witness,unit}=q;
    if(layer!=='MAIN'||witness.slug!=='siyar-alam-al-nubala-risalah')throw Error('unexpected event edition '+q.id);
    const body=loadStorePage('.',witness.slug,volume,page)?.body;
    const [,start,end]=JSON.parse(q.anchor);
    if(!body||digest(body)!==q.pageHash||body.slice(Number(start),Number(end))!==q.raw)throw Error('stale event citation '+q.id);
      return {source:witness.slug,unit,statement:statement.id,volume,page:Number(page),body,start:Number(start),end:Number(end)};
  }));
}

export function siyarSources(records:Evidence[]){
  const pieces=passages(records.flatMap(record=>record.statements));
  if(!pieces.length)throw Error('missing Siyar passages');
  const verdicts=records.flatMap(record=>citationStatements(record).flatMap(({statement,scope,support})=>{
    if(scope!=='report')return [];
    const judgment={scope,support:quotesOf(passages(support??[]))} as const;
    return quotesOf(passages([statement])).map(ref=>citeSource({...ref,judgment}));
  }));
  return [...quotesOf(pieces).map(citeSource),...verdicts];
}
