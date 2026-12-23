import type { DatabaseSync } from 'node:sqlite';
import type { BranchAyah } from '../../shared/quran/branches';
import { insertSearch, searchSchema } from '../../shared/search/search';

export function writeAyahSearch(db: DatabaseSync, ayat: readonly Pick<BranchAyah, 'key' | 'words'>[]) {
  db.exec(searchSchema('ayah'));
  insertSearch(db, 'ayah', ayat.map(({ key, words }) => ({
    kind: 'ayah', ref: key, parent: key.split(':')[0], words,
  })));
}

export function verifyAyahSearch(db: DatabaseSync) {
  const missing = db.prepare(`SELECT address FROM ayah
    LEFT JOIN search_ayah_item ON ref = address AND kind = 'ayah' AND part = 0 AND parent = CAST(surah AS TEXT)
    LEFT JOIN search_ayah ON search_ayah.rowid = id
    WHERE search_ayah.rowid IS NULL LIMIT 1`).get();
  if (missing) throw Error('Missing ayah search result for ' + missing.address);
  const counts = db.prepare(`SELECT (SELECT count(*) FROM ayah) AS verses,
    (SELECT count(*) FROM search_ayah_item) AS items, (SELECT count(*) FROM search_ayah) AS indexed`).get();
  if (!counts || counts.verses !== counts.items || counts.verses !== counts.indexed) throw Error('Extra ayah search rows');
}
