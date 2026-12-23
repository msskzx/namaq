import type { MushafItem, MushafPage } from '../../../../shared/quran/readerPage';
import type { RIWAYAT, WordDifference } from '../../../../shared/quran/qiraat';
import type { GraphDb } from './db';

type Position = { page: number; path: string; hash: string; item: number; token: number };
type ReadingSource = { path: string; hash: string; source: Record<string, string> };

type GraphAyah = {
  id: string;
  address: string;
  start: Position;
  end: Position;
  witness: string;
  text: string;
  variants: WordDifference[];
  readingSource: ReadingSource;
};

type GraphReading = {
  id: string;
  ayah: string;
  variant: number;
  form: number;
  at: [number, number];
  locus: number[];
  text: string;
  rawis: (typeof RIWAYAT)[number][];
  source: ReadingSource;
};

type Run = { address: string; from: number; count: number };
type Layout = {
  page: number;
  juz: number;
  items: (Exclude<MushafItem, { line: unknown }> | { line: (Run | number | '۞')[]; quarter?: number })[];
};
type VerseRow = { address: string; page: number; record: string };
type PageRow = { page: number; record: string };

const verseSql = 'SELECT a.address, a.page, e.record FROM ayah a JOIN source_record e ON a.ref = e.id';
const wordsSql = "SELECT a.address, json_extract(e.record, '$.witness.payload.text') AS text FROM ayah a JOIN source_record e ON a.ref = e.id";
const readingsSql = `
  SELECT r.target, e.record FROM relation r JOIN citation c ON c.edge = r.id
  JOIN source_record e ON e.id = c.ref WHERE r.source = ? AND r.kind = 'HAS_READING'`;

function verseOf(row: VerseRow): GraphAyah {
  const verse: GraphAyah = JSON.parse(row.record).witness.payload;
  if (verse.address !== row.address || verse.start.page !== row.page) throw Error('Wrong verse address ' + row.address);
  return verse;
}

function layoutOf(row: PageRow): Layout {
  const layout: Layout = JSON.parse(row.record);
  if (layout.page !== row.page) throw Error('Wrong mushaf page ' + row.page);
  return layout;
}

function printedPage(layout: Layout, words: ReadonlyMap<string, string[]>): MushafPage {
  const items = layout.items.map(item => {
    if (!('line' in item)) return item;
    const line = item.line.flatMap((part): (string | number)[] => {
      if (typeof part !== 'object') return [part];
      const { address, from, count } = part;
      const tokens = words.get(address);
      if (!tokens || !Number.isInteger(from) || !Number.isInteger(count) || from < 0 || count < 1 || from + count > tokens.length)
        throw Error('Invalid mushaf run ' + address);
      return tokens.slice(from, from + count);
    });
    return { ...item, line };
  });
  return { juz: layout.juz, items };
}

export function quranReader(db: GraphDb) {
  async function pageWords(addresses?: Set<string>) {
    const filter = addresses ? ' WHERE a.address IN (SELECT value FROM json_each(?))' : '';
    const args = addresses ? [JSON.stringify([...addresses])] : [];
    const rows = await db.getAllAsync<{ address: string; text: string }>(wordsSql + filter, ...args);
    return new Map(rows.map(row => [row.address, row.text.split(' ')]));
  }

  return {
    async addresses() {
      const rows = await db.getAllAsync<{ address: string }>('SELECT address FROM ayah ORDER BY surah, verse');
      return rows.map(row => row.address);
    },
    async pageOf(address: string) {
      return (await db.getFirstAsync<{ page: number }>('SELECT page FROM ayah WHERE address = ?', address))?.page;
    },
    async ayah(address: string) {
      const row = await db.getFirstAsync<VerseRow>(verseSql + ' WHERE a.address = ?', address);
      return row ? verseOf(row) : undefined;
    },
    async verses() {
      return (await db.getAllAsync<VerseRow>(verseSql + ' ORDER BY a.surah, a.verse')).map(verseOf);
    },
    async readings(address: string) {
      const id = JSON.stringify(['AYAH', address]);
      const rows = await db.getAllAsync<{ target: string; record: string }>(readingsSql, id);
      return rows.map(row => {
        const reading: GraphReading = JSON.parse(row.record).witness.payload;
        if (reading.ayah !== id || reading.id !== row.target) throw Error('Wrong reading for ' + address);
        return reading;
      }).sort((a, b) => a.variant - b.variant || a.form - b.form);
    },
    async page(n: number) {
      const row = await db.getFirstAsync<PageRow>('SELECT page, record FROM mushaf_page WHERE page = ?', n);
      if (!row) return undefined;
      const layout = layoutOf(row);
      const addresses = new Set<string>();
      for (const item of layout.items) {
        if ('line' in item) for (const part of item.line) if (typeof part === 'object') addresses.add(part.address);
      }
      return printedPage(layout, await pageWords(addresses));
    },
    async pages() {
      const rows = await db.getAllAsync<PageRow>('SELECT page, record FROM mushaf_page ORDER BY page');
      const words = await pageWords();
      return rows.map((row, index) => {
        if (row.page !== index + 1) throw Error('Missing mushaf page ' + (index + 1));
        return printedPage(layoutOf(row), words);
      });
    },
  };
}
