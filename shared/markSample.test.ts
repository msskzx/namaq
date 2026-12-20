import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { markSampleKinds } from './markSample';
import { MARK_SAMPLE } from './viewPreview';

type HafsAyah = { sora: number; aya_no: number; aya_text: string };
const hafs = JSON.parse(readFileSync('data/quran/hafsData_v18.json', 'utf8')) as HafsAyah[];
const wordsOf = (key: string) => {
  const [surah, ayah] = key.split(':').map(Number);
  return hafs.find(row => row.sora === surah && row.aya_no === ayah)!.aya_text.replace(/\u00a0[٠-٩]+$/, '').split(' ');
};

describe('the settings colour sample shows coloured words inside one ayah, never loose words (owner, 2026-12-20)', () => {
  it('quotes both ayat word for word from the KFGQPC text', () => {
    expect(MARK_SAMPLE.words).toEqual(wordsOf(MARK_SAMPLE.key));
    expect(MARK_SAMPLE.sister.words).toEqual(wordsOf(MARK_SAMPLE.sister.key));
  });

  it('colours each word by the same rule the cards use, so it shows a same word and a changed word in one ayah', () => {
    expect(markSampleKinds()).toEqual([undefined, 'written', 'exact', 'exact', 'exact', undefined, undefined]);
  });
});
