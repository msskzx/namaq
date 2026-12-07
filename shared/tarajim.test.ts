import { describe, expect, it } from 'vitest';
import people from './data/tarajim/people.json';
import { ayatByQuote, type AppPerson } from './tarajim';

describe("a person's ayat", () => {
  it('show each quote once, over exactly the ayat it is given for', () => {
    const all = (people as AppPerson[]).filter(person => person.ayat.length);
    expect(all.length).toBeGreaterThan(0);
    for (const person of all) {
      const groups = ayatByQuote(person.ayat);
      for (const group of groups) {
        for (const fact of group.facts) {
          const given = person.ayat.filter(other => other.text === fact.text && other.kind === fact.kind).map(other => other.value);
          expect([...group.keys].sort(), `${person.slug}: ${fact.text}`).toEqual([...new Set(given)].sort());
        }
      }
      const shown = groups.flatMap(group => group.facts.map(fact => `${fact.kind} ${fact.text}`));
      expect(new Set(shown).size, person.slug).toBe(shown.length);
      expect([...new Set(shown)].sort(), person.slug).toEqual([...new Set(person.ayat.map(fact => `${fact.kind} ${fact.text}`))].sort());
      const groupKeys = groups.map(group => group.keys.join(' '));
      expect(new Set(groupKeys).size, person.slug).toBe(groupKeys.length);
    }
  });
});
