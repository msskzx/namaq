import { expect, it } from 'vitest';
import { DRAWN_SCENES, ofBook } from '@shared/scenes/drawn';
import { sceneCover } from './coverWords';

const NO_MEANING = ['habbah'];

it('the card of every scene says more than its name: a meaning the scene explains, or who tells the hadith', () => {
  const bare = DRAWN_SCENES.filter(({ id }) => !sceneCover(id)?.main).map(({ id }) => id);
  expect(bare).toEqual(NO_MEANING);
});

it('a hadith card names its teller as the scene does, never by an id', () => {
  for (const { id } of DRAWN_SCENES.filter(ofBook)) expect(sceneCover(id)?.main, id).toMatch(/^[تي]رويه [^a-z]+$/);
});
