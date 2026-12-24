import { describe, expect, it } from 'vitest';
import { plainText } from '@shared/sahih';
import { babsFound, fortyFound, hadithFound, kitabsHolding } from './hadithSearch';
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
