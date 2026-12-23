import { DatabaseSync } from 'node:sqlite';
import { expect, it } from 'vitest';
import { search } from '../../shared/search/search';
import { nodeGraphDb } from '../graph/nodeGraphDb';
import { verifyAyahSearch } from './verifySearch';
import { writeAyahSearch } from './ayahSearch';

it('keeps surah filters and rejects a misdirected ayah even when row counts match', async () => {
  const db = new DatabaseSync(':memory:');
  try {
    db.exec(`CREATE TABLE ayah(address TEXT PRIMARY KEY, surah INTEGER);
      INSERT INTO ayah VALUES ('1:2', 1), ('6:1', 6)`);
    writeAyahSearch(db, [
      { key: '1:2', words: ['الحمد', 'لله', 'رب', 'العالمين'] },
      { key: '6:1', words: ['الحمد', 'لله', 'الذي', 'خلق'] },
    ]);
    verifyAyahSearch(db);
    const [group] = await search(nodeGraphDb(db), 'ayah', { query: 'الحمد لله', parent: '6', limit: 5 });
    expect(group.hits.map(hit => hit.ref)).toEqual(['6:1']);
    db.exec("UPDATE search_ayah_item SET parent = '1' WHERE ref = '6:1'");
    expect(() => verifyAyahSearch(db)).toThrow('6:1');
  } finally {
    db.close();
  }
});
