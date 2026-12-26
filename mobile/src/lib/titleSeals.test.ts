import { expect, it } from 'vitest';
import { allPeople } from '@shared/peopleDirectory';
import { sealLines } from '@shared/titleSeals';
import drawings from './titleSeals.json';

it('has a drawing for every line written in a ring, and no other (npm run covers draws them)', () => {
  expect(Object.keys(drawings).sort()).toEqual([...sealLines(allPeople())].sort());
});
