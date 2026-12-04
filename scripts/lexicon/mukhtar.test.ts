import { describe, expect, it } from 'vitest';
import { headingOf, headingsOf, pointsAt, readMukhtar } from './mukhtar';

const page = (text: string, printed = 33) => ({ text, page: printed, vol: '1' });
const HAMZA = page('<span data-type="title" id=toc-2>حَرْفُ الْهَمْزَةِ</span>\nالْأَلِفُ حَرْفُ هِجَاءٍ', 11);
const read = (...pages: ReturnType<typeof page>[]) => readMukhtar([HAMZA, ...pages]).slice(1).map(([key, from, to, , text]) => ({ key, from, to, text }));

describe("reading Mukhtar al-Sihah's entries", () => {
  it("starts at «حرف الهمزة», so the title page and the author's preface are not entries", () => {
    const entries = readMukhtar([page('ـ[مختار الصحاح]ـ', 0), page('خُطْبَةُ الْمُؤَلِّفِ', 7), HAMZA]);
    expect(entries.map(entry => entry[4])).toEqual(['حَرْفُ الْهَمْزَةِ\nالْأَلِفُ حَرْفُ هِجَاءٍ']);
  });

  it("keeps the edition's words and drops only the host's tags, and joins a heading the host split in two", () => {
    expect(read(page('<span data-type="title" id=toc-25>أب ه</span>ـ: (الْأُبَّهَةُ) الْعَظَمَةُ'))).toEqual([{ key: 'ءبه', from: 33, to: 33, text: 'أب هـ: (الْأُبَّهَةُ) الْعَظَمَةُ' }]);
  });

  it("drops the host's printed-page mark and its line break, and the entry cites both printed pages", () => {
    expect(read(page('ج ود: وَ(أَجَادَ)\n⦗٦٤⦘ النَّقْدَ', 63))).toEqual([{ key: 'جود', from: 63, to: 64, text: 'ج ود: وَ(أَجَادَ) النَّقْدَ' }]);
  });

  it('opens an entry at a heading line the host did not mark, and keeps a pointer line before it as its own unkeyed entry', () => {
    expect(read(page('عُلْوَانٌ فِي ع ل ن وَفِي ع ل ا.\n\nع ل ا: عَلَا فِي الْمَكَانِ')).map(({ key, text }) => [key, text]))
      .toEqual([['', 'عُلْوَانٌ فِي ع ل ن وَفِي ع ل ا.'], ['علا', 'ع ل ا: عَلَا فِي الْمَكَانِ']]);
  });

  it("opens an entry at a heading behind the editor's bracket, so كيد is not left inside كيت", () => {
    expect(read(page('ك ي ت: (التَّكْيِيتُ) تَيْسِيرُ الْجَهَازِ.\n[كيد] ك ي د: (الْكَيْدُ) الْمَكْرُ')).map(entry => entry.key)).toEqual(['كيت', 'كيد']);
  });

  it('gives no root to a heading line with nothing after it, so the entry that follows owns the root alone', () => {
    expect(read(page('أج ج.\nأج ج: (الْأَجِيجُ) تَلَهُّبُ النَّارِ')).map(entry => entry.key)).toEqual(['', 'ءجج']);
  });

  it('mends a word or bracket the host split across two of its pages', () => {
    expect(read(page('أَمَانٍ فِي م ن ا.\n\n- (ال', 21), page('ْأَمْتُ) الْمَكَانُ الْمُرْتَفِعُ.', 21)).map(entry => entry.text))
      .toEqual(['أَمَانٍ فِي م ن ا.', '- (الْأَمْتُ) الْمَكَانُ الْمُرْتَفِعُ.']);
    expect(read(page('ع ن د ل: مَوْضِعُهُ فِي [', 219), page('ع ن د ل ب] وَقَدْ ذَكَرَهُ فِيهِ.', 219)).map(entry => entry.text))
      .toEqual(['ع ن د ل: مَوْضِعُهُ فِي [ع ن د ل ب] وَقَدْ ذَكَرَهُ فِيهِ.']);
    expect(read(page('أث م: (الْإِثْمُ) الذَّنْبُ.\nأُجَاجٌ فِي', 13), page('أج ج.\nأج ج: (الْأَجِيجُ) تَلَهُّبُ النَّارِ', 13)).map(entry => [entry.key, entry.text]))
      .toEqual([['ءثم', 'أث م: (الْإِثْمُ) الذَّنْبُ.\nأُجَاجٌ فِي أج ج.'], ['ءجج', 'أج ج: (الْأَجِيجُ) تَلَهُّبُ النَّارِ']]);
  });

  it('reads a vowelled word before a colon, or a pointer line, as text, but a spaced heading with a stray vowel as a heading', () => {
    expect(headingOf('دَوَاءٌ: فِي د و ا')).toBeNull();
    expect(headingOf('فِي أر خ.')).toBeNull();
    expect(headingOf('ض أَن: (الضَّأْنُ)')).toBe('ضءن');
    expect(headingOf('لَ غَ ب: (اللُّغُوبُ)')).toBe('لغب');
  });
});

describe('finding the entry for a Quran root', () => {
  const headings = new Map([['علا', [0]], ['قرا', [1]], ['قول', [2]], ['زلزل', [3]], ['جوب', [4]]]);
  it("finds a root whose last letter is weak under the edition's alif, as al-Razi files علو and قري", () => {
    expect(headingsOf('علو', headings)).toEqual([0]);
    expect(headingsOf('قري', headings)).toEqual([1]);
  });
  it('prefers the exact heading, and never swaps a middle waw for a ya, so جيب does not land on «ج و ب»', () => {
    expect(headingsOf('قول', headings)).toEqual([2]);
    expect(headingsOf('زلزل', headings)).toEqual([3]);
    expect(headingsOf('جيب', headings)).toEqual([]);
  });

  it("follows a cross-reference to the heading it names, both places of «فِي X وَفِي Y», and one written with a colon", () => {
    const headings = new Map([['ءوف', [4]], ['برء', [7]], ['برا', [8]], ['دوي', [9]]]);
    expect(pointsAt('آفَةٌ فِي أوف.', headings)).toEqual([4]);
    expect(pointsAt('بَرِيَّةٌ فِي ب ر أوَفِي ب ر ا.', headings)).toEqual([7, 8]);
    expect(pointsAt('دَوَاءٌ: فِي د وي.', headings)).toEqual([9]);
    expect(pointsAt('د و ي: (الدَّوَاءُ) مَا يُتَدَاوَى بِهِ', headings)).toEqual([]);
  });
});

