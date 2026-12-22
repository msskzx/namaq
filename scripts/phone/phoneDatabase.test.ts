import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { describe, expect, it } from 'vitest';
import { loadCatalog } from '../../src/lib/catalog/loadCatalog';
import { buildDatabase } from '../../src/lib/model/buildDatabase';
import { CONTENT, CONTENT_FILES, readContent } from './content';
import { CHECK_ONLY, lockOf, writePhoneDatabase } from './phoneDatabase';

describe('the phone database', () => {
  it('holds every derived view as a typed, indexed table with the same rows, keeps every key, and leaves the check-only tables out, and gives every bundled file back unchanged from its item rows', async () => {
    const folder = mkdtempSync(join(tmpdir(), 'phone-db-'));
    try {
      const catalog = await loadCatalog();
      const path = join(folder, 'namaq.db');
      const lock = writePhoneDatabase(catalog, path);
      const phone = new DatabaseSync(path, { readOnly: true });
      const build = buildDatabase(catalog);
      try {
        const views = (build.prepare("SELECT name FROM sqlite_master WHERE type = 'view'").all() as { name: string }[]).map(row => row.name);
        expect(views).toEqual(expect.arrayContaining(['battle_roster', 'link_end', 'person_tie']));
        expect(phone.prepare("SELECT name FROM sqlite_master WHERE type = 'view'").all()).toEqual([]);
        for (const table of CHECK_ONLY) expect(Object.keys(lock)).not.toContain(table);
        for (const view of views.filter(name => !CHECK_ONLY.includes(name))) {
          const rows = (db: DatabaseSync) => db.prepare(`SELECT * FROM "${view}"`).all().map(row => JSON.stringify(row)).sort();
          expect(rows(phone), view).toEqual(rows(build));
        }
        expect(phone.prepare('PRAGMA foreign_key_check').all()).toEqual([]);
        expect((phone.prepare('PRAGMA foreign_key_list(identification)').all() as { table: string }[]).map(key => key.table)).toEqual(expect.arrayContaining(['agent', 'mention']));
        expect(lockOf(phone)).toEqual(lock);
        for (const view of views.filter(name => !CHECK_ONLY.includes(name))) {
          const types = (phone.prepare(`PRAGMA table_info("${view}")`).all() as { name: string; type: string }[]).map(column => column.type);
          expect(types.every(type => type === 'TEXT' || type === 'INTEGER'), `${view}: ${types.join(', ')}`).toBe(true);
        }
        const indexed = (table: string) => (phone.prepare(`PRAGMA index_list("${table}")`).all() as { name: string }[]).map(index => index.name);
        expect(indexed('person_tie')).toEqual(expect.arrayContaining(['person_tie_by_subject', 'person_tie_by_object']));
        expect(indexed('battle_roster')).toContain('battle_roster_by_event');
        expect(phone.prepare('SELECT count(*) AS n FROM (SELECT DISTINCT * FROM link_end)').get()).toEqual(phone.prepare('SELECT count(*) AS n FROM link_end').get());
        for (const file of CONTENT_FILES) expect(JSON.stringify(readContent(phone, file)), file).toBe(JSON.stringify(JSON.parse(readFileSync(file, 'utf8'))));
        for (const { parts } of CONTENT) for (const { table } of parts) expect(lock[table]?.rows, table).toBeGreaterThan(0);
      } finally {
        phone.close();
        build.close();
      }
    } finally {
      rmSync(folder, { recursive: true, force: true });
    }
  }, 120_000);

  it('holds every file appData loads at start-up', () => {
    const bundled = [...readFileSync('mobile/src/lib/appData.ts', 'utf8').matchAll(/require\('@shared\/(data\/[^']+\.json)'\)/g)].map(([, path]) => `shared/${path}`);
    expect(bundled.length).toBeGreaterThan(0);
    expect([...CONTENT_FILES].sort()).toEqual(bundled.sort());
  });
});
