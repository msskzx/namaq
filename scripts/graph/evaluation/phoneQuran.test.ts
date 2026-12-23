import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { expect, it } from 'vitest';
import { quranReader } from '../../../mobile/src/lib/graph/quran';
import { allTafsir, tafsirReader } from '../../../mobile/src/lib/graph/tafsir';
import { ayahIndex, mushafLayout, readingAt } from '../../../src/lib/knowledge/domains/quran';
import { sadiPassages } from '../../../src/lib/knowledge/domains/tafsir';
import { keyOf } from '../../../src/lib/knowledge/evidence';
import { mushafPages } from '../../quran/buildMushaf';
import { verseRecords } from '../assembly/library';
import { canonical, digest } from '../assembly/records';
import { sqliteWriter } from '../writers/sqlite';
import { nodeGraphDb } from '../nodeGraphDb';

it('keeps printed signs, reading positions and both explanations for a shared ayah through the phone queries', async () => {
  const markers = new Map<string, number[]>();
  const index = ayahIndex(markers);
  const verse = [...index.values()].find(v =>
    v.variants.some(group => markers.get(v.address)?.some(at => at < group.at[0])))!;
  const readings = verse.variants.flatMap((group, i) => group.readings.map((_, j) => readingAt(verse, i, j, markers)));
  expect(readings.some(row => row.at[0] !== row.locus[0])).toBe(true);
  const edition = mushafLayout();
  const pages = edition.pages.slice(0, verse.end.page);
  const selected = [...index.values()].filter(v => v.start.page <= pages.length);
  const { entities, relations, evidence, witnesses } = verseRecords(selected, markers);
  const passages = sadiPassages();
  const { surah, from } = passages.find((p, i) => i > 0 && passages[i - 1].surah === p.surah && passages[i - 1].to >= p.from)!;
  const split = passages.filter(p => p.surah === surah && p.from <= from && p.to >= from);
  for (const payload of split.toReversed()) {
    witnesses!.push({ id: keyOf('canonical', payload.id), hash: digest(canonical(payload)), payload });
  }

  const dir = mkdtempSync(join(tmpdir(), 'phone-quran-'));
  try {
    await sqliteWriter.write(dir, { schema: 1, target: 'preview', projection: 'books', witnesses, mushaf: { ...edition, pages } }, 'test', [
      { kind: 'entities', records: entities }, { kind: 'relations', records: relations }, { kind: 'evidence', records: evidence },
    ]);
    const db = new DatabaseSync(join(dir, 'content.sqlite'));
    try {
      const phone = nodeGraphDb(db);
      const quran = quranReader(phone);
      const n = verse.start.page;
      const printed = mushafPages()[n - 1];
      expect(await quran.page(n)).toEqual(printed);
      expect((await quran.pages())[n - 1]).toEqual(printed);
      expect(await quran.pageOf(verse.address)).toBe(n);
      expect(await quran.ayah(verse.address)).toEqual(verse);
      expect(await quran.readings(verse.address)).toEqual(readings);
      expect(await quran.addresses()).toEqual(selected.map(v => v.address));
      expect((await quran.verses()).map(v => v.address)).toEqual(selected.map(v => v.address));
      expect(await tafsirReader(phone)(surah, from)).toEqual(split);
      expect(await allTafsir(phone)).toEqual(split);
      db.prepare('DELETE FROM ayah WHERE address = ?').run(verse.address);
      await expect(quran.page(n)).rejects.toThrow('Invalid mushaf run ' + verse.address);
    } finally {
      db.close();
    }
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}, 60000);
