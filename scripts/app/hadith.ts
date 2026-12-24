import { writeBookSearch } from './bookSearch';
import { rajabFeedPassages } from '../../shared/hadith';
import { rajabItem } from '../../shared/feedItems';
import { readFileSync } from 'node:fs';
import { caliphExcerptFiles } from '../scenes/caliphScenes';
import { excerptFiles } from '../scenes/umarScene';
import { CALIPH_TEXTS } from '../../shared/scenes/caliphs';
import { UMAR_TEXTS } from '../../shared/scenes/umar';
import { sliceSceneText } from '../../shared/scenes/sceneSlice';
import { sha256 } from '../inputs/pinned';
import type { DatabaseSync } from 'node:sqlite';
import { phoneHadith } from '../../mobile/src/lib/later';
import type { SahihRoute, SahihSlug } from '../../shared/sahih';
import { appHadith } from '../../src/lib/model/appHadith';
import { appForty, buildForty } from '../hadith/buildForty';

export function writeHadith(db: DatabaseSync) {
  const { ibnRajab, ...built } = buildForty();
  const { entries } = appForty(built);
  const { size, units } = phoneHadith(appHadith());
  const find = db.prepare('SELECT ref, record FROM report_number JOIN evidence ON id = ref WHERE book = ? AND n = ?');
  function source(book: SahihSlug, n: number, matches: (route: SahihRoute) => boolean) {
    const found = find.get(book, n);
    if (!found) throw Error('Missing Sahih report ' + book + ' ' + n);
    const routes: SahihRoute[] = JSON.parse(String(found.record)).witness.payload.hadith.routes;
    const route = routes.findIndex(matches);
    if (route < 0 || routes.filter(matches).length !== 1) throw Error('Expected one route for ' + book + ' ' + n);
    return { ref: found.ref, route, text: routes[route].text };
  }

  db.exec(`
    CREATE TABLE scene_excerpt(id TEXT PRIMARY KEY, record TEXT NOT NULL CHECK(json_valid(record))) STRICT;
    CREATE TABLE forty_book(book TEXT PRIMARY KEY, record TEXT NOT NULL CHECK(json_valid(record))) STRICT;
    CREATE TABLE forty_entry(n INTEGER PRIMARY KEY, record TEXT NOT NULL CHECK(json_valid(record))) STRICT;
    CREATE VIEW nawawi_entry AS SELECT n, record FROM forty_entry WHERE json_type(record,'$.source') IS NULL;
    CREATE TABLE forty_record(n INTEGER REFERENCES forty_entry(n), position INTEGER, ref TEXT REFERENCES evidence(id),
      route INTEGER, record TEXT NOT NULL CHECK(json_valid(record)), PRIMARY KEY(n,position),
      CHECK((ref IS NULL) = (route IS NULL)), CHECK((ref IS NULL) = (json_type(record,'$.text') IS NOT NULL))) STRICT;
    CREATE TABLE rajab_chapter(n INTEGER PRIMARY KEY, record TEXT NOT NULL CHECK(json_valid(record))) STRICT;
    CREATE TABLE rajab_passage(id TEXT PRIMARY KEY, n INTEGER NOT NULL REFERENCES rajab_chapter(n),
      first INTEGER NOT NULL, length INTEGER NOT NULL CHECK(length > 0)) STRICT;
    CREATE TABLE hadith_unit(id TEXT PRIMARY KEY, ref TEXT NOT NULL REFERENCES evidence(id), route INTEGER NOT NULL,
      record TEXT NOT NULL CHECK(json_valid(record))) STRICT;
  `);
  const excerptRow = db.prepare('INSERT INTO scene_excerpt VALUES (?,?)');
  const excerpts = [['zuhri', excerptFiles.zuhri, UMAR_TEXTS.zuhri], ['ashara', excerptFiles.ashara, UMAR_TEXTS.ashara], ['nurayn', caliphExcerptFiles.nurayn, CALIPH_TEXTS.nurayn]] as const;
  for (const [id, path, source] of excerpts) {
    const bytes = readFileSync(path);
    const { book, n } = source;
    const excerpt = sliceSceneText(source, bytes.toString());
    excerptRow.run(id, JSON.stringify({ book, n, ...excerpt, source: { path, hash: sha256(bytes) } }));
  }
  const bookRow = db.prepare('INSERT INTO forty_book VALUES (?,?)');
  for (const [book, edition] of Object.entries(built.books)) bookRow.run(book, JSON.stringify(edition));
  const chapterRow = db.prepare('INSERT INTO rajab_chapter VALUES (?,?)');
  for (const chapter of ibnRajab) chapterRow.run(chapter.n, JSON.stringify(chapter));
  const excerpt = db.prepare('INSERT INTO rajab_passage VALUES (?,?,?,?)');
  for (const { chapter, passage } of rajabFeedPassages(ibnRajab, entries.filter(entry => !entry.source))) {
    const first = chapter.paragraphs.indexOf(passage[0]);
    excerpt.run(rajabItem(chapter.n, first), chapter.n, first, passage.length);
  }
  const entryRow = db.prepare('INSERT INTO forty_entry VALUES (?,?)');
  const recordRow = db.prepare('INSERT INTO forty_record VALUES (?,?,?,?,?)');
  for (const { records, ...entry } of entries) {
    entryRow.run(entry.n, JSON.stringify(entry));
    for (const [position, record] of records.entries()) {
      const { text, ...metadata } = record;
      if (record.book !== 'bukhari' && record.book !== 'muslim') {
        recordRow.run(entry.n, position, null, null, JSON.stringify(record));
        continue;
      }
      const prefix = text.match(/^[٠-٩م ()-]+/)?.[0] ?? '';
      const body = text.slice(prefix.length);
      const { ref, route } = source(record.book, record.number, r =>
        r.shamela === record.shamela && body.length > 0 && r.text.startsWith(body));
      recordRow.run(entry.n, position, ref, route, JSON.stringify({ ...metadata, prefix, length: body.length }));
    }
  }
  const unitRow = db.prepare('INSERT INTO hadith_unit VALUES (?,?,?,?)');
  for (const { reports, ...unit } of units) {
    const full = reports.find(r => r.fullText)?.fullText;
    if (!full) throw Error('Missing report body ' + unit.id);
    const match = (route: SahihRoute) => route.text.includes(full);
    const original = unit.id === 'bukhari-jibril' ? source('bukhari', 50, match)
      : unit.id === 'muslim-jibril' ? source('muslim', 8, match) : undefined;
    if (!original) throw Error('Missing source for ' + unit.id);
    function span(value: string) {
      const start = original!.text.indexOf(value);
      if (start < 0) throw Error('Missing statement in ' + unit.id);
      return [start, start + value.length];
    }
    const selections = reports.map(({ fullText, statements, ...report }) => ({
      ...report, fullText: fullText && span(fullText), statements: statements.map(span),
    }));
    unitRow.run(unit.id, original.ref, original.route, JSON.stringify({ ...unit, size, reports: selections }));
  }
  writeBookSearch(db);
}
