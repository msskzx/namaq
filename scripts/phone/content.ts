import { readFileSync } from 'node:fs';
import type { DatabaseSync } from 'node:sqlite';

// see docs/data-pipelines.md

type Item = unknown;

export interface ContentPart {
  readonly table: string;
  readonly at: readonly string[];
  readonly key: (item: Item, name: string) => string;
}

export interface ContentFile {
  readonly file: string;
  readonly parts: readonly ContentPart[];
}

const field = (name: string) => (item: Item) => String((item as Record<string, unknown>)[name]);
const named = (_: Item, name: string) => name;
const passage = (item: Item) => {
  const [surah, from, to] = item as number[];
  return `${surah}:${from}-${to}`;
};

export const CONTENT: readonly ContentFile[] = [
  { file: 'shared/data/quran/tafsirSadi.json', parts: [{ table: 'tafsir_passage', at: ['passages'], key: passage }] },
  { file: 'shared/data/quran/mutashabih.json', parts: [{ table: 'mutashabih', at: [], key: field('id') }] },
  {
    file: 'shared/data/quran/trees.json',
    parts: [
      { table: 'tree_ayah', at: ['ayat'], key: field('key') },
      { table: 'tree', at: ['trees'], key: field('id') },
      { table: 'subtree', at: ['subtrees'], key: field('id') },
    ],
  },
  { file: 'shared/data/quran/branchVerdicts.json', parts: [{ table: 'branch_verdict', at: ['trees'], key: named }] },
  { file: 'shared/data/hadith/ibnRajab.json', parts: [{ table: 'ibn_rajab', at: [], key: field('n') }] },
  { file: 'shared/data/events/stories.json', parts: [{ table: 'story', at: [], key: field('slug') }] },
  { file: 'shared/data/tarajim/people.json', parts: [{ table: 'person', at: [], key: field('slug') }] },
  { file: 'shared/data/events/life.json', parts: [{ table: 'life', at: [], key: named }] },
  { file: 'shared/data/links.json', parts: [{ table: 'link', at: [], key: named }] },
];

export const CONTENT_FILES = CONTENT.map(({ file }) => file);

const get = (value: unknown, at: readonly string[]) => at.reduce<unknown>((inner, name) => (inner as Record<string, unknown>)[name], value);

function put(value: unknown, at: readonly string[], inner: unknown): unknown {
  if (!at.length) return inner;
  const [head, ...rest] = at;
  return { ...(value as Record<string, unknown>), [head]: put((value as Record<string, unknown>)[head], rest, inner) };
}

const entries = (collection: unknown): [string, Item][] =>
  Array.isArray(collection) ? collection.map(item => ['', item]) : Object.entries(collection as Record<string, Item>);

export function writeContent(db: DatabaseSync, outputs: Record<string, string> = {}) {
  db.exec('CREATE TABLE content_file (file TEXT PRIMARY KEY, rest TEXT NOT NULL) STRICT');
  const file = db.prepare('INSERT INTO content_file (file, rest) VALUES (?, ?)');
  for (const { file: path, parts } of CONTENT) {
    let rest: unknown = JSON.parse(outputs[path] ?? readFileSync(path, 'utf8'));
    for (const { table, at, key } of parts) {
      const collection = get(rest, at);
      if (typeof collection !== 'object' || collection === null) throw new Error(`${path}: ${at.join('.') || 'the file'} is not a list or a map`);
      const shape = Array.isArray(collection) ? 'array' : 'map';
      db.exec(`CREATE TABLE "${table}" (ord INTEGER PRIMARY KEY, key TEXT NOT NULL UNIQUE, body TEXT NOT NULL) STRICT`);
      const row = db.prepare(`INSERT INTO "${table}" (key, ord, body) VALUES (?, ?, ?)`);
      entries(collection).forEach(([name, item], ord) => row.run(key(item, name), ord, JSON.stringify(item)));
      rest = put(rest, at, shape);
    }
    file.run(path, JSON.stringify(rest));
  }
}

export function readContent(db: DatabaseSync, path: string): unknown {
  const content = CONTENT.find(({ file }) => file === path);
  if (!content) throw new Error(`${path} is not a content file`);
  const { rest } = db.prepare('SELECT rest FROM content_file WHERE file = ?').get(path) as { rest: string };
  let value: unknown = JSON.parse(rest);
  for (const { table, at } of content.parts) {
    const rows = db.prepare(`SELECT key, body FROM "${table}" ORDER BY ord`).all() as { key: string; body: string }[];
    const items = rows.map(({ key, body }) => [key, JSON.parse(body)] as const);
    value = put(value, at, get(value, at) === 'array' ? items.map(([, item]) => item) : Object.fromEntries(items));
  }
  return value;
}
