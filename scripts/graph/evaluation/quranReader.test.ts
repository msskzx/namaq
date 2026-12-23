import { mkdtempSync,rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { expect,it } from 'vitest';
import { ayahIndex,mushafLayout } from '../../../src/lib/knowledge/domains/quran';
import { verseRecords } from '../assembly/library';
import { sqliteWriter } from '../writers/sqlite';
import { compareQuran } from './quranComparison';

it('keeps the printed pages, variant positions and recitation sequence through SQLite export',async()=>{
  const markers=new Map<string,number[]>();
  const verses=ayahIndex(markers);
  const {entities,relations,evidence,...header}=verseRecords(verses.values(),markers);
  const dir=mkdtempSync(join(tmpdir(),'graph-quran-'));
  try{
    await sqliteWriter.write(dir,{...header,mushaf:mushafLayout()},'test',[
      {kind:'entities',records:entities},{kind:'relations',records:relations},{kind:'evidence',records:evidence},
    ]);
    const db=new DatabaseSync(join(dir,'content.sqlite'));
    try{
      expect(compareQuran(db).shifted).toBeGreaterThan(0);
      db.exec("UPDATE ayah SET page=2 WHERE address='1:1'");
    }finally{db.close();}
    expect(()=>sqliteWriter.read(dir,'test')).toThrow(/wrong verse address/);
  }finally{rmSync(dir,{recursive:true,force:true});}
},60000);
