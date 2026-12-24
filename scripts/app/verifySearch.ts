import type { DatabaseSync } from 'node:sqlite';
import { deepStrictEqual as equal } from 'node:assert';
import { search, type SearchArea } from '../../shared/search/search';
import { nodeGraphDb } from '../graph/nodeGraphDb';

function verifyRows(db: DatabaseSync, area: SearchArea, source: string) {
  const table = 'search_' + area;
  const wrong = db.prepare(`WITH records(kind, ref, part, parent, volume, chapter, position) AS (${source}),
    expected AS (SELECT kind, ref, part, parent,
      row_number() OVER (ORDER BY volume NULLS LAST, chapter, position, part) AS id FROM records)
    SELECT expected.* FROM expected LEFT JOIN ${table}_item i
      ON i.id = expected.id AND i.kind = expected.kind AND i.ref = expected.ref AND i.part = expected.part AND i.parent IS expected.parent
    LEFT JOIN ${table} ON ${table}.rowid = i.id WHERE ${table}.rowid IS NULL LIMIT 1`).get();
  if (wrong) throw Error('Missing ' + area + ' search row ' + JSON.stringify(wrong));
  const counts = db.prepare(`SELECT (SELECT count(*) FROM (${source})) AS expected,
    (SELECT count(*) FROM ${table}_item) AS items, (SELECT count(*) FROM ${table}) AS indexed`).get();
  if (!counts || counts.expected !== counts.items || counts.expected !== counts.indexed) throw Error('Extra ' + area + ' search rows');
}

export function verifyAyahSearch(db: DatabaseSync) {
  verifyRows(db, 'ayah', "SELECT 'ayah', address, 0, CAST(surah AS TEXT), surah, verse, 0 FROM ayah");
}

export function verifyBookSearch(db: DatabaseSync) {
  verifyRows(db, 'hadith', `SELECT book, CAST(n AS TEXT), route, NULL, book, kitab, position FROM route_search
    UNION ALL SELECT 'forty', CAST(n AS TEXT), 0, NULL, NULL, n, 0 FROM nawawi_entry`);
  verifyRows(db, 'entry', `SELECT 'kitab', book || '/' || n, 0, book, book, n, -1 FROM kitab
    UNION ALL SELECT 'bab', book || '/' || n || '/' || b.key, 0, book || '/' || n, book, n, b.key
      FROM kitab, json_each(record, '$.kitab.babs') b WHERE json_extract(b.value, '$.title') <> ''`);
}

export async function verifySearch(db: DatabaseSync) {
  verifyAyahSearch(db);
  verifyBookSearch(db);
  const source = nodeGraphDb(db);
  const [ayah] = await search(source, 'ayah', { query: 'الحمد لله رب العالمين', parent: '1', limit: 1 });
  equal(ayah?.hits[0]?.ref, '1:2', 'Ayah search');
  const [hadith] = await search(source, 'hadith', { query: 'جعل الله الرحمة', kinds: ['bukhari'], limit: 1 });
  equal(hadith?.hits[0]?.ref, '6000', 'Hadith search');
  const [kitab] = await search(source, 'entry', { query: 'بدء الوحي', kinds: ['kitab'], parent: 'bukhari', limit: 1 });
  equal(kitab?.hits[0]?.ref, 'bukhari/1', 'Kitab search');
}
