import { describe, expect, it } from 'vitest';
import { allPeople } from './peopleDirectory';
const people = allPeople();
import { ayahGroups, ayatByQuote, type AppPerson } from './tarajim';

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

  it('show each ayah once, with every quote given for it under that one ayah', () => {
    const all = (people as AppPerson[]).filter(person => person.ayat.length);
    const shared = all.filter(person => ayatByQuote(person.ayat).flatMap(group => group.keys).length > new Set(person.ayat.map(fact => fact.value)).size);
    expect(shared.length).toBeGreaterThan(0);
    for (const person of all) {
      const groups = ayahGroups(person.ayat);
      const shown = groups.flatMap(group => group.keys);
      expect(new Set(shown).size, person.slug).toBe(shown.length);
      expect([...shown].sort(), person.slug).toEqual([...new Set(person.ayat.map(fact => fact.value as string))].sort());
      for (const group of groups) for (const quote of group.quotes) expect(group.keys, person.slug).toEqual(expect.arrayContaining(quote.keys));
      const quotes = groups.flatMap(group => group.quotes.flatMap(quote => quote.facts.map(fact => `${fact.kind} ${fact.text}`)));
      expect([...quotes].sort(), person.slug).toEqual(ayatByQuote(person.ayat).flatMap(group => group.facts.map(fact => `${fact.kind} ${fact.text}`)).sort());
    }
  });
});
