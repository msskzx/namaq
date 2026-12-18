import { describe, expect, it } from 'vitest';
import { ayahRuns } from './ayahRuns';

const same = (key: string) => key;

describe('ayahRuns', () => {
  it('keeps ayat that follow each other in one surah as one run', () => {
    expect(ayahRuns(['79:1', '79:2', '79:3'], same)).toEqual([['79:1', '79:2', '79:3']]);
  });

  it('starts a new run at another surah, keeping the order given', () => {
    expect(ayahRuns(['24:35', '7:40'], same)).toEqual([['24:35'], ['7:40']]);
  });

  it('starts a new run at a gap inside one surah', () => {
    expect(ayahRuns(['2:19', '2:185', '2:186'], same)).toEqual([['2:19'], ['2:185', '2:186']]);
  });

  it('keeps ayat with no place in the run before them', () => {
    expect(ayahRuns([{ key: '1:1' }, {}], item => item.key)).toEqual([[{ key: '1:1' }, {}]]);
  });
});
