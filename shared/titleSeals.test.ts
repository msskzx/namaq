import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { allPeople } from './peopleDirectory';
import { bareName } from './tarajimLine';
import { agreed, cardNames } from './tarajimNames';
import { PICTURED_GROUPS, TARAJIM_GROUPS } from './tarajimGroups';
import { SEAL_OF_THE_PROPHET, TITLE_SEALS, holdsTitle, personSeal } from './titleSeals';

const SIYAR = 'data/history/sources/siyar-alam-al-nubala-risalah';
const stem = (word: string) => word.replace(/[\u064B-\u0650\u0652]+$/u, '').replace(/[\u064B-\u0650\u0652]\u0651$|\u0651[\u064B-\u0650]?$/u, '\u0651');
const people = allPeople();
const places = [undefined, ...TARAJIM_GROUPS.map(({ key }) => key)];

describe('the title written in a ring on a person\'s card', () => {
  it('is one a source gives them, without a dispute and not from an unnamed speaker', () => {
    const sealed = people.filter(person => person.slug !== 'prophet-muhammad' && holdsTitle(personSeal(person).seal));
    expect(sealed.length).toBeGreaterThan(0);
    for (const person of sealed) {
      const { key } = personSeal(person).seal;
      const name = cardNames(person).find(each => each.key === key);
      expect(name?.facts.some(agreed), `${person.slug} ${key}`).toBe(true);
    }
  });

  it('is never said again in the line under the name', () => {
    for (const person of people) for (const group of places) {
      const { seal, line } = personSeal(person, group);
      if (line) expect(bareName(line), person.slug).not.toBe(bareName(seal.said));
    }
  });

  it('does not repeat the group\'s own title inside that group', () => {
    for (const { key } of PICTURED_GROUPS) {
      const own = TITLE_SEALS.find(seal => seal.key === `title:${key}`)!;
      for (const person of people) {
        const { seal, line } = personSeal(person, key);
        expect([seal.said, line], person.slug).not.toContain(own.said);
      }
    }
  });

  it('is on every card: for those without a title their kunya, else their tribe, else their first name, as their own line prints it', () => {
    const untitled = people.filter(person => !holdsTitle(personSeal(person).seal));
    expect(new Set(untitled.map(person => personSeal(person).seal.key))).toEqual(new Set(['kunya', 'tribe', 'name']));
    for (const person of untitled) {
      const { key, said } = personSeal(person).seal;
      expect(said, person.slug).toMatch(/[\u064B-\u0652]/u);
      if (key === 'name') {
        const own = `${person.fullName?.text ?? ''} ${person.vowelled ?? ''}`.split(/[\s،]+/u).map(stem);
        expect(own, `${person.slug} ${said}`).toEqual(expect.arrayContaining(said.split(' ').map(stem)));
        continue;
      }
      const lines = key === 'kunya' ? person.kunya.map(fact => fact.text) : [person.fullName!.text];
      expect(lines.some(line => line.includes(said.replace(/^أَبُو /u, ''))), `${person.slug} ${said}`).toBe(true);
      expect(` ${bareName(person.name)} `, person.slug).not.toContain(` ${bareName(said)} `);
    }
  });

  it.each([
    ['anas-ibn-malik', 'أبو حمزة', 'الأنصاري'],
    ['uthman-ibn-talhah', 'العبدري', ''],
    ['yala-ibn-umayyah', 'التميمي', ''],
    ['jubayr-ibn-al-huwayrith', 'القرشي', ''],
    ['rabiah-ibn-abdullah-ibn-al-hudayr', 'القرشي', ''],
    ['yusuf-ibn-abdullah-ibn-salam', 'أبو يعقوب', ''],
    ['abu-hurayrah', 'عبد الرحمن', ''],
    ['al-kilabiyyah', 'الكلابية', ''],
  ])('keeps the owner\'s order, a tribe that tells people apart, and no disputed name: %s', (slug, ring, under) => {
    const { seal, line } = personSeal(people.find(person => person.slug === slug)!);
    expect([seal.said, line].map(bareName)).toEqual([ring, under].map(bareName));
  });

  it('is vowelled only as al-Dhahabi vowels its words, the last letter set to the nominative', () => {
    const printed = new Set(readdirSync(SIYAR).filter(name => name.startsWith('v')).flatMap(volume => readdirSync(path.join(SIYAR, volume))
      .flatMap(page => readFileSync(path.join(SIYAR, volume, page), 'utf8').split(/[^\u0621-\u065F\u0670]+/u))).concat(people.flatMap(person => person.laqab.flatMap(fact => fact.text.split(' ')))).map(stem));
    const withThe = (word: string) => `ال${word[0]}${word[1]}\u0651${word.slice(2)}`;
    const words = TITLE_SEALS.flatMap(({ written }) => written).flatMap(line => line.split(' ')).filter(word => /[\u064B-\u0652]/u.test(word));
    const ours = words.filter(word => !printed.has(stem(word)) && !printed.has(withThe(stem(word))));
    expect(ours).toEqual([]);
  });

  it('is «رسول الله ﷺ» for the Prophet ﷺ', () => {
    expect(personSeal(people.find(person => person.slug === 'prophet-muhammad')!).seal).toBe(SEAL_OF_THE_PROPHET);
  });

  it('is written on someone\'s card, for every title in the list', () => {
    const written = new Set(people.flatMap(person => places.flatMap(group => { const { seal, line } = personSeal(person, group); return [seal.said, line]; })));
    expect(TITLE_SEALS.filter(({ said }) => !written.has(said)).map(({ said }) => said)).toEqual([]);
  });
});
