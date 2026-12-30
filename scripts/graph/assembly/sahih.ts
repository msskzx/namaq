import { hasFormat } from './projection';
import { sahihVolume } from '../../../src/lib/knowledge/domains/hadith';
import { canonical,type Graph } from './records';

export function sahihChapters(graph:Graph){
  const reports=new Map((graph.witnesses??[]).flatMap(({payload})=>'hadith' in payload?[[payload.id,payload] as const]:[]));
  const ids=new Set(graph.entities.filter(e=>hasFormat(e,'HADITH')).map(e=>e.id));
  const rows=(['bukhari','muslim'] as const).flatMap(book=>{
    const {kitabs,data,record}=sahihVolume(book);
    return kitabs.map((kitab,i)=>{
      const file=data.kitabs[i];
      if(file.n!==kitab.n||file.said.length!==kitab.babs.length)throw Error('unmatched kitab '+kitab.n);
      const numbers=file.hadith.map(hadith=>{
        const report=record({file,hadith});
        if(!report||!ids.delete(report.id)||!kitab.babs[hadith.bab]||canonical(reports.get(report.id)??null)!==canonical(report))
          throw Error('unverified report '+book+' '+hadith.n);
        return [hadith.n,...hadith.also??[]];
      });
      return {book,kitab,said:file.said,numbers};
    });
  });
  if(ids.size)throw Error('unexpected report');
  return rows;
}
