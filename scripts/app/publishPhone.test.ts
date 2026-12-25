import { spawnSync } from 'node:child_process';
import { linkSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { DatabaseSync } from 'node:sqlite';
import { it, expect } from 'vitest';
import { checkAppData, checksum } from './checks';
import { publishPhone, recoverPhone } from './publishPhone';

it('publishes a first build and preserves it through failed enrichment or invalid readback', async () => {
  const root = mkdtempSync(join(tmpdir(), 'phone-'));
  try {
    await publishPhone(root, async dir => writeFileSync(join(dir, 'content.sqlite'), 'previous'));
    const expected = {
      annotations: checksum([['1:1', '{}', 'a', 'b', '0']]),
      items: checksum({ group: ['first', 'second'], verdict: [true] }),
      quotes: checksum({ page: ['quote'] }),
      pools: { feed: checksum([1]) },
    };
    const failures = [
      ['enrichment', /enrichment/],
      ['DELETE FROM app_ayah', /Ayah study data/],
      ["DELETE FROM quran_item WHERE kind='group'", /Quran study items/],
      ["UPDATE quran_item SET ordinal=2 WHERE ordinal=1", /Quran item order/],
      ["UPDATE quran_item SET record='false' WHERE kind='verdict'", /Quran study items/],
      ['DELETE FROM siyar_quote', /Siyar quotations/],
      ['UPDATE siyar_quote SET passages=\'["other"]\'', /Siyar quotations/],
      ['DELETE FROM quiz_pool', /feed/],
      ["UPDATE quiz_pool SET record='{}'", /feed/],
    ] as const;
    for (const [failure, reason] of failures) {
      await expect(publishPhone(root, async dir => {
        const file = join(dir, 'content.sqlite');
        const db = new DatabaseSync(file);
        try {
          db.exec(`CREATE TABLE ayah(address, surah, verse);
            INSERT INTO ayah VALUES ('1:1',1,1);
            CREATE TABLE app_ayah(address, branch, lemma_ids, word_keys, tajweed);
            INSERT INTO app_ayah VALUES ('1:1','{}','a','b','0');
            CREATE TABLE quran_item(kind, ordinal, record);
            INSERT INTO quran_item VALUES ('group',1,'"second"'), ('group',0,'"first"'), ('verdict',0,'true');
            CREATE TABLE siyar_quote(page, passages);
            INSERT INTO siyar_quote VALUES ('page','["quote"]');
            CREATE TABLE quiz_pool(kind, record);
            INSERT INTO quiz_pool VALUES ('feed','[1]');`);
          checkAppData(db, expected);
          if (failure === 'enrichment') throw Error(failure);
          db.exec(failure);
        } finally {
          db.close();
        }
        const candidate = new DatabaseSync(file, { readOnly: true });
        try {
          checkAppData(candidate, expected);
        } finally {
          candidate.close();
        }
      })).rejects.toThrow(reason);
      expect(readdirSync(root)).toEqual(['namaq.db']);
      expect(readFileSync(join(root, 'namaq.db'), 'utf8')).toBe('previous');
    }
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

it('reports verifier failure even when Node only warns about unhandled rejections', () => {
  const result = spawnSync(process.execPath, [
    '--unhandled-rejections=warn', '--import', 'tsx', 'scripts/app/verifyPhone.ts',
  ], { input: '{', encoding: 'utf8' });
  expect(result.stderr).toContain('SyntaxError');
  expect(result.status).toBe(1);
});

it('keeps the previous database when the lock cannot be installed and recovers an interrupted switch',async()=>{
  const root = mkdtempSync(join(tmpdir(),'phone-lock-'));
  const lock = join(root,'lock');
  const target = join(root,'namaq.db');
  const candidate = async (dir:string)=>writeFileSync(join(dir,'content.sqlite'),'new');
  try {
    writeFileSync(target,'old');
    writeFileSync(lock,'old-lock');
    await expect(publishPhone(root,candidate,()=>{throw Error('stale')},lock)).rejects.toThrow(/stale/);
    expect(readFileSync(lock,'utf8')).toBe('old-lock');
    await expect(publishPhone(root,candidate,()=>'next',join(root,'missing','lock'))).rejects.toThrow();
    expect(readFileSync(target,'utf8')).toBe('old');
    const journal = join(root,'publishing');
    mkdirSync(journal);
    linkSync(target,join(journal,'previous'));
    writeFileSync(join(journal,'next'),'next');
    rmSync(target);
    writeFileSync(target,'interrupted');
    recoverPhone(root,lock);
    expect(readFileSync(target,'utf8')).toBe('old');
    await publishPhone(root,candidate,()=>'next',lock);
    expect(readFileSync(target,'utf8')).toBe('new');
    expect(readFileSync(lock,'utf8')).toBe('next');
  } finally { rmSync(root,{recursive:true,force:true}); }
});
