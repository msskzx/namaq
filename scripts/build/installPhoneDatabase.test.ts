import { mkdtempSync,readFileSync,rmSync,writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { DatabaseSync } from 'node:sqlite';
import { expect,it } from 'vitest';
import { digest } from '../graph/assembly/package';
import { install,recover } from './installPhoneDatabase';

it('recovers after both interruption points and keeps personal data separate',()=>{
  const dir = mkdtempSync(join(tmpdir(),'install-'));
  try {
    const root = join(dir,'content');
    const personal = join(dir,'personal');
    writeFileSync(personal,'bookmark');
    const version = (name:string,target='research')=>{
      const path = join(dir,name);
      const db = new DatabaseSync(path);
      db.exec('PRAGMA user_version=1; CREATE TABLE metadata(header TEXT,build TEXT);');
      for (const name of ['tarajim','ayah','hadith','lexicon','entity','relation','evidence','inputs','asset','roster','ties','pairs']) db.exec('CREATE TABLE '+name+' AS SELECT 1');
      db.prepare('INSERT INTO metadata VALUES (?,?)').run(JSON.stringify({target,schema:1,projection:'phone-v2-test'}),name);
      db.close();
      return {path,hash:digest(readFileSync(path))};
    };
    const first = version('first');
    const next = version('next');
    install(root,first);
    expect(()=>install(root,{...next,hash:first.hash})).toThrow();
    expect(()=>install(root,version('other','prod'))).toThrow();
    expect(()=>install(root,next,{available:0})).toThrow(/space/);
    for (const point of ['staged','switched']) {
      expect(()=>install(root,next,{hook:phase=>{if (point===phase) throw new Error('interrupted');}})).toThrow('interrupted');
      expect(recover(root).hash).toBe(first.hash);
    }
    install(root,next);
    expect(recover(root).hash).toBe(next.hash);
    writeFileSync(join(root,'active'),'{');
    expect(recover(root).hash).toBe(first.hash);
    install(root,next);
    writeFileSync(recover(root).path,'truncated');
    expect(recover(root).hash).toBe(first.hash);
    expect(readFileSync(personal,'utf8')).toBe('bookmark');
  } finally {rmSync(dir,{recursive:true,force:true});}
});
