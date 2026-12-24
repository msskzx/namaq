import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { allPeople } from '../peopleDirectory';
const peopleJson = allPeople();
import { allLife } from '../history';
const lifeData = allLife();
import type { AppPerson } from '../tarajim';
import type { AppLife } from '../events/life';
import { personLifeItems } from '../events/lifeTimeline';
import otherYears from '../data/tarajim/otherYears.json';
import { datedThings, leastApart, lifeQuestions, poolsOf, saidBySome, wrongYears, yearsName, yearsOf as otherYearsOf } from './life';

const PEOPLE = peopleJson as AppPerson[];
const LIFE = lifeData as AppLife;
let seed = 7;
const random = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

const yearsOf = (label: string) => (label.match(/[٠-٩]+/g) ?? [])
  .map(digits => Number([...digits].map(digit => digit.charCodeAt(0) - 0x660).join('')) * (label.includes('قبل') ? -1 : 1));

describe('«في أي سنة كان؟»', () => {
  const things = datedThings(PEOPLE, LIFE);
  const questions = lifeQuestions(PEOPLE, random);

  it('names a year, every year where the sources differ, and years before the hijra', () => {
    expect(yearsName([5])).toBe('السنة ٥ للهجرة');
    expect(yearsName([6, 5, 5])).toBe('السنة ٥ أو ٦ للهجرة');
    expect(yearsName([-3])).toBe('السنة ٣ قبل الهجرة');
    expect(yearsOf(yearsName([12, 14]))).toEqual([12, 14]);
  });

  it('writes every year choice the same way, so a year before the hijra does not stand out', () => {
    for (const q of questions) for (const choice of q.choices) expect(choice.labelArabic, q.key).toMatch(/^السنة /u);
  });

  it('asks a story\'s year as the year of the story, since a story\'s title is not a thing that «كان»', () => {
    const stories = things.filter(thing => thing.key.startsWith('story:'));
    expect(stories.length).toBeGreaterThan(0);
    for (const thing of stories) expect(questions.find(q => q.key.endsWith(`:${thing.key}`))?.promptArabic ?? 'في أي سنة كانت قصة «', thing.key).toMatch(/^في أي سنة كانت قصة «/u);
  });

  it('asks each thing once, never a battle (the sira quiz asks those), and never one dated only in words', () => {
    expect(new Set(things.map(thing => thing.key)).size).toBe(things.length);
    expect(things.some(thing => thing.key.startsWith('battle:'))).toBe(false);
    for (const person of PEOPLE) for (const entry of LIFE[person.slug] ?? []) {
      if (entry.year?.others?.length) expect(things.some(thing => thing.key === `${entry.kind}:${entry.slug}`)).toBe(false);
    }
  });

  it('gives both years where the sources give two as one right choice, shaped like the wrong ones, none near it', () => {
    expect(questions.length).toBeGreaterThan(0);
    for (const q of questions) {
      const thing = things.find(each => q.key.endsWith(`:${each.key}`))!;
      expect(q.choices[Number(q.correctAnswer)].labelArabic).toBe(yearsName(thing.years));
      expect(new Set(q.choices.map(choice => choice.labelArabic)).size).toBe(q.choices.length);
      const count = (label: string) => label.split(' أو ').length;
      expect(new Set(q.choices.map(choice => count(choice.labelArabic))).size).toBe(1);
      for (const choice of q.choices.filter(choice => choice.value !== q.correctAnswer)) {
        expect(yearsOf(choice.labelArabic).every(year => thing.years.every(given => Math.abs(year - given) >= leastApart(thing))), q.key).toBe(true);
      }
      expect(q.sources).toEqual(expect.arrayContaining(thing.sources));
    }
  });

  it('never says the year in the question', () => {
    for (const q of questions) expect(q.promptArabic.replace(/^في أي سنة /u, ''), q.key).not.toMatch(/(?:^|\s)سنة\s/u);
  });

  it('offers years near the right one, so its century alone does not tell it (owner, 2026-12-23), and a death\'s farther off, since the books differ there', () => {
    const at = (key: string) => things.find(thing => thing.key === key)!;
    expect(leastApart(at('death:umar-ibn-al-khattab'))).toBeGreaterThan(leastApart(things.find(thing => thing.name === 'صلح الحديبية')!));
    const known = things.filter(thing => thing.key.startsWith('death:')).flatMap(thing => thing.years).filter(year => year > 0);
    for (const q of questions) {
      const thing = at(q.key.replace(/^TARAJIM_LIFE:/u, ''));
      if (!thing.key.startsWith('death:') || new Set(thing.years).size > 1) continue;
      const [year] = thing.years;
      const nearer = new Set(known.filter(each => Math.abs(each - year) >= leastApart(thing) && !saidBySome(thing, each)).map(each => Math.abs(each - year)));
      for (const choice of q.choices.filter(choice => choice.value !== q.correctAnswer)) {
        const off = Math.abs(yearsOf(choice.labelArabic)[0] - year);
        expect([...nearer].filter(each => each < off).length, `${q.key} ${choice.labelArabic}`).toBeLessThan(q.choices.length + 1);
      }
    }
  });

  it('never offers as wrong a year that a book gives for the same thing', () => {
    const pools = poolsOf(things);
    const plainText = (text: string) => text.normalize('NFKC').replace(/[^\u0621-\u064a]/gu, '');
    for (const other of otherYears.others) {
      const place = `${other.things[0]}, ${other.book} ${other.volume}/${other.page}`;
      const years = otherYearsOf(other);
      expect(years.length, place).toBeGreaterThan(0);
      const page = `data/history/sources/siyar-alam-al-nubala-risalah/v${other.volume}/${other.page}.md`;
      if (other.book === 'سير أعلام النبلاء') expect(plainText(readFileSync(page, 'utf8')), place).toContain(plainText(other.text));
      else expect(other.text, place).not.toBe('');
      for (const key of other.things) {
        const thing = things.find(each => each.key === key);
        expect(thing, `${key} is no longer asked: take it off otherYears.json`).toBeDefined();
        const { gap, years: wrong } = wrongYears(thing!, pools)!;
        for (const year of wrong.flatMap(each => [each, each + gap])) expect(years, `${place} offers ${year}`).not.toContain(year);
      }
    }
  });

  it('leaves out a year al-Dhahabi himself rejects', () => {
    for (const key of Object.keys(otherYears.notAsked)) {
      expect(PEOPLE.some(person => key === `death:${person.slug}` && person.died.year.length), `${key} is not in the data: take it off otherYears.json`).toBe(true);
      expect(things.some(thing => thing.key === key), key).toBe(false);
    }
  });

  it('looks it up on the person page, whose timeline holds it', () => {
    for (const q of questions) {
      const look = q.look as Extract<typeof q.look, { view: 'person' }>;
      const person = PEOPLE.find(each => each.slug === look.slug)!;
      const items = personLifeItems(person, LIFE[person.slug] ?? [], () => undefined);
      expect(items.some(item => item.key === look.mark?.life)).toBe(true);
    }
  });
});
