import { describe, expect, it } from 'vitest';
import { correctPage, readLubabDecisions, type LubabFix } from './lubab';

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
});
