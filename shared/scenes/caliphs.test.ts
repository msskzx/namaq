import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { buildCaliphTexts } from '../../scripts/scenes/caliphScenes';
import { sahih } from '../../src/lib/knowledge/domains/hadith';
import { bookText } from '../bookText';
import corpus from '../quran/quranText/corpus';
import { CALIPH_TEXT_KEYS, CALIPH_TEXTS, CALIPHS, prophetColumn } from './caliphs';
import { caliphTimeline } from './caliphText';

const SHEETS = CALIPHS.flatMap(caliph => caliphTimeline(caliph).sheets);
const SIYAR = join(__dirname, '../../data/history/sources/siyar-alam-al-nubala-risalah');
const LAST_VOWEL = /[ً-ْٰ]+$/;
const stem = (word: string) => word.normalize('NFC').replace(/[^ء-ْٰ]/g, '').replace(LAST_VOWEL, '');

describe('the scenes of Abu Bakr, Uthman and Ali', () => {
  it('shows every report whole, word by word, after its whole printed isnad, and each report once', () => {
    const built = buildCaliphTexts();
    expect(SHEETS.map(sheet => sheet.page.text).sort()).toEqual([...CALIPH_TEXT_KEYS].sort());
    for (const sheet of SHEETS) {
      const key = sheet.page.text;
      expect(sheet.chunks.flatMap(chunk => chunk.words).map(word => bookText(word.words.text)).join(' '), key).toBe(built[key].text);
      expect(sheet.isnad && bookText(sheet.isnad.text), key).toBe(built[key].isnad);
      if (CALIPH_TEXTS[key].book !== 'siyar') expect(sheet.isnad, key).toBeDefined();
    }
  });

  it('titles each page with words the page quotes, and lights those same words in the report', () => {
    for (const { page, chunks } of SHEETS) {
      if (page.ayah) {
        expect(page.title).toBe(page.ayah.words);
        expect(corpus.ayat.find(ayah => ayah.key === page.ayah!.key)!.words.join(' '), page.text).toContain(page.ayah.words);
        continue;
      }
      const lit = chunks.flatMap(chunk => chunk.words).filter(word => word.lit).map(word => bookText(word.words.text));
      if (page.text === 'nurayn') expect(buildCaliphTexts().nurayn.text).toContain(page.title);
      else expect(lit.join(' ').normalize('NFC').replace(/[،."]/g, ''), page.title).toBe(page.title.replace('\n', ' ').normalize('NFC'));
    }
  });

  it('stops no hadith before its printed end', () => {
    const built = buildCaliphTexts();
    for (const key of CALIPH_TEXT_KEYS) {
      const { book, n } = CALIPH_TEXTS[key];
      if (book === 'siyar') continue;
      const printed = sahih(book, n).hadith.routes[0].text;
      const [, inside] = printed.split(/[«»]/);
      const words = book === 'bukhari' ? inside : printed.slice(printed.indexOf(built[key].isnad!) + built[key].isnad!.length);
      expect(built[key].text, key).toBe(words.trim());
    }
  });

  it('closes every quotation mark it opens', () => {
    for (const [key, { text }] of Object.entries(buildCaliphTexts())) {
      expect(text.split('"').length % 2, key).toBe(1);
      expect(text.split('«').length, key).toBe(text.split('»').length);
    }
  });

  it('gives every step one phrase, in order, with time to read it in the film', () => {
    for (const caliph of CALIPHS) {
      const { sheets, end, rests, seconds, names } = caliphTimeline(caliph);
      expect(seconds).toHaveLength(end + 1);
      expect(seconds.every(time => time > 0), caliph.key).toBe(true);
      let step = names.meets;
      for (const sheet of sheets) {
        expect(sheet.start).toBe(step + 1);
        for (const chunk of sheet.chunks) expect(rests).toContain(chunk.to);
        const steps = [...new Set(sheet.chunks.flatMap(chunk => chunk.words).map(word => word.at))];
        expect(steps).toEqual(Array.from({ length: sheet.end - sheet.start }, (_, i) => sheet.start + 1 + i));
        for (const at of Object.values(sheet.cue)) expect(steps).toContain(at);
        step = sheet.end;
      }
    }
  });

  it('vowels every ancestor as a cited Siyar page does, and joins the Prophet’s column ﷺ at the shared one', () => {
    for (const caliph of CALIPHS) {
      const pages = caliph.siyar.map(([volume, page]) => readFileSync(join(SIYAR, `v${volume}/${page}.md`), 'utf8'));
      const cited = new Set(pages.flatMap(page => page.split(/\s+/).map(stem)));
      expect(pages.some(page => page.includes('محمد بن عبد الله بن عبد المطلب')), caliph.key).toBe(true);
      const names = [caliph.name, ...caliph.nasab, ...prophetColumn(caliph).slice(1)].flatMap(name => name.split(' '));
      for (const word of names) expect(cited.has(stem(word)), `${caliph.key}: ${word}`).toBe(true);
      expect(prophetColumn(caliph).length, caliph.key).toBeGreaterThan(1);
      expect(caliph.name.startsWith(`${caliph.nasab[0]} `)).toBe(true);
    }
  });
});
