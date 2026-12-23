import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { loadCatalog } from '@/lib/catalog/loadCatalog';
import { catalogSelections } from '@/lib/model/checkInputs';
import { checkCatalog } from '@/lib/catalog/catalogCheck';
import { ANCHORED, hadithText, type SahihBook } from '@/lib/catalog/sahihText';
import { sahihVolume } from '@/lib/knowledge/domains/hadith';

// Rules every person, battle, event and ordering must keep, checked over the whole catalog
// rather than one subject at a time.

const catalog = await loadCatalog();

describe('the whole catalog', () => {
  // One hadith text (owner, 2026-11-24): data/hadith/sahih holds a Sahih hadith's words, and a catalog file names only
  // where they are, sahih('bukhari', 3854, 161, 346). Five words in a row from a hadith the file cites, in any string,
  // fail; a few words (a speaker's name, «رسول الله ﷺ») do not. Notes in comments are not the story's text.
  it('copies no words of a Sahih hadith it cites', () => {
    const BOOK: Record<string, SahihBook> = { 'sahih-al-bukhari': 'bukhari', 'sahih-muslim': 'muslim' };
    const RUN = 5;
    const runs = (text: string) => {
      const words = text.split(/\s+/).filter(Boolean);
      return words.slice(0, Math.max(0, words.length - RUN + 1)).map((_, i) => words.slice(i, i + RUN).join(' '));
    };
    const copies = readdirSync('data/catalog').filter((kind) => !kind.includes('.')).flatMap((kind) =>
      readdirSync(join('data/catalog', kind)).filter((file) => file.endsWith('.ts') && !file.endsWith('.test.ts')).flatMap((file) => {
        const source = readFileSync(join('data/catalog', kind, file), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '')
          // A witness is another book's words (Fath al-Bari quoting the hadith to name its speaker), not a copy.
          .replace(/witness: \{[^}]*\}/g, '');
        const cited = new Set([
          ...[...source.matchAll(/(?:slug|source): ['"](sahih-al-bukhari|sahih-muslim)['"][^}]*?hadith: (\d+)/g)].map((m) => `${BOOK[m[1]]} ${m[2]}`),
          ...[...source.matchAll(/hadith: (\d+)[^}]*?(?:slug|source): ['"](sahih-al-bukhari|sahih-muslim)['"]/g)].map((m) => `${BOOK[m[2]]} ${m[1]}`),
          ...[...source.matchAll(/sahih\('(bukhari|muslim)', (\d+)/g)].map((m) => `${m[1]} ${m[2]}`),
        ]);
        const inHadith = new Set([...cited].flatMap((ref) => runs(hadithText(ref.split(' ')[0] as SahihBook, Number(ref.split(' ')[1])))));
        return [...source.matchAll(/"((?:[^"\\\n]|\\.)*)"|'((?:[^'\\\n]|\\.)*)'|`((?:[^`\\]|\\.)*)`/g)]
          .map((m) => (m[1] ?? m[2] ?? m[3]).replace(/\\(.)/g, '$1'))
          .filter((literal) => runs(literal).some((run) => inHadith.has(run)))
          .map((literal) => `${kind}/${file}: ${literal.slice(0, 40)}`);
      }));
    expect(copies).toEqual([]);
  });

  // The positions are into the Sahih text as it was when the stories were anchored to it. Rebuilding that text (a fix to
  // a word, a route split another way) moves every position after it, so the stories are re-anchored in the same change.
  it('points into the Sahih text its positions were taken from', () => {
    for (const [book, sha] of Object.entries(ANCHORED)) {
      expect(sahihVolume(book as SahihBook).hash.slice(0, 16), book + ' changed: re-anchor the sahih() positions').toBe(sha);
    }
  });

  it('requires a passage even for a date with no participant link', () => {
    const fields = { hijriYear: { value: 1, claims: ['missing/date'] as const } };
    expect(() => catalogSelections({ ...catalog, battles: [{ ...catalog.battles[0], fields }] })).toThrow('missing/date');
  });

  it('leaves model span references in orderings to the span check', () => {
    const ordering = { kind: 'ORDERING', earlier: 'a', later: 'b', source: 'book', claims: ['unit#span'] } as const;
    expect(catalogSelections({ battles: [], events: [], utterances: [], orderings: [ordering] })).toEqual([]);
  });

  it('passes the catalog validator', () => {
    expect(checkCatalog(catalog)).toEqual([]);
  });
});
