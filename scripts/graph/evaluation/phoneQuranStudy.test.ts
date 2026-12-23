import { DatabaseSync } from 'node:sqlite';
import { expect, it } from 'vitest';
import { quranStudyReader } from '../../../mobile/src/lib/graph/quranStudy';
import verdicts from '../../../shared/data/quran/branchVerdicts.json';
import source from '../../../shared/quran/mutashabih/evidence.json';
import { ayahIndex } from '../../../src/lib/knowledge/domains/quran';
import { writeQuran } from '../assembly/phoneQuran';
import { nodeGraphDb } from './nodeGraphDb';

it('keeps branch references, reviewed omissions, word positions and attributed comparisons with the selected verses', async () => {
  const db = new DatabaseSync(':memory:');
  try {
    db.exec(`CREATE TABLE ayah(address TEXT PRIMARY KEY, surah INTEGER, verse INTEGER, page INTEGER, ref TEXT);
      CREATE TABLE evidence(id TEXT PRIMARY KEY, record TEXT)`);
    const verse = db.prepare('INSERT INTO ayah VALUES (?, ?, ?, ?, ?)');
    const evidence = db.prepare('INSERT INTO evidence VALUES (?, ?)');
    const index = ayahIndex();
    for (const payload of [...index.values()].reverse()) {
      verse.run(payload.address, ...payload.address.split(':').map(Number), payload.start.page, payload.id);
      evidence.run(payload.id, JSON.stringify({ witness: { payload } }));
    }
    db.exec('SAVEPOINT incomplete; DELETE FROM ayah WHERE rowid = 1');
    expect(() => writeQuran(db)).toThrow('Quran morphology does not match');
    db.exec('ROLLBACK TO incomplete; RELEASE incomplete');
    writeQuran(db);
    const reader = quranStudyReader(nodeGraphDb(db));
    const { ayat, trees, subtrees } = await reader.branches();
    expect(ayat.map(a => a.key)).toEqual([...index.keys()]);
    const parents = new Set(trees.map(tree => tree.id));
    expect(subtrees.length).toBeGreaterThan(0);
    expect(subtrees.every(s => parents.has(s.parent) && s.keys.every(k => index.has(k)))).toBe(true);
    expect(await reader.verdicts()).toEqual(verdicts.trees);
    const quotes = new Map((await reader.groups()).flatMap(g => g.citations.map(c => [c.id, c.quote])));
    expect(quotes).toEqual(new Map(source.cases.map(c => [c.id, c.quote])));
    const words = await reader.words();
    const keys = await reader.wordKeys();
    expect(words.lemmas.length).toBeGreaterThan(0);
    expect(ayat.every(({ key }) => {
      const [s, a] = key.split(':').map(n => Number(n) - 1);
      const ids = words.ayat[s][a].split(' ');
      return ids.length === keys[s][a].split(' ').length &&
        ids.every(token => !token || token.split('+').every(id => words.lemmas[Number(id)]));
    })).toBe(true);
  } finally {
    db.close();
  }
}, 60000);
