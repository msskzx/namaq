import { describe, expect, it } from 'vitest';
import { correctPage, lubabCopy, lubabPages, readLubabDecisions, type LubabFix } from './lubab';

const decisions = readLubabDecisions();
const fixes = decisions.filter((each): each is LubabFix => each.decision === 'fix');

describe('decisions on the text of Lubab al-Nuqul', () => {
  it('no two records decide the same place', () => {
    const places = decisions.map(each => JSON.stringify(each.decision === 'fix' ? [each.page, each.wrong] : [each.page, each.after, each.ours, each.theirs]));
    expect(fixes.length).toBeGreaterThan(0);
    expect(new Set(places).size).toBe(places.length);
  });

  it('applies a fix once and refuses one that could name two places', () => {
    const [fix] = fixes;
    expect(correctPage({ page: fix.page, text: `أ ${fix.wrong} ب` }, [fix])).toBe(`أ ${fix.right} ب`);
    expect(() => correctPage({ page: fix.page, text: `${fix.wrong} ${fix.wrong}` }, [fix])).toThrow();
    expect(() => correctPage({ page: fix.page, text: 'أ ب' }, [fix])).toThrow();
  });

  it('every fix still fits the pinned copy, and the corrected pages hold only the words of the book', () => {
    const pages = lubabPages();
    expect(pages.map(each => each.page)).toEqual(lubabCopy().map(each => each.page));
    expect(pages.filter(each => /[[\]]/.test(each.text))).toEqual([]);
  });
});
