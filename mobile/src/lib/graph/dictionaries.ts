import { fold } from '@shared/lexicon/entry';
import { evidence, type GraphDb } from './db';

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
    const typed = fold(query.trim());
    const root = typed.replace(/\s/g, '');
    const rows = await db.getAllAsync<{ ordinal: number }>(`
      SELECT ordinal FROM dictionary_entry
      WHERE book = ? AND ((folded <> '' AND folded = ?) OR instr(search, ?) > 0)
      ORDER BY CASE WHEN folded <> '' AND folded = ? THEN 0 WHEN instr(search, ?) = 1 THEN 1 ELSE 2 END,
        ordinal LIMIT ? OFFSET ?`, book, root, typed, root, typed, limit, offset);
    return rows.map(row => row.ordinal);
  }

  return { at, byId, lookup, size, exact, search };
}
