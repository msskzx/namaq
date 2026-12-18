import { shadowTarajim,tarajim } from '../../shared/knowledge/readers/tarajim';
import { copyFileSync,readFileSync,mkdtempSync,readdirSync,rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { expect,it } from 'vitest';
import { buildPhoneDatabase } from './buildPhoneDatabase';

it('opens the isolated research file with every family, both endpoints and a source quote',async()=>{
  const root = mkdtempSync(join(tmpdir(),'phone-'));
  const copy = mkdtempSync(join(tmpdir(),'isolated-'));
  try {
    const file = await buildPhoneDatabase(root,'sample');
    copyFileSync(file,join(copy,'content.sqlite'));
    const db = new DatabaseSync(join(copy,'content.sqlite'),{readOnly:true});
    try {
      for (const table of ['tarajim','ayah','hadith','kitab','lexicon','roster','ties','pairs','asset'])
        expect(db.prepare('SELECT * FROM '+table+' LIMIT 1').get()).toBeTruthy();
      expect(db.prepare('SELECT count(*) n FROM ayah').get()?.n).toBe(6236);
      const row = db.prepare("SELECT e.record FROM relation r JOIN citation c ON c.edge=r.id JOIN evidence e ON e.id=c.ref WHERE r.kind='MARRIED' AND r.source LIKE '%awn-ibn-jaafar%' AND r.target LIKE '%umm-kulthum-bint-ali%'").get();
      expect(JSON.parse(String(row?.record)).evidence.statements[0].quotes[0].page).toBe('501');
      const shadow = shadowTarajim({getAllSync:<T>(sql:string,...args:string[])=>db.prepare(sql).all(...args) as T[]});
      const source = tarajim(JSON.parse(readFileSync('shared/data/tarajim/people.json','utf8')));
      expect(shadow.people).toEqual(source.people);
      expect(shadow.graph.ties).toEqual(source.graph.ties);
      expect(shadow.search('عُمَر')).toEqual(source.search('عمر'));
      expect(shadow.evidence('missing')).toBeUndefined();
      expect(shadow.evidence(JSON.parse(String(row?.record)).evidence.id).evidence.statements[0].quotes[0].page).toBe('501');
      for (const path of ['shared/peoplePairs.json','shared/quiz/pools.json','shared/tarajimTiePairs.json','shared/feedLists.json','shared/data/links.json'])
        expect(shadow.asset(path)).toEqual(JSON.parse(readFileSync(path,'utf8')));
      expect(db.prepare('PRAGMA integrity_check').get()?.integrity_check).toBe('ok');
    } finally {db.close();}
    expect(readdirSync(copy)).toEqual(['content.sqlite']);
  } finally {for (const dir of [root,copy]) rmSync(dir,{recursive:true,force:true});}
},120000);
