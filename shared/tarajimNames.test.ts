import { describe, expect, it } from 'vitest';
import { bareName } from './tarajimLine';
import { kunyaFacts, laqabFacts, namePassages, quotesFullName } from './tarajimNames';
import peopleJson from './data/tarajim/people.json';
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
