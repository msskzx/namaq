import { describe, expect, it } from 'vitest';
import { findPerson, knownAs, PROPHET } from './tarajim';

describe('the name a person is known by, under his name in the nasab', () => {
  it('is «رسول الله ﷺ» for the Prophet ﷺ, from the fact his entry quotes', () => {
    expect(knownAs(PROPHET)).toBe('رسول الله ﷺ');
  });

  it('is the name his entry is headed with for everyone else (owner 2026-12-06: every person, not a few)', () => {
    expect(knownAs('abu-bakr-as-siddiq')).toBe(findPerson('abu-bakr-as-siddiq')!.name);
    expect(knownAs('uthman-ibn-affan')).toBe('عثمان بن عفان');
  });

  it('is left out for a slug the app does not hold', () => {
    expect(knownAs('no-such-person')).toBeUndefined();
  });
});
