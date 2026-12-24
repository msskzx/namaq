import type { DatabaseSync } from 'node:sqlite';
import type { FortyEntry } from '../../shared/hadith';
import type { SahihKitab } from '../../shared/sahih';
import { insertSearch, searchSchema, type SearchRow } from '../../shared/search/search';

function* routes(db: DatabaseSync): Generator<SearchRow['hadith']> {
  const reports = db.prepare(`SELECT s.book, s.n, s.route,
    json_extract(e.record, '$.witness.payload.hadith.routes[' || s.route || '].text') AS text
    FROM route_search s JOIN report_number r ON r.book = s.book AND r.n = s.n
    JOIN evidence e ON e.id = r.ref ORDER BY s.book, s.kitab, s.position, s.route`);
  for (const { book, n, route, text } of reports.iterate()) {
    if (typeof text !== 'string' || !text) throw Error('Missing route text for ' + book + ' ' + n);
    yield { kind: String(book), ref: String(n), part: Number(route), text };
  }
  for (const { record } of db.prepare('SELECT record FROM nawawi_entry ORDER BY n').iterate()) {
    const { n, heading, companion, text }: FortyEntry = JSON.parse(String(record));
    yield { kind: 'forty', ref: String(n), text: [heading, companion, text].join(' ') };
  }
}

function* headings(db: DatabaseSync): Generator<SearchRow['entry']> {
  for (const { book, record } of db.prepare('SELECT book, record FROM kitab ORDER BY book, n').iterate()) {
    const { kitab }: { kitab: SahihKitab } = JSON.parse(String(record));
    const ref = book + '/' + kitab.n;
    yield { kind: 'kitab', parent: String(book), ref, title: kitab.title };
    for (const [index, bab] of kitab.babs.entries()) {
      if (bab.title) yield { kind: 'bab', parent: ref, ref: ref + '/' + index, title: bab.title, text: kitab.title };
    }
  }
}

export function writeBookSearch(db: DatabaseSync) {
  db.exec(searchSchema('hadith') + searchSchema('entry'));
  insertSearch(db, 'hadith', routes(db));
  insertSearch(db, 'entry', headings(db));
}
