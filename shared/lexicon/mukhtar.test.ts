import { describe, expect, it } from 'vitest';
import { bookText } from '../bookText';
import { headingLetters, isChapter, mukhtarEntry, mukhtarHeading, mukhtarHead, mukhtarLetters, mukhtarOfRoot, mukhtarPointsAt, mukhtarRootOf, mukhtarSearch, mukhtarSize } from './mukhtar';

const findAt = (start: string) => [...Array(mukhtarSize()).keys()].find(at => mukhtarEntry(at).entry.raw.startsWith(start))!;
const key = (at: number) => mukhtarEntry(at).entry.heading;

describe('Mukhtar al-Sihah reader', () => {
  it("cuts a root entry's list row at the colon after its heading", () => {
    const kataba = mukhtarOfRoot('كتب')!.at;
    expect(bookText(mukhtarHead(kataba).text)).toBe('ك ت ب');
    expect(mukhtarHead(kataba).cut).toBe(true);
  });

  it("shows a short cross-reference whole, and follows it to the entry it names", () => {
    const afa = findAt('آفَةٌ فِي أوف.');
    expect(bookText(mukhtarHead(afa).text)).toBe('آفَةٌ فِي أوف.');
    expect(mukhtarHead(afa).cut).toBeUndefined();
    expect(mukhtarPointsAt(afa).map(key)).toEqual(['ءوف']);
  });

  it('follows both places of a cross-reference that names two, even where the host dropped the space before «وَفِي»', () => {
    const bariyya = findAt('بَرِيَّةٌ فِي');
    expect(mukhtarPointsAt(bariyya).map(key)).toEqual(['برء', 'برا']);
  });

  it('opens each letter of the alphabet once, in order, and leaves no entry out', () => {
    const letters = mukhtarLetters();
    expect(letters.map(({ letter }) => letter[0]).join('')).toBe('أبتثجحخدذرزسشصضطظعغفقكلمنهوي');
    expect(letters.map(({ from }) => from)).toEqual([0, ...letters.slice(0, -1).map(({ to }) => to)]);
    expect(letters.at(-1)!.to).toBe(mukhtarSize());
  });

  it('follows nothing from an entry that explains a word', () => {
    expect(mukhtarPointsAt(mukhtarOfRoot('كتب')!.at)).toEqual([]);
  });

  it("knows the book's own chapter openings", () => {
    expect(isChapter(findAt('بَابُ الْبَاءِ'))).toBe(true);
    expect(isChapter(mukhtarOfRoot('كتب')!.at)).toBe(false);
  });

  it('finds a root typed with or without spaces first, then the entries that hold the word, with hamza and vowels folded', () => {
    const kataba = mukhtarOfRoot('كتب')!.at;
    expect(mukhtarSearch('ك ت ب')).toEqual([kataba]);
    const [first, ...others] = mukhtarSearch('كتب');
    expect(first).toBe(kataba);
    expect(others.length).toBeGreaterThan(0);
    for (const at of others) expect(mukhtarEntry(at).entry.raw.replace(/[ً-ْ]/g, '')).toContain('كتب');
    expect(mukhtarSearch('آفة')[0]).toBe(findAt('آفَةٌ فِي أوف.'));
    expect(mukhtarSearch('الامت')).toContain(mukhtarOfRoot('امت')!.at);
  });

  it('lists the whole book, in its order, when nothing is typed', () => {
    expect(mukhtarSearch('  ')).toEqual([...Array(mukhtarSize()).keys()]);
  });

  it('names the Quran roots an entry explains', () => {
    expect(mukhtarRootOf(mukhtarOfRoot('كتب')!.at)).toContain('كتب');
  });

  it('splits every heading into its letters, also where the book writes no space after a letter that does not join («أب ب» is أ ب ب, «هـ» one letter)', () => {
    const headings = Array.from({ length: mukhtarSize() }, (_, at) => mukhtarHeading(at)).filter((heading): heading is string => !!heading);
    expect(headings).toContain('أب ب');
    for (const heading of headings) {
      const letters = headingLetters(heading);
      expect(letters.join(''), heading).toBe(heading.replace(/\s+/g, ''));
      for (const letter of letters) expect(letter, heading).toMatch(/^[ء-ي]ـ?$/);
    }
    expect(headingLetters('أب ب')).toEqual(['أ', 'ب', 'ب']);
    expect(headingLetters('أ ل هـ')).toEqual(['أ', 'ل', 'هـ']);
  });
});
