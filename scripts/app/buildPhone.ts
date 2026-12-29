import { publicationInput } from '../graph/assembly/researchReadings';
import { execFileSync } from 'node:child_process';
import { checksum, graphTables, graphState, poolChecksums, type PhoneChecks } from './checks';
import {writePools} from './pools';
import {deepStrictEqual as equal} from 'node:assert';
import {siyarPages} from '../../src/lib/model/siyarPages';
import {writeHistory} from './history';
import {writeAyahSearch} from './ayahSearch';
import {writeBookSearch} from './bookSearch';
import {writeQuran} from './quran';
import {writeHadith} from './hadith';
import { presentBiographies, writeBiographies } from './biographies';
import {publishPhone} from './publishPhone';
import {join} from 'node:path';
import {DatabaseSync} from 'node:sqlite';
import {openPackage,verify} from '../graph/assembly/package';
import {enrich} from '../graph/assembly/build';
import {buildHistory} from '../graph/assembly/core';
import {ordered} from '../graph/assembly/records';
import {jsonWriter} from '../graph/writers/json';
import {sqliteWriter} from '../graph/writers/sqlite';
import {previewSubset,readerSelection,previewDecisions} from '../graph/assembly/readerSelection';

async function inputGraph(snapshot?:string){
  if(snapshot)return openPackage('.cache/graph/research/pages',jsonWriter,'research',snapshot==='current'?undefined:snapshot);
  const graph=ordered(enrich(await buildHistory(),true));
  verify(graph);
  return {graph,build:checksum(graph)};
}

export async function buildPhone(snapshot?:string, finish?:(file:string,graph:string,selection:string)=>string|undefined){
  const {graph:research,build}=await inputGraph(snapshot);
  const graph=publicationInput(research);
  const selection=readerSelection(graph,previewDecisions(graph));
  const subset=previewSubset(graph,selection);
  const {entities,relations,evidence,...header}=subset;
  equal(entities.map(e=>e.id),graph.entities.map(e=>e.id));
  equal(relations.map(e=>e.id),graph.relations.map(e=>e.id));
  const profiles=await presentBiographies(subset,selection);
  const fingerprint=checksum(subset);
  await publishPhone('.cache/graph/phone',async dir=>{
    await sqliteWriter.write(dir,header,fingerprint,[{kind:'entities',records:entities},{kind:'relations',records:relations},{kind:'evidence',records:evidence}]);
    equal(checksum(sqliteWriter.read(dir,fingerprint)),fingerprint);
    const path=join(dir,'content.sqlite');
    const db=new DatabaseSync(path);
    let expected: PhoneChecks;
    try{
      const tables=graphTables(db);
      const state=graphState(db,tables);
      db.exec('PRAGMA foreign_keys=ON; BEGIN');
      writeBiographies(db,profiles,siyarPages());
      if(!selection.quran)throw Error('Missing Quran selection');
      const {annotations,items}=writeQuran(db,selection.quran.study,selection.quran.gharib);
      writeHadith(db);
      writeAyahSearch(db,selection.quran.study.corpus.ayat);
      writeBookSearch(db);
      const {history,quotes}=await writeHistory(db,subset,selection);
      const pools=await writePools(db,selection,history);
      db.exec('COMMIT');
      expected={graph:fingerprint,tables,state,annotations:checksum(annotations),items:checksum(items),quotes:checksum(quotes),
        people:checksum(profiles),pools:poolChecksums(pools)};
    }finally{db.close();}
    execFileSync(process.execPath,['--max-old-space-size=8192','--import','tsx','scripts/app/verifyPhone.ts',dir],
      {input:JSON.stringify(expected),stdio:['pipe','inherit','inherit']});
  },finish?file=>finish(file,build,fingerprint):undefined);
  console.log({target:header.target,source:build,graph:fingerprint,entities:entities.length,profiles:profiles.length,relations:relations.length});
}
