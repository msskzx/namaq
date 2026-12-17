import { describe, expect, it } from 'vitest';
import { nasab, SPOKEN, UMAR_PAGES } from './umar';

describe('the Umar scene follows the recording', () => {
  it('plays every spoken word after the one before it, so no name shows before its turn', () => {
    SPOKEN.slice(1).forEach(([text, at], i) => expect(at, text).toBeGreaterThan(SPOKEN[i][1]));
    UMAR_PAGES.slice(1).forEach((page, i) => expect(page.from, page.name).toBe(UMAR_PAGES[i].to));
  });

  it('keeps a two-word name as one row (owner: «عَبْدِ العُزَّى», «عَبْدِ اللهِ»), from عُمَرُ to عَدْنَانَ, each after its «بن»', () => {
    const names = nasab();
    expect(names[0].text).toBe('عُمَرُ');
    expect(names.at(-1)!.text).toBe('عَدْنَانَ');
    expect(names.map(name => name.text)).toEqual(expect.arrayContaining(['عَبْدِ العُزَّى', 'عَبْدِ اللهِ']));
    for (const name of names.slice(1)) expect(name.son?.[1], name.text).toBeLessThan(name.at);
    expect(names.filter(name => name.accent).map(name => name.text), 'red means Umar alone (owner)').toEqual(['عُمَرُ']);
  });
});
