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

it('compares source and passage content across different storage keys and inline controls',async()=>{
  const dir=mkdtempSync(join(tmpdir(),'evidence-'));
  try {
    await sqliteWriter.write(dir,{schema:1,target:'research',projection:'test'},'test',[]);
    const control=join(dir,'content.sqlite');
    const next=join(dir,'new.sqlite');
    copyFileSync(control,next);
    const inline=join(dir,'inline.sqlite');
    copyFileSync(control,inline);
    const source={source:'book',printing:'edition',work:'work',witness:'copy'};
    const passage={raw:'original'};
    for (const [file,key] of [[control,1],[next,2],[inline,null]] as const) {
      const db=new DatabaseSync(file);
      try {
        if (key===null) {
          db.exec('DROP VIEW source_record; DROP VIEW source_passage');
        } else {
          db.prepare('INSERT INTO source_data VALUES (?,?)').run(key,JSON.stringify(source));
          db.prepare('INSERT INTO passage VALUES (?,?,?)').run(key,key,JSON.stringify(passage));
        }
        const quote=key??{...source,...passage};
        const evidence={id:'claim',subject:{quote,basis:[]},statements:[{quotes:[quote]}],citations:[quote]};
        const insert=db.prepare('INSERT INTO evidence VALUES (?,?)');
        insert.run('claim',JSON.stringify({evidence}));
        insert.run('book',JSON.stringify(key===null?source:{sourceKey:key}));
      } finally {db.close();}
    }
    checkTables(control,next);
    checkTables(inline,next);
    const changed=new DatabaseSync(next);
    try {changed.exec("UPDATE passage SET data=json_set(data,'$.raw','changed')");} finally {changed.close();}
    expect(()=>checkTables(control,next)).toThrow(/evidence claim/);
    expect(()=>checkTables(inline,next)).toThrow(/evidence claim/);
  } finally {rmSync(dir,{recursive:true,force:true});}
});

it('never silently substitutes a cached decision file for a requested replay',()=>{
  expect(replayPath(['--replay','source'])).toBe('source');
  expect(replayPath(['--replay=source'])).toBe('source');
  for (const args of [['--replay'],['--replay='],['--replay=a','--replay=b'],['--unknown']])
    expect(()=>replayPath(args)).toThrow(/expected/);
});
