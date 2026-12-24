import type { MukhtarDirectory } from '@shared/lexicon/directory';
import { fold } from '@shared/lexicon/entry';
import { namesApart, typedOrApart } from '@shared/quran/joinedNames';
import { evidence, type GraphDb, type SyncDb } from './db';

export type Dictionary = 'mukhtar' | 'maqayis';

export interface DictionaryEntry {
  id: string;
  book: Dictionary;
  ordinal: number;
  heading: string;
  volume: number;
  from: number;
  to: number;
  page: number;
  raw: string;
  source: { book: number; sha: string; path: string; hash: string; pinned: Record<string, string> };
  roots: string[];
  targets: string[];
}

type EntryRow = { ref: string; ordinal: number };

const searchSql = `
      SELECT ordinal FROM dictionary_entry
      WHERE book = ? AND ((folded <> '' AND folded = ?) OR instr(search, ?) > 0)
      ORDER BY CASE WHEN folded <> '' AND folded = ? THEN 0 WHEN instr(search, ?) = 1 THEN 1 ELSE 2 END,
        ordinal LIMIT ? OFFSET ?`;

const searchArgs = (book: Dictionary, typed: string) => {
  const root = typed.replace(/\s/g, '');
  return [book, root, typed, root, typed];
};

export function graphDictionary(db: GraphDb, book: Dictionary) {
  async function readEntry({ ref, ordinal }: EntryRow) {
    const { witness } = await evidence<{ witness: { payload: DictionaryEntry } }>(db, ref);
    const entry = witness.payload;
    if (entry.book !== book || entry.ordinal !== ordinal || JSON.stringify(['canonical', entry.id]) !== ref) {
      throw Error('Mismatched dictionary entry ' + ref);
    }
    return entry;
  }

  async function one(sql: string, value: string | number) {
    const row = await db.getFirstAsync<EntryRow>(sql, book, value);
    return row ? readEntry(row) : undefined;
  }

  const at = (ordinal: number) => one('SELECT ref, ordinal FROM dictionary_entry WHERE book = ? AND ordinal = ?', ordinal);
  const byId = (id: string) => one('SELECT ref, ordinal FROM dictionary_entry WHERE book = ? AND ref = ?', JSON.stringify(['canonical', id]));
  const lookup = (root: string) => one(`
    SELECT d.ref, d.ordinal FROM dictionary_root r JOIN dictionary_entry d ON d.ref = r.ref AND d.book = r.book
    WHERE r.book = ? AND r.root = ?`, root);

  async function size() {
    const row = await db.getFirstAsync<{ total: number }>('SELECT count(*) AS total FROM dictionary_entry WHERE book = ?', book);
    return row?.total ?? 0;
  }

  async function exact(heading: string) {
    if (!heading) return [];
    const rows = await db.getAllAsync<EntryRow>(
      'SELECT ref, ordinal FROM dictionary_entry WHERE book = ? AND heading = ? ORDER BY ordinal', book, heading);
    return Promise.all(rows.map(readEntry));
  }

  async function search(query: string, limit = -1, offset = 0) {
    if (book !== 'mukhtar') throw Error('Full-text search requires Mukhtar');
    const rows = (typed: string) => db.getAllAsync<{ ordinal: number }>(searchSql, ...searchArgs(book, typed), limit, offset);
    const typed = fold(query.trim());
    const apart = namesApart(typed);
    const found = await rows(typed);
    return (found.length || !apart ? found : await rows(apart)).map(row => row.ordinal);
  }

  return { at, byId, lookup, size, exact, search };
}

export function graphMukhtar(db: SyncDb): MukhtarDirectory {
  const locate = (column: 'heading' | 'ref', value: string) => db.getFirstSync<{ ordinal: number }>(
    `SELECT ordinal FROM dictionary_entry WHERE book = 'mukhtar' AND ${column} = ? ORDER BY ordinal LIMIT 1`, value)?.ordinal;
  const size = db.getFirstSync<{ total: number }>("SELECT count(*) AS total FROM dictionary_entry WHERE book = 'mukhtar'")?.total;
  if (!size) throw Error('Missing Mukhtar dictionary');
  const cache = new Map<number, DictionaryEntry>();

  function entry(ordinal: number): DictionaryEntry {
    const cached = cache.get(ordinal);
    if (cached) return cached;
    const row = db.getFirstSync<{ ref: string; record: string }>(`
      SELECT d.ref, e.record FROM dictionary_entry d JOIN source_record e ON d.ref = e.id
      WHERE d.book = 'mukhtar' AND d.ordinal = ?`, ordinal);
    if (!row) throw Error('Missing Mukhtar entry ' + ordinal);
    const { witness }: { witness: { id: string; payload: DictionaryEntry } } = JSON.parse(row.record);
    const item = witness.payload;
    if (witness.id !== row.ref || item.ordinal !== ordinal || item.book !== 'mukhtar' || JSON.stringify(['canonical', item.id]) !== row.ref) {
      throw Error('Mismatched Mukhtar entry ' + ordinal);
    }
    cache.set(ordinal, item);
    return item;
  }

  return {
    entry,
    size: () => size,
    heading: key => key ? locate('heading', key) : undefined,
    root: key => db.getFirstSync<{ ordinal: number }>(`
      SELECT d.ordinal FROM dictionary_root r JOIN dictionary_entry d ON d.ref = r.ref AND d.book = r.book
      WHERE r.book = 'mukhtar' AND r.root = ?`, key)?.ordinal,
    roots: index => entry(index).roots,
    points: index => entry(index).targets.map(id => {
      const target = locate('ref', JSON.stringify(['canonical', id]));
      if (target === undefined) throw Error('Missing Mukhtar reference ' + id);
      return target;
    }),
    search(query) {
      return typedOrApart(fold(query.trim()), typed => db.getAllSync<{ ordinal: number }>(searchSql, ...searchArgs('mukhtar', typed), -1, 0)).map(row => row.ordinal);
    },
  };
}
