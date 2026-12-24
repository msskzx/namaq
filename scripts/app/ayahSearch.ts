import type { DatabaseSync } from 'node:sqlite';
import type { BranchAyah } from '../../shared/quran/branches';
import { insertSearch, searchSchema } from '../../shared/search/search';

export function writeAyahSearch(db: DatabaseSync, ayat: readonly Pick<BranchAyah, 'key' | 'words'>[]) {
  db.exec(searchSchema('ayah'));
  insertSearch(db, 'ayah', ayat.map(({ key, words }) => ({
    kind: 'ayah', ref: key, parent: key.split(':')[0], words,
  })));
}
