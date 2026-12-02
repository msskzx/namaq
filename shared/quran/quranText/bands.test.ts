import { describe, expect, it } from 'vitest';
import { BAND_RUNS, bandJoins, bandRuns } from './bands';

const SAMPLES: (string | undefined)[][] = [
  [],
  [undefined, undefined],
  ['blue', 'blue', 'purple', 'blue', undefined, 'blue', 'blue'],
  ['yellow', undefined, 'yellow'],
];

describe('one band for neighbouring words of one colour (owner 2026-12-01)', () => {
  it('joins neighbours that share a colour and breaks at a change or an unmarked word', () => {
    expect(bandRuns(['blue', 'blue', 'purple', 'blue', undefined, 'blue']).map(({ from, to, tone }) => ({ from, to, tone }))).toEqual([
      { from: 0, to: 2, tone: 'blue' }, { from: 2, to: 3, tone: 'purple' }, { from: 3, to: 4, tone: 'blue' },
      { from: 4, to: 5, tone: undefined }, { from: 5, to: 6, tone: 'blue' },
    ]);
  });

  it('never joins two unmarked words into a band', () => {
    expect(bandRuns([undefined, undefined]).every(run => run.to - run.from === 1)).toBe(true);
  });

  it('a band meets its neighbour of any colour, so no gap shows between marked words (owner 2026-12-02)', () => {
    expect(bandJoins(['yellow', 'gold', 'gold', undefined, 'blue'])).toEqual([
      { before: false, after: true }, { before: true, after: true }, { before: true, after: false },
      { before: false, after: false }, { before: false, after: false },
    ]);
    expect(bandRuns(['yellow', 'gold', 'gold', undefined, 'blue']).map(({ before, after }) => ({ before, after }))).toEqual([
      { before: false, after: true }, { before: true, after: false }, { before: false, after: false }, { before: false, after: false },
    ]);
  });

  it('the videos run the same code as the app', () => {
    const script = new Function(`${BAND_RUNS}; return bandRuns;`)() as typeof bandRuns;
    for (const tones of SAMPLES) expect(script(tones)).toEqual(bandRuns(tones));
  });
});
