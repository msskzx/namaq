import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import peopleData from '../data/tarajim/people.json';
import { KHALIFA_PERSONS, LATER, LATER_AT, nasab, PICTURE_LEAD, PROPHET_NASAB, RECORDING_START, SIYAR_PAGES, SPOKEN, TEN, UMAR_PAGES } from './umar';

describe('the Umar scene follows the recording', () => {
  it('plays every spoken word after the one before it, so no name shows before its turn', () => {
    SPOKEN.slice(1).forEach(([text, at], i) => expect(at, text).toBeGreaterThan(SPOKEN[i][1]));
    UMAR_PAGES.slice(1).forEach((page, i) => expect(page.from, page.name).toBe(UMAR_PAGES[i].to));
  });

  it('keeps a two-word name as one row (owner: «عَبْدِ العُزَّى», «عَبْدِ اللهِ»), from عُمَرُ to عَدْنَانَ, each after its «بن»', () => {
    const names = nasab();
    expect(names[0].text).toBe('عُمَرُ');
    expect(names.at(-1)!.text).toBe('عَدْنَانَ');
    expect(names.map(name => name.text)).toEqual(expect.arrayContaining(['عَبْدِ العُزَّى', 'عَبْدِ اللهِ']));
    for (const name of names.slice(1)) expect(name.son?.[1], name.text).toBeLessThan(name.at);
    expect(names.filter(name => name.accent).map(name => name.text), 'red means Umar alone (owner)').toEqual(['عُمَرُ']);
  });
});

const SIYAR = join(__dirname, '../../data/history/sources/siyar-alam-al-nubala-risalah');
const WITNESS_PAGES = SIYAR_PAGES.nasab.filter(([volume]) => volume > 3).map(([volume, page]) => `v${volume}/${page}`);
const MARKS = /[ً-ْٰ]/;
const bare = (word: string) => word.replace(new RegExp(MARKS.source, 'g'), '');
const stem = (word: string) => word.replace(/[^ء-ْٰ]/g, '').replace(new RegExp(`${MARKS.source}+$`), '');
const TEN_SLUGS: Record<string, string> = {
  'أبو بكر': 'abu-bakr-as-siddiq', 'عُمَرُ': 'umar-ibn-al-khattab', 'عثمان': 'uthman-ibn-affan', 'علي': 'ali-ibn-abi-talib', 'الزُّبَيْرُ': 'az-zubayr-ibn-al-awwam',
  'طَلْحَةُ': 'talhah-ibn-ubaydullah', 'عَبْدُ الرَّحْمَنِ': 'abdur-rahman-ibn-awf', 'أَبُو عُبَيْدَةَ': 'abu-ubaydah-ibn-al-jarrah', 'سَعْدُ بنُ أَبِي وَقَّاصٍ': 'saad-ibn-abi-waqqas', 'سَعِيْدُ بنُ زَيْدِ': 'saeed-ibn-zaid',
};

describe("the Umar scene's names carry al-Dhahabi's vowels or none (owner 2026-12-06, #1468)", () => {
  const witness = new Set(WITNESS_PAGES.flatMap(page => readFileSync(join(SIYAR, `${page}.md`), 'utf8').split(/\s+/).map(stem)));
  const people = new Map((peopleData as { slug: string; vowelled?: string }[]).map(person => [person.slug, person.vowelled]));

  it('vowels every name of both nasab columns as a cited Siyar page does', () => {
    const words = [...nasab().flatMap(name => name.text.split(' ')), ...PROPHET_NASAB.slice(1).flatMap(name => name.split(' '))];
    expect(words.length).toBeGreaterThan(0);
    for (const word of words) expect(witness.has(stem(word)), word).toBe(true);
  });

  it('gives each of the Ten and the خليفة page its own Siyar line\'s vowels, and none where that line has none', () => {
    const names = [...TEN.flat(), KHALIFA_PERSONS.abuBakr];
    for (const name of names) {
      const slug = TEN_SLUGS[name] ?? TEN_SLUGS[name.split(' ').slice(0, 2).join(' ')];
      expect(slug, name).toBeDefined();
      const vowelled = people.get(slug);
      if (vowelled) expect(vowelled.startsWith(name), `${name} ↔ ${vowelled}`).toBe(true);
      else if (name === nasab()[0].text) expect(witness.has(stem(name)), name).toBe(true);
      else expect(name, `${name}: his Siyar line has no vowels, so neither does the scene`).toBe(bare(name));
    }
  });
});

describe("the Umar scene's grades are the book's", () => {
  it('says al-Albani graded Tirmidhi 3748 sahih only because the stored page\'s notes, where the edition prints his grade, say «صحيح»', () => {
    const tirmidhi = join(__dirname, '../../data/history/sources/sunan-al-tirmidhi-shakir');
    const source = JSON.parse(readFileSync(join(tirmidhi, 'source.json'), 'utf8')) as { notes: string };
    expect(source.notes).toContain("al-Albani's grading");
    expect(readFileSync(join(tirmidhi, 'v5/648.md'), 'utf8')).toContain('٣٧٤٨ - ');
    expect(readFileSync(join(tirmidhi, 'v5/648.notes.md'), 'utf8').trim()).toBe('صحيح');
    expect(LATER.find(page => page.key === 'ashara')!.ref).toBe('سنن الترمذي ٣٧٤٨، وصححه الألباني');
  });
});

describe('the Umar film shows each word before the voice says it (owner 2026-12-17: see, then hear)', () => {
  const heard = [...SPOKEN.map(([, at]) => at), ...LATER_AT.flat()].sort((a, b) => a - b);
  it("starts no word's reveal before the film's first frame, except the first word, which deliberately starts 0.2 s before frame 0", () => {
    for (const at of heard.slice(1)) expect(at - PICTURE_LEAD).toBeGreaterThanOrEqual(RECORDING_START);
  });
});
