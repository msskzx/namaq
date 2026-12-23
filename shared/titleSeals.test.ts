import { describe, expect, it } from 'vitest';
import { allPeople } from './peopleDirectory';
import { bareName } from './tarajimLine';
import { agreed, cardNames } from './tarajimNames';
import { PICTURED_GROUPS, TARAJIM_GROUPS } from './tarajimGroups';
import { SEAL_OF_THE_PROPHET, TITLE_SEALS, personSeal } from './titleSeals';

const people = allPeople();
const places = [undefined, ...TARAJIM_GROUPS.map(({ key }) => key)];

describe('the title written in a ring on a person\'s card', () => {
  it('is one a source gives them, without a dispute and not from an unnamed speaker', () => {
    const sealed = people.filter(person => person.slug !== 'prophet-muhammad' && personSeal(person).seal);
    expect(sealed.length).toBeGreaterThan(0);
    for (const person of sealed) {
      const { key } = personSeal(person).seal!;
      const name = cardNames(person).find(each => each.key === key);
      expect(name?.facts.some(agreed), `${person.slug} ${key}`).toBe(true);
    }
  });

  it('is never said again in the line under the name', () => {
    for (const person of people) for (const group of places) {
      const { seal, line } = personSeal(person, group);
      if (seal && line) expect(bareName(line), person.slug).not.toBe(bareName(seal.said));
    }
  });

  it('does not repeat the group\'s own title inside that group', () => {
    for (const { key } of PICTURED_GROUPS) {
      const own = TITLE_SEALS.find(seal => seal.key === `title:${key}`)!;
      for (const person of people) {
        const { seal, line } = personSeal(person, key);
        expect([seal?.said, line], person.slug).not.toContain(own.said);
      }
    }
  });

  it('is «رسول الله ﷺ» for the Prophet ﷺ', () => {
    expect(personSeal(people.find(person => person.slug === 'prophet-muhammad')!).seal).toBe(SEAL_OF_THE_PROPHET);
  });

  it('is written on someone\'s card, for every title in the list', () => {
    const written = new Set(people.flatMap(person => places.flatMap(group => { const { seal, line } = personSeal(person, group); return [seal?.said, line]; })));
    expect(TITLE_SEALS.filter(({ said }) => !written.has(said)).map(({ said }) => said)).toEqual([]);
  });
});
