import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { BATTLES as battles } from '../history';
import { allPeople } from '../peopleDirectory';
import { bukhariNamed, bukhariOrder, rosterKey } from './roster';

const PROPHET = 'prophet-muhammad';
const person = (slug: string, name: string) => ({ slug, name });
const nasab = new Map(allPeople().map(each => [each.slug, each.nasab?.[0]]));
const badr = battles.find(battle => battle.slug === 'badr')!;
const roster = bukhariOrder([...badr.present, ...badr.martyrs], slug => nasab.get(slug), PROPHET);

it('names everyone at a battle by their own record, never by the lineage a book opens their entry with', () => {
  const people = battles.flatMap(battle => [...battle.present, ...battle.martyrs, ...(battle.sides ?? []).flatMap(side => side.present)]);
  expect(people.length).toBeGreaterThan(0);
  expect([...new Set(people.map(each => each.slug))].filter(slug => !existsSync(`data/entities/people/${slug}.json`))).toEqual([]);
  expect(badr.present).toContainEqual({ slug: 'qays-ibn-al-sakan', name: 'قيس بن السكن' });
  expect(badr.present.find(each => each.slug === 'rifaah-ibn-rafi-ibn-malik')).toMatchObject({ name: 'رفاعة بن رافع بن مالك', bukhari: { letter: 'ر' } });
});

describe("the names of those who were there: al-Bukhari's letters and his order inside each (owner, 2026-12-04)", () => {
  it('puts the Prophet ﷺ first, wherever the list holds him', () => {
    const list = [person('a', 'عمر بن الخطاب'), person(PROPHET, 'محمد'), person('b', 'أبي بن كعب')];
    expect(bukhariOrder(list, () => undefined, PROPHET)[0].slug).toBe(PROPHET);
    expect(roster[0].slug).toBe(PROPHET);
  });

  it('keeps the order al-Bukhari names them in inside a letter, as our edition reads: حمزة، حاطب، أبو حذيفة; أبو بكر before ابن مسعود', () => {
    const at = (slug: string) => roster.findIndex(each => each.slug === slug);
    expect(at('hamzah-ibn-abd-al-muttalib')).toBeLessThan(at('hatib-ibn-abi-baltaah'));
    expect(at('hatib-ibn-abi-baltaah')).toBeLessThan(at('abu-hudhayfah'));
    expect(at('abu-bakr-as-siddiq')).toBeLessThan(at('abdullah-ibn-masud'));
    const named = roster.filter(each => each.bukhari);
    for (let i = 1; i < named.length; i++) {
      if (named[i].bukhari!.letter === named[i - 1].bukhari!.letter) expect(named[i].bukhari!.at, named[i].name).toBeGreaterThan(named[i - 1].bukhari!.at);
    }
  });

  it('files everyone he does not name under his letter, after the names he gives', () => {
    const letter = (each: (typeof roster)[number]) => each.bukhari?.letter ?? rosterKey(nasab.get(each.slug) ?? each.name)[0];
    expect(roster.some(each => !each.bukhari && each.slug !== PROPHET)).toBe(true);
    roster.slice(1).forEach((each, i, rest) => {
      const next = rest[i + 1];
      if (next && letter(next) === letter(each)) expect(!each.bukhari && !!next.bukhari, `${each.name} before ${next.name}`).toBe(false);
    });
  });

  it('files a man he does not name by his ism, a kunya and «ال» not counted', () => {
    expect(rosterKey('أَبُو حُذَيْفَةَ')[0]).toBe('ح');
    expect(rosterKey('الزُّبَيْرُ')[0]).toBe('ز');
    const isms: Record<string, string> = { 'abu-bakr': 'عبد الله', bilal: 'بلال' };
    expect(bukhariOrder([person('abu-bakr', 'أبو بكر الصديق'), person('bilal', 'بلال بن رباح')], slug => isms[slug], PROPHET).map(each => each.slug)).toEqual(['bilal', 'abu-bakr']);
  });
});

describe("who al-Bukhari names among the people of Badr", () => {
  const chapter = 'عَلَى حُرُوفِ الْمُعْجَمِ: أَبُو حُذَيْفَةَ بْنُ عُتْبَةَ بْنِ رَبِيعَةَ الْقُرَشِيُّ، سَعْدُ بْنُ مَالِكٍ الزُّهْرِيُّ، عُمَرُ بْنُ الْخَطَّابِ الْعَدَوِيُّ.';
  const people = [
    { slug: 'abu-hudhayfah', name: 'أبو حذيفة' },
    { slug: 'utbah', name: 'عتبة بن ربيعة' },
    { slug: 'saad', name: 'سعد بن أبي وقاص', nasab: ['سعد', 'مالك'] },
    { slug: 'khudri', name: 'أبو سعيد الخدري', nasab: ['سعد', 'مالك'] },
    { slug: 'umar', name: 'عمر بن الخطاب' },
    { slug: 'umar-other', name: 'عمر' },
  ];

  it('takes a name only where an entry starts with it, never from inside a nasab or by a bare first name', () => {
    const { named } = bukhariNamed(chapter, people, new Set(['saad']));
    expect([...named].sort()).toEqual(['abu-hudhayfah', 'saad', 'umar']);
  });

  it('leaves an entry two people could be unmatched, unless the battle file names one of them', () => {
    expect(bukhariNamed(chapter, people).unmatched).toEqual(['سعد بن مالك الزهري']);
  });
});

