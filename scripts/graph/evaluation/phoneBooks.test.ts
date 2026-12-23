import { DatabaseSync } from 'node:sqlite';
import { expect, it } from 'vitest';
import { graphForty, graphHadithUnit, graphHadithUnits } from '../../../mobile/src/lib/graph/hadithSelections';
import { graphHadith } from '../../../mobile/src/lib/graph/hadith';
import { phoneHadith } from '../../../mobile/src/lib/later';
import { sahihVolume } from '../../../src/lib/knowledge/domains/hadith';
import { keyOf } from '../../../src/lib/knowledge/evidence';
import { appHadith } from '../../../src/lib/model/appHadith';
import { appForty, buildForty } from '../../hadith/buildForty';
import { writeHadith } from '../assembly/phoneHadith';
import { sahihSchema } from '../writers/sahih';
import { nodeGraphDb } from './nodeGraphDb';

it('reads the printed Forty selections, grades and Jibril scenes from the numbered Sahih routes and authored books', async () => {
  const db = new DatabaseSync(':memory:');
  try {
    db.exec(sahihSchema + 'CREATE TABLE evidence(id TEXT PRIMARY KEY,record TEXT NOT NULL)');
    const put = db.prepare('INSERT INTO evidence VALUES (?,?)');
    const number = db.prepare('INSERT INTO report_number VALUES (?,?,?)');
    for (const book of ['bukhari', 'muslim'] as const) {
      const { data, record } = sahihVolume(book);
      for (const file of data.kitabs) for (const hadith of file.hadith) {
        const payload = record({ file, hadith })!;
        const id = keyOf('canonical', payload.id);
        put.run(id, JSON.stringify({ witness: { id, payload } }));
        for (const n of [hadith.n, ...hadith.also ?? []]) number.run(book, n, id);
        for (const n of hadith.also ?? []) expect(await graphHadith(nodeGraphDb(db), book).report(n)).toEqual(payload);
      }
    }
    writeHadith(db);
    const reader = nodeGraphDb(db);
    const forty = graphForty(reader);
    const built = buildForty();
    const { entries } = appForty(built);
    expect(await forty.books()).toEqual(built.books);
    expect((await forty.entries()).map(e => e.n)).toEqual(entries.filter(e => !e.source).map(e => e.n));
    for (const entry of entries) expect(await forty.entry(entry.n)).toEqual(entry.source ? undefined : entry);
    for (const chapter of built.ibnRajab) expect(await forty.chapter(chapter.n)).toEqual(chapter);
    const all = appHadith();
    const { units, size } = phoneHadith(all);
    expect(await graphHadithUnits(reader)).toEqual(units.map(unit => ({ ...unit, size })));
    for (const entry of entries.filter(e => !e.source)) {
      for (const record of entry.records) {
        if (record.book !== 'bukhari' && record.book !== 'muslim') continue;
        const links = await forty.forReport(record.book, record.number);
        expect(links.map(link => link.n)).toContain(entry.n);
      }
    }
    for (const { id } of all.units) {
      const expected = units.find(unit => unit.id === id);
      expect(await graphHadithUnit(reader, id)).toEqual(expected && { ...expected, size });
    }
    db.exec('UPDATE hadith_unit SET route=9999');
    await expect(graphHadithUnit(reader, units[0].id)).rejects.toThrow('Incomplete report');
  } finally {
    db.close();
  }
});
