import {writePools} from './phone/pools';
import {deepStrictEqual as equal} from 'node:assert';
import {tarjamaOf} from '../../src/lib/model/tarjama';
import {siyarPages} from '../../src/lib/model/siyarPages';
import {writeHistory} from './phone/history';
import {writeQuran} from './phone/quran';
import {writeHadith} from './phone/hadith';
import { presentBiographies, writeBiographies } from './phone/biographies';
import {mkdirSync,mkdtempSync,renameSync,rmSync} from 'node:fs';
import {join} from 'node:path';
import {DatabaseSync} from 'node:sqlite';
import {keyOf} from '../../src/lib/knowledge/evidence';
import {openPackage,verify} from './assembly/package';
import {enrich} from './assembly/build';
import {buildHistory} from './assembly/core';
import {canonical,digest,ordered} from './assembly/records';
import {jsonWriter} from './writers/json';
import {sqliteWriter} from './writers/sqlite';
import {previewSubset,readerSelection,previewDecisions} from './assembly/readerSelection';

async function inputGraph(){
  if(process.argv.includes('--snapshot'))return openPackage('.cache/graph/research/pages',jsonWriter,'research');
  const graph=ordered(enrich(await buildHistory(),true));
  verify(graph);
  return {graph,build:digest(canonical(graph))};
}

async function buildPhone(){
  const {graph,build}=await inputGraph();
  const selection=readerSelection(graph,previewDecisions(graph));
  const subset=previewSubset(graph,selection);
  const {entities,relations,evidence,...header}=subset;
  equal(entities.map(e=>e.id),graph.entities.map(e=>e.id));
  equal(relations.map(e=>e.id),graph.relations.map(e=>e.id));
  const profiles=await presentBiographies(subset,selection);
  const edition=siyarPages();
  const readings=profiles.map(p=>[keyOf('PERSON',p.slug),tarjamaOf(p,edition)] as const);
  const root='.cache/graph/phone';
  mkdirSync(root,{recursive:true});
  const dir=mkdtempSync(join(root,'build-'));
  try{
    const fingerprint=digest(canonical({build,profiles,readings}));
    await sqliteWriter.write(dir,header,fingerprint,[{kind:'entities',records:entities},{kind:'relations',records:relations},{kind:'evidence',records:evidence}]);
    equal(digest(canonical(sqliteWriter.read(dir,fingerprint))),digest(canonical(subset)));
    const path=join(dir,'content.sqlite');
    const db=new DatabaseSync(path);
    try{
      db.exec('PRAGMA foreign_keys=ON; BEGIN; ALTER TABLE entity ADD COLUMN siyar TEXT CHECK(siyar IS NULL OR json_valid(siyar))');
      const insert=db.prepare('UPDATE entity SET siyar=? WHERE id=?');
      for(const [id,entry] of readings)if(entry&&insert.run(JSON.stringify(entry),id).changes!==1)throw Error('missing book entry '+id);
      db.exec('COMMIT');
      await writeBiographies(db,profiles);
      db.exec('BEGIN');
      writeQuran(db);
      writeHadith(db);
      await writeHistory(db,subset,selection);
      await writePools(db,selection);
      db.exec('COMMIT');
      equal(db.prepare('PRAGMA foreign_key_check').all(),[]);
      equal(db.prepare('PRAGMA quick_check').get()?.quick_check,'ok');
    }finally{db.close();}
    renameSync(path,join(root,'namaq.db'));
    console.log({target:header.target,build,entities:entities.length,profiles:profiles.length,relations:relations.length});
  }finally{rmSync(dir,{recursive:true,force:true});}
}
void buildPhone();
