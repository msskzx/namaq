import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { AppPerson } from '@shared/tarajim';
import { cousinSide } from './appPeople';
import { kinKindOf } from './kin';
import type { ProfileEntry } from './profile';

const people = JSON.parse(readFileSync('shared/data/tarajim/people.json', 'utf8')) as AppPerson[];
const bySlug = new Map(people.map((person) => [person.slug, person]));

describe('a cousin tie by the book\'s word (owner, 2026-11-29)', () => {
  it('reads the word as printed, son or daughter, of an uncle or an aunt', () => {
    expect(['ابْنُ عَمِّ', 'لابْنِ عَمِّهِ', 'ابْنُ عَمَّتِي', 'وَابْنَةُ عَمَّةِ', 'بِنْتُ عَمِّ', 'ابْنِ قُصَيِّ'].map(kinKindOf))
      .toEqual(['IBN_AMM', 'IBN_AMM', 'IBN_AMMA', 'BINT_AMMA', 'BINT_AMM', undefined]);
  });

  it('does not take a name that starts like «عم» for a cousin word', () => {
    expect(['ابْنُ عُمَرَ', 'ابْنُ عَمْرٍو', 'بِنْتُ عُمَيْسٍ'].map(kinKindOf)).toEqual([undefined, undefined, undefined]);
  });

  it('turns «ابن عمة» round to «ابن خال» on the other side, and keeps «ابن عم» as it is', () => {
    const entry = (kind: 'IBN_AMM' | 'IBN_AMMA', of: 'subject' | 'object') => ({ word: { span: '', exact: '', of, kind } }) as ProfileEntry;
    expect([cousinSide(entry('IBN_AMMA', 'subject'), true), cousinSide(entry('IBN_AMMA', 'subject'), false), cousinSide(entry('IBN_AMMA', 'object'), true), cousinSide(entry('IBN_AMM', 'subject'), true)])
      .toEqual([{ kin: 'khal' }, { kin: 'amma' }, { kin: 'amma' }, { kin: 'amm' }]);
  });

  it('gives al-Zubayr the Prophet ﷺ as «ابن خاله», and the Prophet ﷺ al-Zubayr as «ابن عمته»', () => {
    expect(bySlug.get('az-zubayr-ibn-al-awwam')!.cousins.find((link) => link.slug === 'prophet-muhammad')!.kin).toBe('khal');
    expect(bySlug.get('prophet-muhammad')!.cousins.find((link) => link.slug === 'az-zubayr-ibn-al-awwam')!.kin).toBe('amma');
  });

  it('reads both sides of every cousin tie the same way round', () => {
    const other = { amm: 'amm', amma: 'khal', khal: 'amma' } as const;
    for (const person of people) for (const link of person.cousins) {
      const back = bySlug.get(link.slug)?.cousins.find((each) => each.slug === person.slug);
      if (back) expect(back.kin, `${person.slug} ${link.slug}`).toBe(other[link.kin!]);
    }
  });
});
