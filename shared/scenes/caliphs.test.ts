import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { buildCaliphTexts } from '../../scripts/scenes/caliphScenes';
import { sahih } from '../../src/lib/knowledge/domains/hadith';
import { bookText } from '../bookText';
import { bareHadith } from '../hadith';
import { allPeople } from '../peopleDirectory';
import corpus from '../quran/quranText/corpus';
import { CALIPH_TEXT_KEYS, CALIPH_TEXTS, CALIPHS, prophetColumn } from './caliphs';
import { caliphTimeline } from './caliphText';
import { nasab, PROPHET_NASAB, SIYAR_PAGES, SPOKEN, TEN, UMAR_PAGES, UMAR_TEXTS, type UmarText, type UmarTextKey } from './umar';
import { umarIsnad, umarTextWords } from './umarText';

const SHEETS = CALIPHS.flatMap(caliph => caliphTimeline(caliph).sheets);
const SIYAR = join(__dirname, '../../data/history/sources/siyar-alam-al-nubala-risalah');
const LAST_VOWEL = /[ً-ْٰ]+$/;
const plain = (text: string) => text.replace(/[«»]/g, ' ').replace(/\s+/g, ' ').trim();
const stem = (word: string) => word.normalize('NFC').replace(/[^ء-ْٰ]/g, '').replace(LAST_VOWEL, '');
const siyarPage = ([volume, page]: readonly [number, number | string]) => readFileSync(join(SIYAR, `v${volume}/${page}.md`), 'utf8');

const printed = (book: 'bukhari' | 'muslim', n: number) => {
  const { text } = sahih(book, n).hadith.routes[0];
  return plain((book === 'bukhari' ? text.slice(0, text.lastIndexOf('»')) : text).replace(/^[٠-٩]+ - /, ''));
};

describe('the scenes of the four caliphs', () => {
  it('shows every report whole and in order after its whole printed isnad', () => {
    const built = buildCaliphTexts();
    expect(SHEETS.map(sheet => sheet.page.text).sort()).toEqual([...CALIPH_TEXT_KEYS].sort());
    for (const { page, chunks, isnad } of SHEETS) {
      const { book, n } = CALIPH_TEXTS[page.text];
      const shown = chunks.flatMap(chunk => chunk.words).map(word => bookText(word.words.text)).join(' ');
      expect(shown, page.text).toBe(built[page.text].text.replace(/ +/g, ' '));
      expect(shown.split('«').length, page.text).toBe(shown.split('»').length);
      if (book !== 'siyar') expect(plain(`${bookText(isnad!.text)} ${shown}`), page.text).toBe(printed(book, n));
    }
    for (const [key, { book, n }] of Object.entries(UMAR_TEXTS) as [UmarTextKey, UmarText][]) {
      if (book !== 'bukhari') continue;
      const shown = umarTextWords(key).map(word => bookText(word.words.text)).join(' ');
      expect(plain(`${bookText(umarIsnad(key)!.text)} ${shown}`), key).toBe(printed(book, n));
    }
  });

  it('titles each page with words the page quotes', () => {
    for (const { page, chunks } of SHEETS) {
      const quoted = page.ayah ? corpus.ayat.find(ayah => ayah.key === page.ayah!.key)!.words.join(' ') : chunks.flatMap(chunk => chunk.words).map(word => bookText(word.words.text)).join(' ');
      expect(quoted.normalize('NFC').replace(/[،."]/g, ''), page.text).toContain(page.title.replace('\n', ' ').normalize('NFC'));
    }
  });

  it('gives every step one phrase, in order, and every spoken word its turn', () => {
    for (const caliph of CALIPHS) {
      const { sheets, end, seconds, names } = caliphTimeline(caliph);
      expect(seconds.filter(time => time > 0), caliph.key).toHaveLength(end + 1);
      const steps = sheets.flatMap(sheet => [sheet.start, ...new Set(sheet.chunks.flatMap(chunk => chunk.words).map(word => word.at))]);
      expect(steps, caliph.key).toEqual(Array.from({ length: end - names.meets }, (_, i) => names.meets + 1 + i));
    }
    SPOKEN.slice(1).forEach(([text, at], i) => expect(at, text).toBeGreaterThan(SPOKEN[i][1]));
    UMAR_PAGES.slice(1).forEach((page, i) => expect(page.from, page.name).toBe(UMAR_PAGES[i].to));
  });

  it('vowels every name as al-Dhahabi does, or not at all', () => {
    const lineages = [
      ...CALIPHS.map(caliph => ({ pages: caliph.siyar, names: [caliph.name, ...caliph.nasab, ...prophetColumn(caliph).slice(1)] })),
      { pages: SIYAR_PAGES.nasab, names: [...nasab().map(name => name.text), ...PROPHET_NASAB.slice(1)] },
    ];
    for (const { pages, names } of lineages) {
      const cited = new Set(pages.flatMap(page => siyarPage(page).split(/\s+/).map(stem)));
      for (const word of names.flatMap(name => name.split(' '))) expect(cited.has(stem(word)), word).toBe(true);
    }
    const known = [...allPeople().flatMap(person => person.vowelled ?? []), nasab()[0].text];
    for (const name of TEN.flat()) expect(name === bareHadith(name) || known.some(line => line.startsWith(name)), name).toBe(true);
  });
});
