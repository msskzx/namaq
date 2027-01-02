import { sahihVolume } from '../src/lib/knowledge/domains/hadith';
import { describe, expect, it } from 'vitest';
import { readDecisions } from '../scripts/hadith/decisions';
import { findHadith, type SahihSlug } from './sahih';

const decisions = readDecisions();
const fixedText = (book: SahihSlug, n: number, route?: string) => {
  const text = sahihVolume(book).data;
  return (findHadith(text, n)?.hadith.routes.filter(each => !route || each.route === route) ?? []).map(each => each.text).join(' ');
};

describe('decisions on the Sahih text', () => {
  it('each fix holds in the built text', () => {
    for (const fix of decisions) if (fix.decision === 'fix') {
      const words = fixedText(fix.book, fix.n, fix.route);
      expect(words, `${fix.book} ${fix.n}`).toContain(fix.right);
      expect(words.replaceAll(fix.right, ''), `${fix.book} ${fix.n}`).not.toContain(fix.wrong);
    }
  });
});
