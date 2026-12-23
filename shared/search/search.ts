import { printedWords } from '../quran/normalize';
import { askedWords, wordForms, type AskedWord } from './words';

// see docs/adr/0041-one-search-finds-whole-words.md
const AREAS = {
  hadith: { text: { word: 3, form: 1 } },
  entry: { title: { word: 10, form: 5 }, text: { word: 3, form: 1 } },
} satisfies Record<string, Record<string, { word: number; form: number }>>;

export type SearchArea = keyof typeof AREAS;

type Item = { kind: string; ref: string; part?: number; parent?: string };
export type SearchRow = {
  hadith: Item & { text: string };
  entry: Item & { title: string; text?: string };
};

export type SearchRequest = { query: string; kinds?: readonly string[]; parent?: string; limit: number; offset?: number };
export type SearchHit = { ref: string; part: number; together: boolean };
export type SearchGroup = { kind: string; total: number; hits: SearchHit[] };

export interface SearchDb {
  getAllAsync<T>(sql: string, ...args: (string | number)[]): Promise<T[]>;
}
export interface SearchWriter {
  exec(sql: string): void;
  prepare(sql: string): { run(...args: (string | number | null)[]): unknown };
}

const fieldsOf = (area: SearchArea) => Object.keys(AREAS[area]);
const formsColumn = (field: string) => `${field}_forms`;
const columnsOf = (area: SearchArea) => fieldsOf(area).flatMap(field => [field, formsColumn(field)]);
const weightsOf = (area: SearchArea) => Object.values(AREAS[area]).flatMap(({ word, form }) => [word, form]);

export const searchSchema = (area: SearchArea) => `
CREATE VIRTUAL TABLE search_${area} USING fts5(${columnsOf(area).join(', ')}, content='', tokenize='unicode61 remove_diacritics 0');
CREATE TABLE search_${area}_item(id INTEGER PRIMARY KEY, kind TEXT NOT NULL, ref TEXT NOT NULL, part INTEGER NOT NULL, parent TEXT,
 UNIQUE(kind, ref, part)) STRICT;
`;

export function insertSearch<Area extends SearchArea>(db: SearchWriter, area: Area, rows: Iterable<SearchRow[Area]>) {
  const columns = columnsOf(area);
  const item = db.prepare(`INSERT INTO search_${area}_item(kind, ref, part, parent) VALUES (?, ?, ?, ?)`);
  const words = db.prepare(`INSERT INTO search_${area}(rowid, ${columns.join(', ')}) VALUES (last_insert_rowid(), ${columns.map(() => '?').join(', ')})`);
  for (const row of rows) {
    const texts: Partial<Record<string, string>> = { text: row.text, ...('title' in row ? { title: row.title } : {}) };
    item.run(row.kind, row.ref, row.part ?? 0, row.parent ?? null);
    words.run(...fieldsOf(area).flatMap(field => {
      const found = printedWords(texts[field] ?? '');
      return [found.map(({ word }) => word).join(' '), found.flatMap(wordForms).join(' ')];
    }));
  }
}

const quoted = (words: string, begun: boolean) => `"${words}"${begun ? '*' : ''}`;
const inAnyForm = ({ forms }: AskedWord) => `(${forms.map(({ form, begun }) => quoted(form, begun)).join(' OR ')})`;

type HitRow = SearchHit & { kind: string; total: number };

export async function search(db: SearchDb, area: SearchArea, { query, kinds, parent, limit, offset = 0 }: SearchRequest): Promise<SearchGroup[]> {
  const asked = askedWords(query);
  if (!asked.length) return [];
  const typed = asked.map(({ word }) => word).join(' ');
  const typedIn = (begun: boolean) => `{${fieldsOf(area).join(' ')}} : ${quoted(typed, begun)}`;
  const matching = `SELECT rowid AS id FROM search_${area} WHERE search_${area} MATCH ?`;
  const rows = await db.getAllAsync<HitRow>(`
    WITH found AS MATERIALIZED (SELECT rowid AS id, bm25(search_${area}, ${weightsOf(area).join(', ')}) AS score FROM search_${area} WHERE search_${area} MATCH ?),
    whole AS MATERIALIZED (${matching}), begun AS MATERIALIZED (${matching}),
    ranked AS (SELECT id, kind, ref, part, score, (id IN whole) + (id IN begun) AS typed FROM found JOIN search_${area}_item USING (id)
      WHERE (? OR kind IN (SELECT value FROM json_each(?))) AND (? OR parent = ?)),
    best AS (SELECT *, row_number() OVER (PARTITION BY kind, ref ORDER BY typed DESC, score, id) AS nth FROM ranked),
    placed AS (SELECT *, row_number() OVER (PARTITION BY kind ORDER BY typed DESC, score, id) AS place, count(*) OVER (PARTITION BY kind) AS total
      FROM best WHERE nth = 1)
    SELECT kind, ref, part, typed > 0 AS together, total FROM placed WHERE place > ? AND place <= ? ORDER BY typed DESC, score, id`,
  asked.map(inAnyForm).join(' AND '), typedIn(false), typedIn(true),
  kinds ? 0 : 1, JSON.stringify(kinds ?? []), parent === undefined ? 1 : 0, parent ?? '', offset, offset + limit);
  const groups = new Map<string, SearchGroup>();
  for (const { kind, total, ref, part, together } of rows) {
    const group = groups.get(kind) ?? { kind, total, hits: [] };
    groups.set(kind, group);
    group.hits.push({ ref, part, together: Boolean(together) });
  }
  return [...groups.values()];
}
