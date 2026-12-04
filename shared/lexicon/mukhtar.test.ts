import { describe, expect, it } from 'vitest';
import { bookText } from '../bookText';
import { isChapter, mukhtarEntry, mukhtarHead, mukhtarOfRoot, mukhtarPointsAt, mukhtarRootOf, mukhtarSearch, mukhtarSize } from './mukhtar';

const findAt = (start: string) => [...Array(mukhtarSize()).keys()].find(at => mukhtarEntry(at).entry[4].startsWith(start))!;
const key = (at: number) => mukhtarEntry(at).entry[0];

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
    for (const at of others) expect(mukhtarEntry(at).entry[4].replace(/[ً-ْ]/g, '')).toContain('كتب');
    expect(mukhtarSearch('آفة')[0]).toBe(findAt('آفَةٌ فِي أوف.'));
    expect(mukhtarSearch('الامت')).toContain(mukhtarOfRoot('امت')!.at);
  });

  it('lists the whole book, in its order, when nothing is typed', () => {
    expect(mukhtarSearch('  ')).toEqual([...Array(mukhtarSize()).keys()]);
  });

  it('names the Quran roots an entry explains', () => {
    expect(mukhtarRootOf(mukhtarOfRoot('كتب')!.at)).toContain('كتب');
  });
});
