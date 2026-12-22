import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import surahs from '../data/quran/surahs.json';
import { TAFSIR_SADI_VERSION, tafsirRuns, tafsirSadiCredit, tafsirSadiPage } from './tafsirSadi';
import { sadiQuotesWhole, tafsirSadiDataVersion, tafsirSadiOf } from './tafsirSadiData';
import type { MushafPage } from './readerPage';

const keys = surahs.flatMap(s => Array.from({ length: s.numberOfAyat }, (_, i) => `${s.number}:${i + 1}`));
const text = (key: string) => tafsirSadiOf(key)!.text;

describe('tafsirSadiOf', () => {
  it('has a passage for every one of the 6,236 ayat, inside its own surah and around the ayah', () => {
    expect(keys).toHaveLength(6236);
    for (const key of keys) {
      const passage = tafsirSadiOf(key);
      const [surah, ayah] = key.split(':').map(Number);
      expect(passage, key).not.toBeNull();
      expect(passage!.surah).toBe(surah);
      expect(ayah).toBeGreaterThanOrEqual(passage!.from);
      expect(ayah).toBeLessThanOrEqual(passage!.to);
      expect(passage!.text.length, key).toBeGreaterThan(20);
    }
    expect(tafsirSadiOf('115:1')).toBeNull();
  });

  it('follows the book’s own passages, not the dump’s pages', () => {
    expect(tafsirSadiOf('1:3')).toEqual(tafsirSadiOf('1:7'));
    expect(tafsirSadiOf('1:1')).toMatchObject({ from: 1, to: 7, pages: [39, 39] });
    expect(tafsirSadiOf('2:11')).toMatchObject({ from: 11, to: 12 });
    expect(text('2:11')).toMatch(/^﴿وَإِذَا قِيلَ لَهُمْ لا تُفْسِدُوا/);
    expect(tafsirSadiOf('2:67')).toMatchObject({ from: 67, to: 74 });
    expect(tafsirSadiOf('5:109')).toMatchObject({ from: 109, to: 110 });
    expect(tafsirSadiOf('2:121')).toMatchObject({ from: 120, to: 123 });
    expect(tafsirSadiOf('28:35')).toMatchObject({ from: 30, to: 51 });
    expect(tafsirSadiOf('28:1')).toMatchObject({ from: 1, to: 29 });
    expect(tafsirSadiOf('2:219')).toMatchObject({ from: 219, to: 220 });
    expect(text('2:219')).toContain('الخمر');
    expect(text('2:219')).toContain('مَاذَا يُنْفِقُونَ');
    expect(tafsirSadiOf('2:220')).toMatchObject({ from: 219, to: 220, pages: [98, 99] });
    expect(text('2:220')).toMatch(/^﴿وَيَسْأَلُونَكَ مَاذَا يُنْفِقُونَ/);
    expect(text('2:220').split('\n')[0]).toMatch(/ \* \S+ \S+ \S+﴾\.$/);
    expect(text('2:220')).toContain('لكي تتفكروا في الدنيا وسرعة انقضائها');
    expect(text('2:220')).toContain('﴿وَيَسْأَلُونَكَ عَنِ الْيَتَامَى');
    expect(text('2:220')).not.toContain('الخمر');
    expect(tafsirSadiOf('2:221')).toMatchObject({ from: 221, to: 221 });
    expect(tafsirSadiOf('30:16')).toMatchObject({ from: 11, to: 16 });
    expect(tafsirSadiOf('38:49')).toMatchObject({ from: 48, to: 54 });
    expect(tafsirSadiOf('18:34')).toMatchObject({ from: 32 });
    expect(tafsirSadiOf('4:30')).toMatchObject({ from: 30 });
    expect(tafsirSadiOf('72:2')).toMatchObject({ from: 2, to: 4 });
  });

  it('keeps the next surah’s heading, the book’s introductions and appendices out', () => {
    expect(text('1:1')).not.toContain('البقرة');
    expect(text('105:1')).not.toContain('لإيلاف');
    expect(text('40:85')).toMatch(/فله الشكر والثناء$/);
    const nas = tafsirSadiOf('114:1')!;
    expect(nas.pages).toEqual([937, 937]);
    expect(nas.text).not.toMatch(/مقدمة|ملحق|أصول وكليات/);
    for (const key of keys) expect(text(key), key).not.toMatch(/(?:^|\n)تفسير سورة [^\n]*$|المجلد \S+ من/);
    expect(text('3:128')).toMatch(/والحمد لله رب العالمين\.$/);
  });

  it('has no footnote marks, page or range markers, or HTML, and no passage cut short', () => {
    for (const key of keys) expect(text(key), key).not.toMatch(/[^\n]\([٠-٩]+\)|-\[[٠-٩]+\]-|⦗|<[a-z/]|[{﴿]\s*[٠-٩]|\[…\]/);
    expect(text('3:96')).toContain('وهل بعد الطواف تداني\nوألثم منه الركن');
    expect(text('3:96')).toMatch(/انتهى كلامه رحمه الله تعالى\.$/);
    expect(tafsirSadiOf('3:96')).toMatchObject({ pages: [138, 141] });
    expect(text('12:110')).toMatch(/تم تفسير سورة يوسف وأبيه وإخوته عليهم الصلاة والسلام، والحمد لله رب العالمين\.$/);
    expect(text('48:29')).toMatch(/وهذا آخر تفسير سورة الفتح ولله الحمد والمنة$/);
    expect(text('48:29')).not.toContain('بقلم');
    expect(text('27:1')).toContain('السفسطة.\n﴿');
    expect(text('7:103')).toMatch(/ذنوبهم\.\s+وقال موسى/);
  });

  it('was built from the version the credit names', () => {
    expect(tafsirSadiDataVersion()).toBe(TAFSIR_SADI_VERSION);
  });
});

describe('tafsirRuns', () => {
  it('sets the Quran quotes apart from the prose', () => {
    expect(tafsirRuns('﴿الْحَمْدُ لِلَّهِ﴾ هو الثناء، ﴿رَبِّ﴾')).toEqual([
      { text: '﴿الْحَمْدُ لِلَّهِ﴾', quran: true }, { text: ' هو الثناء، ', quran: false }, { text: '﴿رَبِّ﴾', quran: true },
    ]);
  });

  it('draws a quote left open at the end of the text as Quran to its end', () => {
    expect(tafsirRuns('قوله تعالى: ﴿فَقَاتِلُوا')).toEqual([{ text: 'قوله تعالى: ', quran: false }, { text: '﴿فَقَاتِلُوا', quran: true }]);
  });

  it('draws a text that opens inside a quote as Quran up to its closing bracket, or whole when it does not close', () => {
    expect(tafsirRuns('فِي سَبِيلِ اللَّهِ﴾ أي لإعلاء دينه', true)).toEqual([{ text: 'فِي سَبِيلِ اللَّهِ﴾', quran: true }, { text: ' أي لإعلاء دينه', quran: false }]);
    expect(tafsirRuns('فِي سَبِيلِ اللَّهِ', true)).toEqual([{ text: 'فِي سَبِيلِ اللَّهِ', quran: true }]);
  });
});

it('links a passage to its page on Quranpedia and credits the page, Quranpedia and the dump version', () => {
  expect(tafsirSadiPage(tafsirSadiOf('105:3')!)).toBe('https://quranpedia.net/book/3/1/934');
  expect(tafsirSadiCredit(tafsirSadiOf('1:1')!)).toBe('تيسير الكريم الرحمن للسعدي، ص ٣٩ · الموسوعة القرآنية، إصدار ٢٠٢٦-٠٨-١٠');
});

describe('sadiQuotesWhole: the home tafsir card shows al-Sa\'di\'s words alone when he quotes the ayah whole (owner, 2026-12-06)', () => {
  const mushaf = Array.from({ length: 604 }, (_, i): MushafPage => JSON.parse(readFileSync(join(__dirname, '../data/quran/mushaf', `${i + 1}.json`), 'utf8')));
  const words = new Map<string, string[]>();
  let surah = 0;
  let pending: string[] = [];
  for (const page of mushaf) for (const item of page.items) {
    if ('surah' in item) { surah = item.surah; pending = []; }
    if ('line' in item) for (const token of item.line) {
      if (typeof token === 'number') { words.set(`${surah}:${token}`, pending); pending = []; } else if (token !== '۞') pending.push(token);
    }
  }
  const whole = (key: string) => sadiQuotesWhole(key, words.get(key)!);
  const bare = (key: string) => text(key).replace(/\p{M}/gu, '');

  it('finds the ayah whole in his quote across his common spelling and the mushaf\'s Uthmani one (الصلاة/ٱلصَّلَوٰةَ, الليل/ٱلَّيۡلَ, أمن/أَمَّن), and in a quote that opens with a lead-in or the basmala', () => {
    expect(whole('4:104')).toBe(true);
    expect(whole('25:47')).toBe(true);
    expect(whole('27:59')).toBe(true);
    expect(bare('2:28')).toMatch(/^ثم قال تعالى: ﴿/);
    expect(whole('2:28')).toBe(true);
    expect(bare('4:1')).toMatch(/^﴿بسم الله الرحمن الرحيم يا أيها الناس/);
    expect(whole('4:1')).toBe(true);
  });

  it('does not count a quote of part of the ayah', () => {
    expect(bare('2:37')).toMatch(/^﴿فتلقى آدم﴾/);
    expect(whole('2:37')).toBe(false);
    expect(bare('7:39')).toMatch(/^﴿وقالت أولاهم لأخراهم﴾/);
    expect(whole('7:39')).toBe(false);
  });
});
