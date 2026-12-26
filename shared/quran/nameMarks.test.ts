import { expect, it } from 'vitest';
import { marksOver } from './nameMarks';

it('tells a shadda with a damma on it, in either order, from other marks and from none', () => {
  expect(['الن\u0651\u064fور', 'الن\u064f\u0651ور', 'الفَلَق', 'الفلق'].map(marksOver)).toEqual(['stacked', 'stacked', 'one', 'none']);
});
