export type SearchItem = { kind: string; ref: string; part?: number; parent?: string };

export type SearchRequest = { query: string; kinds?: readonly string[]; parent?: string; limit?: number; offset?: number };
export type SearchHit = { ref: string; part: number; together: boolean; inside: boolean; order: number };
export type SearchGroup = { kind: string; total: number; hits: SearchHit[] };

export interface SearchDb {
  getAllAsync<T>(sql: string, ...args: (string | number)[]): Promise<T[]>;
}
export interface SearchWriter {
  exec(sql: string): void;
  prepare(sql: string): { run(...args: (string | number | null)[]): unknown };
}

export type HitRow = { kind: string; ref: string; part: number; together: number; inside: number; total: number };

export const areaTables = (area: string, columns: readonly string[]) => `
CREATE VIRTUAL TABLE search_${area} USING fts5(${columns.join(', ')}, content='', tokenize='unicode61 remove_diacritics 0');
CREATE TABLE search_${area}_item(id INTEGER PRIMARY KEY, kind TEXT NOT NULL, ref TEXT NOT NULL, part INTEGER NOT NULL, parent TEXT,
 UNIQUE(kind, ref, part)) STRICT;
`;

export function insertRows<Row extends SearchItem>(db: SearchWriter, area: string, columns: readonly string[], rows: Iterable<Row>, valuesOf: (row: Row) => string[]) {
  const item = db.prepare(`INSERT INTO search_${area}_item(kind, ref, part, parent) VALUES (?, ?, ?, ?)`);
  const words = db.prepare(`INSERT INTO search_${area}(rowid, ${columns.join(', ')}) VALUES (last_insert_rowid(), ${columns.map(() => '?').join(', ')})`);
  for (const row of rows) {
    item.run(row.kind, row.ref, row.part ?? 0, row.parent ?? null);
    words.run(...valuesOf(row));
  }
}

export const quoted = (words: string, begun: boolean) => `"${words}"${begun ? '*' : ''}`;

export function groupsOf(rows: HitRow[]): SearchGroup[] {
  const groups = new Map<string, SearchGroup>();
  for (const [order, { kind, total, ref, part, together, inside }] of rows.entries()) {
    const group = groups.get(kind) ?? { kind, total, hits: [] };
    groups.set(kind, group);
    group.hits.push({ ref, part, together: Boolean(together), inside: Boolean(inside), order });
  }
  return [...groups.values()];
}
