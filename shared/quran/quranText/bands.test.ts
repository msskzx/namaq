import { describe, expect, it } from 'vitest';
import { BAND_RUNS, bandJoins, bandRuns, cutBandRuns, mushafBand, partLit } from './bands';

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

describe('mushafBand', () => {
  const plain = { hidden: false, graded: false, ayah: null, forgot: false, saved: false } as const;
  it.each([
    ['nothing marked', {}, null],
    ['a saved word', { saved: true }, 'saved'],
    ['forgot covers saved', { forgot: true, saved: true }, 'forgot'],
    ['the selected ayah covers forgot and saved', { ayah: 'mark', forgot: true, saved: true }, 'mark'],
    ['the playing ayah covers forgot and saved', { ayah: 'playing', forgot: true, saved: true }, 'playing'],
    ['a hidden recite word has no band', { hidden: true, ayah: 'mark', saved: true }, null],
    ['a graded recite word has no band', { graded: true, forgot: true }, null],
  ] as const)('%s', (_name, word, band) => {
    expect(mushafBand({ ...plain, ...word })).toBe(band);
  });
});

describe('partLit', () => {
  it('drops the band when a book cites the whole ayah and keeps it on part of one (owner 2026-12-06)', () => {
    const words = ['قَالَ', 'رَبِّ', 'ٱجۡعَل', 'لِّيٓ', 'ءَايَةٗۖ'];
    expect(partLit([[0, words.length - 1]], words.length)).toEqual([]);
    expect(partLit([[0, 1], [2, words.length - 1]], words.length)).toEqual([[0, 1], [2, words.length - 1]]);
    expect(partLit([[1, words.length - 1]], words.length)).toEqual([[1, words.length - 1]]);
  });
});

describe('cutBandRuns', () => {
  it('joins neighbouring words of one colour into one band, ending it at a word whose ayah number stays outside', () => {
    const tones = [undefined, 'umber', 'umber', 'umber', undefined];
    const runs = cutBandRuns(tones, at => at === 2);
    expect(runs.map(run => [run.from, run.to, run.tone])).toEqual([[0, 1, undefined], [1, 3, 'umber'], [3, 4, 'umber'], [4, 5, undefined]]);
    expect(runs[1].after).toBe(false);
    expect(runs[2].before).toBe(false);
  });

  it('is bandRuns when no word ends an ayah', () => {
    const tones = ['navy', 'navy', undefined, 'umber'];
    expect(cutBandRuns(tones, () => false)).toEqual(bandRuns(tones));
  });
});
