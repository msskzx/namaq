import type { DictionaryDb } from './dictionaries';
import type { AppForty, AppHadith, AppHadithUnit, FortyBook, FortyEntry, FortyRecord, RajabChapter, ReportView } from '@shared/hadith';
import type { SahihSlug } from '@shared/sahih';
import type { GraphDb } from './db';

type Selection = { record: string; body: string | null };
type Span = [number, number];
type Report = Omit<ReportView, 'fullText' | 'statements'> & { fullText?: Span; statements: Span[] };
type Unit = Omit<AppHadithUnit, 'reports'> & { reports: Report[]; size: AppHadith['size'] };
type Edition = AppForty['books'][FortyBook] & { sha256: string };

const routeBody = "json_extract(e.record, '$.witness.payload.hadith.routes[' || s.route || '].text') AS body";

function readRecord({ record, body }: Selection): FortyRecord {
  const value: FortyRecord | (Omit<FortyRecord, 'text'> & { prefix: string; length: number }) = JSON.parse(record);
  if ('text' in value) return value;
  const { prefix, length, ...details } = value;
  if (!body || body.length < length) throw Error('Incomplete route for ' + details.book + ' ' + details.number);
  return { ...details, text: prefix + body.slice(0, length) };
}

export function graphForty(db: GraphDb) {
  async function books(): Promise<Record<FortyBook, Edition>> {
    const rows = await db.getAllAsync<{ book: FortyBook; record: string }>('SELECT book, record FROM forty_book');
    return Object.fromEntries(rows.map(row => [row.book, JSON.parse(row.record)])) as Record<FortyBook, Edition>;
  }

  async function entries(): Promise<Omit<FortyEntry, 'records'>[]> {
    const rows = await db.getAllAsync<{ record: string }>('SELECT record FROM nawawi_entry ORDER BY n');
    return rows.map(row => JSON.parse(row.record));
  }

  async function collection(): Promise<FortyEntry[]> {
    const rows = await db.getAllAsync<Selection & { n: number }>(`
      SELECT s.n, s.record, ${routeBody} FROM forty_record s JOIN nawawi_entry f ON f.n = s.n LEFT JOIN evidence e ON e.id = s.ref ORDER BY s.n, s.position`);
    const records = new Map<number, FortyRecord[]>();
    for (const row of rows) {
      const list = records.get(row.n) ?? [];
      list.push(readRecord(row));
      records.set(row.n, list);
    }
    return (await entries()).map(item => ({ ...item, records: records.get(item.n) ?? [] }));
  }

  async function entry(n: number): Promise<FortyEntry | undefined> {
    const row = await db.getFirstAsync<{ record: string }>('SELECT record FROM nawawi_entry WHERE n = ?', n);
    if (!row) return undefined;
    const records = await db.getAllAsync<Selection>(`
      SELECT s.record, ${routeBody}
      FROM forty_record s LEFT JOIN evidence e ON e.id = s.ref WHERE s.n = ? ORDER BY s.position`, n);
    return { ...JSON.parse(row.record), records: records.map(readRecord) };
  }

  async function chapter(n: number): Promise<RajabChapter | undefined> {
    const row = await db.getFirstAsync<{ record: string }>('SELECT record FROM rajab_chapter WHERE n = ?', n);
    return row ? JSON.parse(row.record) : undefined;
  }

  async function forReport(book: SahihSlug, n: number): Promise<Omit<FortyEntry, 'records'>[]> {
    const rows = await db.getAllAsync<{ record: string }>(`
      SELECT f.record FROM nawawi_entry f WHERE f.n IN (
        SELECT s.n FROM forty_record s JOIN report_number r ON r.ref = s.ref WHERE r.book = ? AND r.n = ?
      ) ORDER BY f.n`, book, n);
    return rows.map(row => JSON.parse(row.record));
  }

  async function citations() {
    return db.getAllAsync<{ book: SahihSlug; n: number }>(`
      SELECT r.book, r.n FROM report_number r WHERE r.ref IN (SELECT ref FROM forty_record WHERE ref IS NOT NULL)`);
  }

  return { books, entries, entry, collection, chapter, forReport, citations };
}

const unitSql = `SELECT s.id, s.record, ${routeBody} FROM hadith_unit s LEFT JOIN evidence e ON e.id = s.ref`;

function readUnit(row: Selection & { id: string }): AppHadithUnit & { size: AppHadith['size'] } {
  const { id } = row;
  const { body } = row;
  const { reports, ...unit }: Unit = JSON.parse(row.record);
  const text = ([start, end]: Span) => {
    if (!body || start < 0 || end > body.length || start >= end) throw Error('Incomplete report for ' + id);
    return body.slice(start, end);
  };
  return {
    ...unit,
    reports: reports.map(({ fullText, statements, ...report }) => ({
      ...report, ...(fullText && { fullText: text(fullText) }), statements: statements.map(text),
    })),
  };
}

export async function graphHadithUnit(db: GraphDb, id: string) {
  const row = await db.getFirstAsync<Selection & { id: string }>(unitSql + ' WHERE s.id = ?', id);
  return row ? readUnit(row) : undefined;
}

export async function graphHadithUnits(db: GraphDb) {
  const rows = await db.getAllAsync<Selection & { id: string }>(unitSql + ' ORDER BY s.id');
  return rows.map(readUnit);
}

export function graphRajabFeed(db: DictionaryDb) {
  return {
    ids: () => db.getAllSync<{ id: string }>('SELECT id FROM rajab_passage ORDER BY n, first').map(row => row.id),
    passage(id: string): RajabChapter | undefined {
      const row = db.getFirstSync<{ n: number; shamela: number; heading: string; paragraphs: string }>(`
        SELECT c.n, json_extract(c.record, '$.heading') AS heading, json_extract(c.record, '$.shamela') AS shamela,
          json_group_array(json(p.value) ORDER BY p.key) AS paragraphs
        FROM rajab_passage r JOIN rajab_chapter c ON c.n = r.n, json_each(c.record, '$.paragraphs') p
        WHERE r.id = ? AND p.key >= r.first AND p.key < r.first + r.length GROUP BY c.n`, id);
      return row ? { ...row, paragraphs: JSON.parse(row.paragraphs) } : undefined;
    },
  };
}
