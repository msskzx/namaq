import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { buildCaliphTexts } from '../../scripts/scenes/caliphScenes';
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
      if (page.text === 'nurayn') expect(readFileSync(join(SIYAR, 'v3/149.md'), 'utf8')).toContain(page.title);
      else expect(lit.join(' ').normalize('NFC').replace(/[،."]/g, ''), page.title).toBe(page.title.replace('\n', ' ').normalize('NFC'));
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
      const cited = new Set(caliph.siyar.flatMap(([volume, page]) => readFileSync(join(SIYAR, `v${volume}/${page}.md`), 'utf8').split(/\s+/).map(stem)));
      const names = [caliph.name, ...caliph.nasab, ...prophetColumn(caliph).slice(1)].flatMap(name => name.split(' '));
      for (const word of names) expect(cited.has(stem(word)), `${caliph.key}: ${word}`).toBe(true);
      expect(prophetColumn(caliph).length, caliph.key).toBeGreaterThan(1);
      expect(caliph.name.startsWith(`${caliph.nasab[0]} `)).toBe(true);
    }
  });
});
