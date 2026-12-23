import { describe, expect, it } from 'vitest';
import { bareName } from './tarajimLine';
import { bookText } from './bookText';
import { cardNames, kunyaFacts, laqabFacts, nameParts, namePassages, nameSayings, quotesFullName } from './tarajimNames';
import { allPeople } from './peopleDirectory';
const peopleJson = allPeople();
import type { AppPerson } from './tarajim';

const people = peopleJson as unknown as AppPerson[];
const cards = [...kunyaFacts(people), ...laqabFacts(people)];

describe('name card lines (owner 2026-12-13: a card never says the same name twice)', () => {
  it('drops our full-name line exactly when al-Dhahabi\'s quoted line already holds it', () => {
    const quoting = cards.filter(card => quotesFullName(card.person, card.fact));
    expect(quoting.length).toBeGreaterThan(0);
    expect(cards.length).toBeGreaterThan(quoting.length);
    for (const { person, fact } of quoting) {
      expect(namePassages(fact).length).toBeGreaterThan(0);
      expect((fact.sentences ?? []).some(text => bareName(text).includes(bareName(person.fullName!.text)))).toBe(true);
    }
  });
});

describe('name pills on the person card (owner 2026-12-19: a pill that does nothing is a design bug)', () => {
  it('gives every laqab and title pill a book sentence that holds the name, to show when it is tapped', () => {
    const named = people.flatMap(person => cardNames(person));
    expect(named.some(name => name.shared)).toBe(true);
    expect(named.some(name => !name.shared)).toBe(true);
    for (const name of named) {
      const shown = nameSayings(name);
      expect(shown.length, name.name).toBeGreaterThan(0);
      for (const { said, lit } of shown) for (const part of lit) expect(bookText(said.text), name.name).toContain(part);
      expect(name.facts.flatMap(nameParts).some(part => shown.some(({ said }) => bookText(said.text).includes(part))), name.name).toBe(true);
    }
  });
});
