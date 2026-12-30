import { expect, it } from 'vitest';
import { checkExemptions } from './unmarkedReadings.mjs';

it('permits removing and reordering exemptions but rejects swaps, additions and new revisions', () => {
  const a = ['unit', 'a', 'original'];
  const b = ['unit', 'b', 'original'];
  const c = ['unit', 'c', 'original'];
  const check = (rows: string[][]) => checkExemptions(JSON.stringify([a, b]), JSON.stringify(rows));
  check([b, a]);
  check([b]);
  expect(() => check([a, c])).toThrow(/Verification required/);
  expect(() => check([a, b, c])).toThrow(/Verification required/);
  expect(() => check([['unit', 'a', 'changed']])).toThrow(/Verification required/);
  expect(() => check([a, a])).toThrow(/Duplicate/);
  expect(() => checkExemptions(undefined, JSON.stringify([a]))).toThrow(/initial/);
});
