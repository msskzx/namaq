import { expect, it } from 'vitest';
import { SEAL_LINES } from '@shared/titleSeals';
import drawings from './titleSeals.json';

it('has a drawing for every line written in a ring, and no other', () => {
  expect(Object.keys(drawings).sort()).toEqual([...SEAL_LINES].sort());
});
