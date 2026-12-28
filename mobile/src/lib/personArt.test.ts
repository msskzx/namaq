import { expect, it } from 'vitest';
import { CALIPHS } from '@shared/quiz/groups';
import { personArt } from './personArt';
import { allPeople, findPerson, inDispute, PROPHET } from './tarajim';

const artOf = (slug: string) => personArt(findPerson(slug)!);

it('gives a person in several groups the picture of the first one (owner, 2026-12-25)', () => {
  expect(CALIPHS.map(artOf)).toEqual(CALIPHS.map(() => 'caliphs'));
  const tenAndEarly = allPeople().filter(({ slug, titles }) => !CALIPHS.some(caliph => caliph === slug)
    && ['the-ten-promised-paradise', 'al-sabiqoon'].every(group => titles.some(({ title }) => title === group)));
  expect(tenAndEarly.length).toBeGreaterThan(0);
  expect(new Set(tenAndEarly.map(personArt))).toEqual(new Set(['the_ten']));
});

it('gives the Prophet ﷺ the picture made for him (owner, 2026-12-28)', () => {
  expect(personArt(findPerson(PROPHET)!)).toBe('prophet');
});

it('keeps the star for a person whose place in the group is disputed', () => {
  const disputed = allPeople().filter(person => inDispute(person, 'naqib'));
  expect(disputed.length).toBeGreaterThan(0);
  expect(new Set(disputed.map(personArt))).toEqual(new Set(['person']));
});
