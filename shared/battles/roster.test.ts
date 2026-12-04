import { describe, expect, it } from 'vitest';
import { bukhariOrder, rosterKey } from './roster';

const PROPHET = 'prophet-muhammad';
const person = (slug: string, name: string) => ({ slug, name });

describe("the names of those who were there, in al-Bukhari's order (owner, 2026-12-04)", () => {
  it('puts the Prophet ﷺ first, wherever the list holds him', () => {
    const people = [person('a', 'عمر بن الخطاب'), person(PROPHET, 'محمد'), person('b', 'أبي بن كعب')];
    expect(bukhariOrder(people, () => undefined, PROPHET)[0].slug).toBe(PROPHET);
  });

  it('files each man under his own name, not his kunya: Abu Bakr under «عبد الله» after «بلال»', () => {
    const isms: Record<string, string> = { 'abu-bakr': 'عبد الله', bilal: 'بلال' };
    const people = [person('abu-bakr', 'أبو بكر الصديق'), person('bilal', 'بلال بن رباح')];
    expect(bukhariOrder(people, slug => isms[slug], PROPHET).map(each => each.slug)).toEqual(['bilal', 'abu-bakr']);
  });

  it('files a man known only by his kunya, and a name with «ال», under the letter that follows, as al-Bukhari lists «أبو حذيفة» under ح and «الزبير» under ز', () => {
    expect(rosterKey('أَبُو حُذَيْفَةَ')[0]).toBe('ح');
    expect(rosterKey('الزُّبَيْرُ')[0]).toBe('ز');
    const people = [person('zubayr', 'الزبير بن العوام'), person('hudhayfah', 'أبو حذيفة'), person('bilal', 'بلال بن رباح')];
    expect(bukhariOrder(people, () => undefined, PROPHET).map(each => each.slug)).toEqual(['bilal', 'hudhayfah', 'zubayr']);
  });
});
