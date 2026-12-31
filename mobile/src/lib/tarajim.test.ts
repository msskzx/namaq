import { describe, expect, it } from 'vitest';
import { chainSentence, genitive } from '@shared/tarajimGraph';
import { byVolume, tiesGraph, allPeople, heldGroups, peopleAmong, personName, personOrder, searchPeople, sentenceName, tiePairs, tiePair } from './tarajim';

const MARKS = /[ً-ْٰ]/u;

describe('names in our own sentences', () => {
  it('stand alone vowelled as al-Dhahabi vowels them, and go into a sentence bare, where «أبو» after a noun reads «أبي»', () => {
    const abu = allPeople().find(person => person.vowelled?.startsWith('أَبُو '))!;
    expect(personName(abu)).toBe(abu.vowelled);
    expect(MARKS.test(sentenceName(abu))).toBe(false);
    expect(genitive(sentenceName(abu))).toMatch(/^أبي /u);
  });

  it('never carry a vowelled name into a chain sentence: the book\'s nominative endings do not sit in a genitive slot', () => {
    const vowelled = allPeople().filter(person => person.vowelled && MARKS.test(person.vowelled)).map(person => person.vowelled!);
    const sentences = tiePairs().flatMap(id => { const pair = tiePair(id); return pair ? [chainSentence(tiesGraph(), pair.steps, sentenceName)] : []; });
    expect(sentences.length).toBeGreaterThan(0);
    for (const sentence of sentences) expect(vowelled.filter(name => sentence.includes(name)), sentence).toEqual([]);
    expect(sentences.filter(sentence => /(?:ابنُ|بنتُ|ولدُ|زوجُ|زوجةُ|أخو|أختُ)\s+أبو\s/u.test(sentence))).toEqual([]);
  });
});

describe('the search of the people', () => {
  const slugs = (query: string) => searchPeople(query).map(({ slug }) => slug);

  it('finds a biography by each attested alternate name without combining incompatible readings', () => {
    expect(slugs('ماهويه')).toEqual(['salman-al-farisi']);
    expect(slugs('ماية')).toContain('salman-al-farisi');
    expect(slugs('ماية ماهويه')).not.toContain('salman-al-farisi');
    expect(slugs('نضلة بن عائذ')).toContain('abu-barzah-al-aslami');
    expect(slugs('بلال بن عبد الله')).toContain('bilal-ibn-rabah');
    expect(slugs('برير بن جنادة')).toContain('abu-dharr-al-ghifari');
  });

  it('does not treat a relative, a lineage fragment or an unnamed disputed account as a person’s alternate name', () => {
    expect(slugs('إساف بن عدي')).not.toContain('khubayb-ibn-yasaf');
    expect(slugs('حصين بن الوذيم')).not.toContain('ammar-ibn-yasir');
    expect(slugs('اسم أبيه ربيعة')).not.toContain('abu-al-as-ibn-al-rabi');
    expect(slugs('جده نسيرة')).not.toContain('abu-masud-al-badri');
    expect(slugs('معاذ')).not.toContain('abu-zaid');
  });

  it('shows the three named أم كلثوم first, also at «ام ك» (owner, 2026-12-24)', () => {
    const named = new Set(['umm-kulthum-bint-muhammad', 'umm-kulthum-bint-uqbah', 'umm-kulthum-bint-ali']);
    expect(new Set(slugs('ام كلثوم'))).toEqual(named);
    expect(new Set(slugs('ام ك').slice(0, named.size))).toEqual(named);
  });

  it.each([['محمد', 'prophet-muhammad'], ['النبي', 'prophet-muhammad'], ['الفاروق', 'umar-ibn-al-khattab'], ['ابن عمر', 'abdullah-ibn-umar'],
    ['ابن عباس', 'abdullah-ibn-abbas'], ['ابي هريره', 'abu-hurayrah'], ['ابوبكر', 'abu-bakr-as-siddiq'], ['علي', 'ali-ibn-abi-talib'], ['ذو النورين', 'uthman-ibn-affan'],
    ['خالد', 'khalid-ibn-al-walid'], ['فاطمة', 'fatimah-bint-muhammad'], ['معاذ', 'muadh-ibn-jabal'],
  ])('shows for «%s» first %s', (query, slug) => {
    expect(slugs(query)[0]).toBe(slug);
  });
});

describe('the people a person page turns through', () => {
  const slugs = (people: readonly { slug: string }[]) => people.map(({ slug }) => slug);

  it('are the ones the list showed, in its order, and everyone when it was the whole list', () => {
    for (const { key } of heldGroups()) expect(slugs(peopleAmong({ title: key })), key).toEqual(slugs(byVolume(searchPeople('', key)).flatMap(part => part.people)));
    expect(slugs(peopleAmong({ people: 'umar-ibn-al-khattab,abu-bakr-as-siddiq' }))).toEqual(['umar-ibn-al-khattab', 'abu-bakr-as-siddiq']);
    expect(peopleAmong({})).toBe(personOrder());
    expect(slugs(personOrder()).slice(0, 2)).toEqual(['prophet-muhammad', 'abu-bakr-as-siddiq']);
  });
});
