import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { describe, expect, it } from 'vitest';

const EXPO = join(__dirname, '../../node_modules/expo-sqlite/web/wa-sqlite');
const OURS = join(__dirname, '../../assets/wa-sqlite-fts5.wasm');

async function open(wasm: string) {
  const load = createRequire(import.meta.url)(join(EXPO, 'wa-sqlite.js'));
  const { Factory } = await import(pathToFileURL(join(EXPO, 'sqlite-api.js')).href);
  const sqlite = Factory(await load({
    instantiateWasm: (imports: WebAssembly.Imports, done: (instance: WebAssembly.Instance, module: WebAssembly.Module) => void) => {
      void WebAssembly.instantiate(readFileSync(wasm), imports).then(({ instance, module }) => done(instance, module));
      return {};
    },
  }));
  const db = await sqlite.open_v2(':memory:');
  return async (sql: string) => {
    const rows: unknown[][] = [];
    await sqlite.exec(db, sql, (row: unknown[]) => rows.push(row));
    return rows;
  };
}

const BUILD = "SELECT sqlite_source_id() UNION ALL SELECT compile_options FROM pragma_compile_options WHERE compile_options <> 'ENABLE_FTS5'";

// see docs/adr/0041-one-search-finds-whole-words.md
describe('the web build of SQLite', () => {
  it('is the build that the installed expo-sqlite ships, with FTS5 added', async () => {
    const [ours, expo] = [await open(OURS), await open(join(EXPO, 'wa-sqlite.wasm'))];
    expect(await ours(BUILD)).toEqual(await expo(BUILD));
  });

  it('searches Arabic words and lists the words of a search table', async () => {
    const run = await open(OURS);
    await run("CREATE VIRTUAL TABLE t USING fts5(text, content=''); CREATE VIRTUAL TABLE words USING fts5vocab(t, 'col')");
    await run("INSERT INTO t(rowid, text) VALUES (1, 'جعل الله الرحمه'), (2, 'الله الصمد')");
    expect(await run("SELECT rowid FROM t WHERE t MATCH '\"الرحمه\"' ORDER BY bm25(t)")).toEqual([[1]]);
    expect(await run("SELECT doc FROM words WHERE term = 'الله'")).toEqual([[2]]);
  });
});
