import { describe, expect, it } from 'vitest';
import { plainText } from '@shared/sahih';
import { textRuns } from '@shared/wholeWords';
import { bookText } from '@shared/bookText';
import { reportMatch } from '@shared/hadith/reportText';
import { bookDirectory } from './bookDirectory';
import { reportNow } from './graph/hadith';
import { babsFound, fortyFound, hadithFound, kitabsHolding, reportsInBook } from './hadithSearch';
import { sahihIndex } from './sahih';

describe('the search of the hadith books', () => {
  it('lists the best hadith first, whichever book it is in', async () => {
    expect((await hadithFound('جعل الله الرحمة')).hadith[0]).toEqual({ book: 'bukhari', n: 6000 });
    const { hadith, forty } = await hadithFound('الدين النصيحة');
    expect(hadith[0]).toEqual({ book: 'muslim', n: 55 });
    expect(forty[0].n).toBe(7);
  });

  it('opens the hadith of a typed number in each book that has it', async () => {
    for (const typed of ['5000', '٥٠٠٠']) expect(await hadithFound(typed)).toEqual({ hadith: [{ book: 'bukhari', n: 5000 }], babs: [], forty: [] });
    const { hadith, forty } = await hadithFound('7');
    expect(hadith.map(({ book }) => book)).toEqual(['bukhari', 'muslim']);
    expect(forty.map(({ n }) => n)).toEqual([7]);
    expect(await fortyFound('99')).toEqual([]);
  });

  it('gives a bab with the first hadith in it', async () => {
    const [first] = await babsFound('الحرة تحت العبد');
    const kitab = sahihIndex(first.book).kitabs.find(({ n }) => n === first.kitab)!;
    expect(plainText(kitab.babs[first.bab].title)).toBe('باب الحره تحت العبد');
    expect(first.n).toBe(5097);
  });

  it('lists a kitab whose name holds the words alone, and under any other kitab only the bab headings that hold them', async () => {
    const index = sahihIndex('bukhari');
    const found = await kitabsHolding('bukhari', 'الحيض');
    const named = index.kitabs.filter(({ title }) => plainText(title).includes('الحيض'));
    expect(named.map(({ n }) => found.get(n))).toEqual([[]]);
    const others = [...found].filter(([n]) => !named.some(kitab => kitab.n === n));
    expect(others.length).toBeGreaterThan(0);
    for (const [n, babs] of others) {
      expect(babs.length).toBeGreaterThan(0);
      for (const at of babs) expect(plainText(index.kitabs.find(kitab => kitab.n === n)!.babs[at].title)).toMatch(/حيض/);
    }
  });
});

it('opens a report number only in the requested collection', async () => {
  expect(await reportsInBook('bukhari', '٦٠١٨')).toEqual([{ book: 'bukhari', n: 6018 }]);
  expect(await reportsInBook('muslim', '6018')).toEqual([]);
  expect(await reportsInBook('bukhari', '٠')).toEqual([]);
});

it.each(['رعاء الشاء', 'بعض زيادة ونقصان أحرف'])('previews the printed matching words from the indexed route for %s', async query => {
  const hit = (await reportsInBook('muslim', query)).find(item => item.n === 8)!;
  const route = reportNow(bookDirectory().db, hit.book, hit.n)!.hadith.routes[hit.part ?? 0];
  const match = reportMatch(hit.book, hit.n, route, query)!;
  const preview = bookText(match.preview.text);
  const prefix = bookText(match.through.text);
  expect(route.text.endsWith(preview)).toBe(true);
  expect(route.text.startsWith(prefix)).toBe(true);
  expect(plainText(preview)).toContain(plainText(query));
  expect(match.lit.map(plainText)).toContain(plainText(query));
  expect(plainText(prefix).endsWith(plainText(query.split(' ')[0]))).toBe(true);
});

it('keeps the Quran quotation around the first revelation in the search preview', () => {
  const route = reportNow(bookDirectory().db, 'bukhari', 3)!.hadith.routes[0];
  const match = reportMatch('bukhari', 3, route, 'اقرأ باسم ربك')!;
  expect(bookText(match.preview.text).startsWith('﴿')).toBe(true);
  const inside = reportMatch('bukhari', 3, route, 'خلق الإنسان من علق')!;
  const [runs] = textRuns([bookText(inside.preview.text)], inside.quranOpen);
  expect(runs[0].quran).toBe(true);
  expect(plainText(runs[0].text)).toContain(plainText('خلق الإنسان من علق'));
  expect(runs[1].quran).toBe(false);
});
