import { holdsNumber, plainText, type SahihBook, type SahihHadith, type SahihHit, type SahihKitab, type SahihSlug } from '@shared/sahih';
import { holdsTyped, waysWritten } from '@shared/quran/joinedNames';
import type { GraphDb, SyncDb } from './db';

interface HadithReport {
  id: string;
  edition: SahihBook & { text: string };
  kitab: number;
  hadith: SahihHadith;
  source: { path: string; hash: string; index: string; pinned: Record<string, string> };
}

interface HadithChapter {
  book: SahihSlug;
  kitab: SahihKitab;
  said: string[];
  numbers: number[][];
}

type ReportRow = { n: number; ref: string; record: string };
type ChapterRow = { n: number; record: string };
type HeadingRow = { kitab: number; title: string; bab: number; heading: string; n: number };

const reportSql = `SELECT r.n, r.ref, e.record
  FROM report_number r JOIN source_record e ON r.ref = e.id`;

function checkedReport(book: SahihSlug, { n, ref, record }: ReportRow) {
  const { witness }: { witness: { id: string; payload: HadithReport } } = JSON.parse(record);
  const report = witness.payload;
  if (witness.id !== ref || report.edition.slug !== book || !holdsNumber(report.hadith, n)) {
    throw Error('Mismatched hadith ' + book + ' ' + n);
  }
  return report;
}

export type ReportLookup = Pick<SyncDb, 'getFirstSync'>;

export function reportNow(db: ReportLookup, book: SahihSlug, n: number) {
  const row = db.getFirstSync<ReportRow>(reportSql + ' WHERE r.book = ? AND r.n = ?', book, n);
  return row ? checkedReport(book, row) : undefined;
}

export function graphHadith(db: GraphDb, book: SahihSlug) {
  const readReport = (row: ReportRow) => checkedReport(book, row);

  function readChapter({ n, record }: ChapterRow) {
    const chapter: HadithChapter = JSON.parse(record);
    if (chapter.book !== book || chapter.kitab.n !== n) throw Error('Mismatched kitab ' + book + ' ' + n);
    return chapter;
  }

  async function kitab(n: number) {
    const row = await db.getFirstAsync<ChapterRow>('SELECT n, record FROM kitab WHERE book = ? AND n = ?', book, n);
    return row ? readChapter(row) : undefined;
  }

  async function kitabs() {
    const rows = await db.getAllAsync<ChapterRow>('SELECT n, record FROM kitab WHERE book = ? ORDER BY n', book);
    return rows.map(readChapter);
  }

  async function index() {
    const first = await db.getFirstAsync<ReportRow>(reportSql + ' WHERE r.book = ? ORDER BY r.n LIMIT 1', book);
    if (!first) throw Error('Missing Sahih edition ' + book);
    const chapters = await kitabs();
    return { ...readReport(first).edition, kitabs: chapters.map(row => row.kitab), numbers: chapters.flatMap(row => row.numbers) };
  }

  async function report(n: number) {
    const row = await db.getFirstAsync<ReportRow>(reportSql + ' WHERE r.book = ? AND r.n = ?', book, n);
    return row ? readReport(row) : undefined;
  }

  async function reports(kitabNumber: number, limit = -1, offset = 0) {
    const rows = await db.getAllAsync<ReportRow>(reportSql + `
      JOIN route_search s ON r.book = s.book AND r.n = s.n
      WHERE s.book = ? AND s.kitab = ? AND s.route = 0
      ORDER BY s.position LIMIT ? OFFSET ?`, book, kitabNumber, limit, offset);
    return rows.map(readReport);
  }

  async function section(kitabNumber: number, bab: number) {
    const chapter = await kitab(kitabNumber);
    if (!chapter?.kitab.babs[bab]) throw Error('Missing bab ' + kitabNumber + ' ' + bab);
    const rows = await db.getAllAsync<ReportRow>(reportSql + `
      JOIN route_search s ON r.book = s.book AND r.n = s.n
      WHERE s.book = ? AND s.kitab = ? AND s.bab = ? AND s.route = 0
      ORDER BY s.position`, book, kitabNumber, bab);
    return { said: chapter.said[bab], hadith: rows.map(row => readReport(row).hadith) };
  }

  async function headings(query: string, limit = Infinity) {
    const words = plainText(query).split(' ').filter(Boolean);
    const hits: SahihHit[] = [];
    if (!words.length || limit <= 0) return hits;
    const rows = await db.getAllAsync<HeadingRow>(`
      SELECT k.n AS kitab, json_extract(k.record, '$.kitab.title') AS title,
        b.key AS bab, json_extract(b.value, '$.title') AS heading, json_extract(b.value, '$.from') AS n
      FROM kitab k, json_each(k.record, '$.kitab.babs') b WHERE k.book = ? ORDER BY k.n, b.key`, book);
    for (const { kitab, title, bab, heading, n } of rows) {
      if (!heading) continue;
      const text = plainText(title + ' ' + heading);
      if (words.every(word => holdsTyped(text, word))) hits.push({ book, kitab, bab, n });
      if (hits.length === limit) break;
    }
    return hits;
  }

  async function search(query: string, limit = -1, offset = 0): Promise<SahihHit[]> {
    const words = plainText(query).split(' ').filter(Boolean);
    if (!words.length) return [];
    return db.getAllAsync<SahihHit>(`
      SELECT book, kitab, n, bab FROM route_search
      WHERE book = ? AND NOT EXISTS (SELECT 1 FROM json_each(?) word
        WHERE NOT EXISTS (SELECT 1 FROM json_each(word.value) WHERE instr(' ' || search, value) > 0))
      GROUP BY book, kitab, position, n, bab ORDER BY kitab, position LIMIT ? OFFSET ?`,
    book, JSON.stringify(words.map(waysWritten)), limit, offset);
  }

  return { index, kitab, kitabs, report, reports, section, headings, search };
}
