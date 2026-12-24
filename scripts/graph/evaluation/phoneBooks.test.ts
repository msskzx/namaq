import { evidenceSchema } from '../writers/evidence';
import { rajabFeedPassages } from '../../../shared/hadith';
import { rajabItem } from '../../../shared/feedItems';
import { graphHadithScenes } from '../../../mobile/src/lib/graph/hadithScenes';
import { SCENE_HADITH_BY_ID } from '../../../shared/quran/scenes/rahman';
import { CALIPH_TEXT_KEYS } from '../../../shared/scenes/caliphs';
import { buildCaliphTexts } from '../../scenes/caliphScenes';
import { UMAR_TEXTS, type UmarTextKey } from '../../../shared/scenes/umar';
import { builtHadith } from '../../quran/rahmanScene';
import { buildUmarTexts } from '../../scenes/umarScene';
import { DatabaseSync } from 'node:sqlite';
import { expect, it } from 'vitest';
import { graphRajabFeed, graphForty, graphHadithUnit, graphHadithUnits } from '../../../mobile/src/lib/graph/hadithSelections';
import { graphHadith } from '../../../mobile/src/lib/graph/hadith';
import { LATER_BOOKS, phoneHadith } from '../../../mobile/src/lib/later';
import { sahihVolume } from '../../../src/lib/knowledge/domains/hadith';
import { keyOf } from '../../../src/lib/knowledge/evidence';
import { appHadith } from '../../../src/lib/model/appHadith';
import { appForty, buildForty } from '../../hadith/buildForty';
import { writeHadith } from '../../app/hadith';
import { sahihSchema } from '../writers/sahih';
import { nodeGraphDb } from '../nodeGraphDb';

it('reads the printed Forty selections, grades and Jibril scenes from the numbered Sahih routes and authored books', async () => {
  const db = new DatabaseSync(':memory:');
  try {
    db.exec(sahihSchema + evidenceSchema);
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
    const collection = await forty.collection();
    expect(collection).toEqual(entries.filter(e => !e.source));
    const feed = graphRajabFeed(reader);
    const expected = rajabFeedPassages(built.ibnRajab, collection);
    expect(expected.length).toBeGreaterThan(0);
    const ids = feed.ids();
    expect(ids).toEqual(expected.map(({ chapter, passage }) => rajabItem(chapter.n, chapter.paragraphs.indexOf(passage[0]))));
    expected.forEach(({ chapter, passage }, i) => expect(feed.passage(ids[i])).toEqual({ ...chapter, paragraphs: passage }));
    const scenes = graphHadithScenes(reader, collection);
    for (const [id, scene] of Object.entries(SCENE_HADITH_BY_ID)) expect(scenes.rahman(id)).toEqual(builtHadith(scene));
    const printed = buildUmarTexts();
    for (const key of Object.keys(UMAR_TEXTS) as UmarTextKey[]) expect(scenes.umar(key)).toMatchObject(printed[key]);
    const caliphs = buildCaliphTexts();
    for (const key of CALIPH_TEXT_KEYS) expect(scenes.caliph(key)).toMatchObject(caliphs[key]);
    const all = appHadith();
    const { units, size } = phoneHadith(all);
    expect(await graphHadithUnits(reader)).toEqual(units.map(unit => ({ ...unit, size })));
    const linked = await forty.citations();
    for (const entry of entries) {
      for (const record of entry.records) {
        if (record.book !== 'bukhari' && record.book !== 'muslim') continue;
        const links = await forty.forReport(record.book, record.number);
        expect(linked).toContainEqual({ book: record.book, n: record.number });
        expect(links.some(link => link.n === entry.n)).toBe(!entry.source);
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

it('leave no hadith unit of a later book, and no link or quote into one, on the phone', () => {
  const shared = appHadith();
  for (const book of LATER_BOOKS) expect(shared.units.some(unit => unit.book === book), book).toBe(true);
  const phone = phoneHadith(shared);
  const ids = new Set(phone.units.map(unit => unit.id));
  for (const unit of phone.units) {
    expect(LATER_BOOKS, unit.id).not.toContain(unit.book);
    for (const item of [...unit.explains, ...unit.explainedBy, ...unit.sameEvent]) expect(ids.has(item.unit), unit.id).toBe(true);
    for (const item of unit.sameEvent) expect(LATER_BOOKS, unit.id).not.toContain(item.source);
  }
});
