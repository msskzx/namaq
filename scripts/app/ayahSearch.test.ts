import { DatabaseSync } from 'node:sqlite';
import { expect, it } from 'vitest';
import { search } from '../../shared/search/search';
import { nodeGraphDb } from '../graph/nodeGraphDb';
import { verifyAyahSearch } from './verifySearch';
import { writeAyahSearch } from './ayahSearch';

it('keeps surah filters and rejects a misdirected ayah even when row counts match', async () => {
  const db = new DatabaseSync(':memory:');
  try {
    db.exec(`CREATE TABLE ayah(address TEXT PRIMARY KEY, surah INTEGER, verse INTEGER);
      INSERT INTO ayah VALUES ('1:2', 1, 2), ('6:1', 6, 1)`);
    writeAyahSearch(db, [
      { key: '1:2', words: ['كلمة', 'مشتركة', 'أولى'] },
      { key: '6:1', words: ['كلمة', 'مشتركة', 'ثانية'] },
    ]);
    verifyAyahSearch(db);
    const [group] = await search(nodeGraphDb(db), 'ayah', { query: 'كلمة مشتركة', parent: '6', limit: 5 });
    expect(group.hits.map(hit => hit.ref)).toEqual(['6:1']);
    db.exec("UPDATE search_ayah_item SET parent = '1' WHERE ref = '6:1'");
    expect(() => verifyAyahSearch(db)).toThrow('6:1');
    db.exec(`UPDATE search_ayah_item SET parent = '6' WHERE ref = '6:1';
      INSERT INTO search_ayah(search_ayah) VALUES ('delete-all')`);
    expect(() => verifyAyahSearch(db)).toThrow('Missing ayah');
  } finally {
    db.close();
  }
});

it('rejects an exchange of two valid addresses in one surah', () => {
  const db = new DatabaseSync(':memory:');
  try {
    db.exec(`CREATE TABLE ayah(address TEXT PRIMARY KEY, surah INTEGER, verse INTEGER);
      INSERT INTO ayah VALUES ('1:4', 1, 4), ('1:3', 1, 3)`);
    writeAyahSearch(db, [
      { key: '1:3', words: ['أولى'] },
      { key: '1:4', words: ['ثانية'] },
    ]);
    verifyAyahSearch(db);
    db.exec(`UPDATE search_ayah_item SET ref = 'tmp' WHERE ref = '1:3';
      UPDATE search_ayah_item SET ref = '1:3' WHERE ref = '1:4';
      UPDATE search_ayah_item SET ref = '1:4' WHERE ref = 'tmp'`);
    expect(() => verifyAyahSearch(db)).toThrow('Missing ayah');
  } finally {
    db.close();
  }
});
