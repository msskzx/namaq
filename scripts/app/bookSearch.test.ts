import { DatabaseSync } from 'node:sqlite';
import { expect, it } from 'vitest';
import { search } from '../../shared/search/search';
import { nodeGraphDb } from '../graph/nodeGraphDb';
import { verifyBookSearch } from './verifySearch';
import { writeBookSearch } from './bookSearch';

it('returns the matching route and keeps the original bab number across untitled headings and books', async () => {
  const db = new DatabaseSync(':memory:');
  try {
    db.exec(`CREATE TABLE kitab(book TEXT, n INTEGER, record TEXT);
      CREATE TABLE evidence(id TEXT, record TEXT);
      CREATE TABLE report_number(book TEXT, n INTEGER, ref TEXT);
      CREATE TABLE report_route(book TEXT, kitab INTEGER, position INTEGER, route INTEGER, n INTEGER);
      CREATE TABLE nawawi_entry(n INTEGER, record TEXT);
      INSERT INTO nawawi_entry VALUES (1, '{"n":1,"heading":"الأعمال","companion":"عمر","text":"بالنيات"}');
      INSERT INTO evidence VALUES ('a', '{"witness":{"payload":{"hadith":{"routes":[{"text":"الصبر"},{"text":"الرحمة"}]}}}}');
      INSERT INTO report_number VALUES ('bukhari', 1, 'a');
      INSERT INTO report_route VALUES ('bukhari', 1, 0, 0, 1), ('bukhari', 1, 0, 1, 1)`);
    for (const book of ['bukhari', 'muslim']) {
      db.prepare('INSERT INTO kitab VALUES (?,1,?)').run(book, JSON.stringify({
        kitab: { n: 1, title: 'كتاب الإيمان', babs: [{ title: '' }, { title: 'باب الصبر' }] },
      }));
    }
    writeBookSearch(db);
    verifyBookSearch(db);
    const source = nodeGraphDb(db);
    const [route] = await search(source, 'hadith', { query: 'الرحمة', limit: 1 });
    expect(route.hits[0]).toMatchObject({ ref: '1', part: 1 });
    const [forty] = await search(source, 'hadith', { query: 'عمر بالنيات', limit: 1 });
    expect(forty.kind).toBe('forty');
    const [bab] = await search(source, 'entry', { query: 'الصبر', parent: 'muslim/1', limit: 1 });
    expect(bab.hits.map(hit => hit.ref)).toEqual(['muslim/1/1']);
    db.exec("UPDATE search_hadith_item SET part = 2 WHERE part = 1");
    expect(() => verifyBookSearch(db)).toThrow('Missing hadith');
    db.exec("UPDATE search_hadith_item SET part = 1 WHERE part = 2; DELETE FROM search_entry_item WHERE ref = 'muslim/1/1'");
    expect(() => verifyBookSearch(db)).toThrow('Missing entry');
  } finally {
    db.close();
  }
});
