import { describe, expect, it } from 'vitest';
import { knownAs, PROPHET } from './tarajim';

describe('the name a person is known by, under his name in the nasab', () => {
  it('comes from a fact the person\'s entry quotes, so it carries that fact\'s page', () => {
    expect(knownAs(PROPHET)).toBe('رسول الله ﷺ');
    expect(knownAs('abu-bakr-as-siddiq')).toBe('أبو بكر');
    expect(knownAs('umar-ibn-al-khattab')).toBe('الفاروق');
  });

  it('is left out for anyone the list does not name', () => {
    expect(knownAs('uthman-ibn-affan')).toBeUndefined();
  });
});
