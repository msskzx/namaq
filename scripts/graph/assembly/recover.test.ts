import { mkdtempSync,rmSync,copyFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { expect,it } from 'vitest';
import { checkTables,replayPath } from './recover';
import { sqliteWriter } from '../writers/sqlite';

it('detects citation loss even when every relation survives',async()=>{
  const dir=mkdtempSync(join(tmpdir(),'compare-'));
  try {
    await sqliteWriter.write(dir,{schema:1,target:'research',projection:'test'},'test',[]);
    const old=join(dir,'content.sqlite');
    const next=join(dir,'new.sqlite');
    const db=new DatabaseSync(old);
    try {
      db.exec("INSERT INTO entity VALUES ('a','PERSON'),('b','PERSON'); INSERT INTO relation VALUES ('e','SIBLING_OF','a','b'); INSERT INTO evidence VALUES ('ref','{}'); INSERT INTO citation VALUES (NULL,'e',NULL,0,'ref')");
    } finally {db.close();}
    copyFileSync(old,next);
    checkTables(old,next);
    const changed=new DatabaseSync(next);
    try {changed.exec('DELETE FROM citation');} finally {changed.close();}
    expect(()=>checkTables(old,next)).toThrow(/citation/);
  } finally {rmSync(dir,{recursive:true,force:true});}
});

it('never silently substitutes a cached decision file for a requested replay',()=>{
  expect(replayPath(['--replay','source'])).toBe('source');
  expect(replayPath(['--replay=source'])).toBe('source');
  for (const args of [['--replay'],['--replay='],['--replay=a','--replay=b'],['--unknown']])
    expect(()=>replayPath(args)).toThrow(/expected/);
});
