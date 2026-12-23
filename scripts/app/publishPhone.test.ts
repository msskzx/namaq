import { mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { DatabaseSync } from 'node:sqlite';
import { it, expect } from 'vitest';
import { checkStudy, checksum } from './checks';
import { publishPhone } from './publishPhone';

it('publishes a first build and preserves it through failed enrichment or invalid readback', async () => {
  const root = mkdtempSync(join(tmpdir(), 'phone-'));
  try {
    await publishPhone(root, async dir => writeFileSync(join(dir, 'content.sqlite'), 'previous'));
    const annotations = checksum([['1:1', '{}', 'a', 'b']]);
    const pools = { feed: checksum([1]) };
    for (const failure of ['enrichment', 'DELETE FROM app_ayah', 'DELETE FROM quiz_pool', "UPDATE quiz_pool SET record='{}'"]) {
      await expect(publishPhone(root, async dir => {
        const file = join(dir, 'content.sqlite');
        const db = new DatabaseSync(file);
        try {
          db.exec(`CREATE TABLE ayah(address, surah, verse);
            INSERT INTO ayah VALUES ('1:1',1,1);
            CREATE TABLE app_ayah(address, branch, lemma_ids, word_keys);
            INSERT INTO app_ayah VALUES ('1:1','{}','a','b');
            CREATE TABLE quiz_pool(kind, record);
            INSERT INTO quiz_pool VALUES ('feed','[1]');`);
          if (failure === 'enrichment') throw Error(failure);
          db.exec(failure);
        } finally {
          db.close();
        }
        const candidate = new DatabaseSync(file, { readOnly: true });
        try {
          checkStudy(candidate, annotations, pools);
        } finally {
          candidate.close();
        }
      })).rejects.toThrow(failure === 'enrichment' ? /enrichment/ : /Ayah study data|feed/);
      expect(readdirSync(root)).toEqual(['namaq.db']);
      expect(readFileSync(join(root, 'namaq.db'), 'utf8')).toBe('previous');
    }
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});
