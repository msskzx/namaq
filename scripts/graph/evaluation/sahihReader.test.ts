import { mkdtempSync,rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { expect,it } from 'vitest';
import { sahihVolume } from '../../../src/lib/knowledge/domains/hadith';
import { keyOf } from '../../../src/lib/knowledge/evidence';
import { canonical,digest,type Graph } from '../assembly/records';
import { sahihChapters } from '../assembly/sahih';
import { sqliteWriter } from '../writers/sqlite';
import { compareSahih } from './sahihComparison';
import { sahihReader } from './sahihReader';

it('keeps alternate numbers, routes and chapter boundaries through export and detects an altered search index',async()=>{
  const graph:Graph={schema:1,target:'research',projection:'integrated',entities:[],relations:[],witnesses:[],evidence:[]};
  for(const book of ['bukhari','muslim'] as const){
    const {data,record}=sahihVolume(book);
    for(const file of data.kitabs)for(const hadith of file.hadith){
      const payload=record({file,hadith})!;
      const id=keyOf('canonical',payload.id);
      graph.witnesses!.push({id,payload,hash:digest(canonical(payload))});
      graph.entities.push({id:payload.id,kind:'HADITH',attestations:[id],facts:[]});
    }
  }
  const chapters=sahihChapters(graph);
  const dir=mkdtempSync(join(tmpdir(),'graph-sahih-'));
  try{
    const {schema,projection,target,witnesses}=graph;
    await sqliteWriter.write(dir,{schema,projection,target,witnesses,chapters},'test',[{kind:'entities',records:graph.entities}]);
    const db=new DatabaseSync(join(dir,'content.sqlite'));
    try{
      compareSahih(db);
      const reader=sahihReader(db,'bukhari');
      const report=reader.report(5097)!;
      const [route]=report.hadith.routes;
      expect(route.chain?.[0].name).toBe('عَبْدُ اللهِ بْنُ يُوسُفَ');
      expect(route.text.slice(route.isnadEnd)).toMatch(/^«كَانَ فِي بَرِيرَةَ/);
      expect(reader.search('بريرة هدية').some(r=>r.n===5097)).toBe(true);
      db.exec("UPDATE route_search SET search='' WHERE book='bukhari' AND n=5097");
    }finally{db.close();}
    expect(()=>sqliteWriter.read(dir,'test')).toThrow(/wrong route search/);
  }finally{rmSync(dir,{recursive:true,force:true});}
},60000);
