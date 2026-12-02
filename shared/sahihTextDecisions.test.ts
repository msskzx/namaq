import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { readDecisions } from '../scripts/hadith/decisions';
import { findHadith, type SahihText } from './sahih';

const ROOT = join(__dirname, '..');
const decisions = readDecisions();
const routeText = (book: string, n: number, route?: string) => {
  const text = JSON.parse(readFileSync(join(ROOT, `data/hadith/sahih/${book}.json`), 'utf8')) as SahihText;
  return (findHadith(text, n)?.hadith.routes.filter(each => !route || each.route === route) ?? []).map(each => each.text).join(' ');
};

describe('decisions on the Sahih text', () => {
  it('each fix holds in the built text', () => {
    for (const fix of decisions) if (fix.decision === 'fix') {
      const words = routeText(fix.book, fix.n, fix.route);
      expect(words, `${fix.book} ${fix.n}`).toContain(fix.right);
      expect(words, `${fix.book} ${fix.n}`).not.toContain(fix.wrong);
    }
  });

  it('each kept difference quotes our text as it stands', () => {
    for (const kept of decisions) if (kept.decision === 'kept' && kept.ours)
      expect(routeText(kept.book, kept.n, kept.route), `${kept.book} ${kept.n}`).toContain(kept.ours);
  });
});
