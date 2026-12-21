import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { describe, expect, it } from 'vitest';
import { loadCatalog } from '../../src/lib/catalog/loadCatalog';
import { buildDatabase } from '../../src/lib/model/buildDatabase';
import { CHECK_ONLY, lockOf, writePhoneDatabase } from './phoneDatabase';

describe('the phone database', () => {
  it('holds every derived view as a table with the same rows, keeps every key, and leaves the check-only tables out', async () => {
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
      } finally {
        phone.close();
        build.close();
      }
    } finally {
      rmSync(folder, { recursive: true, force: true });
    }
  }, 120_000);
});
