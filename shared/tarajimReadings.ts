import { counted, num } from './quran/arabicNumber';
import { unvowelled } from './tarajimGroups';
import type { PersonFact } from './tarajim';

export const either = (values: readonly string[]) => [...new Set(values)].join(' أو ');

const numbersOf = (facts: readonly PersonFact[]) => [...new Set(facts.flatMap(fact => (typeof fact.value === 'number' ? [fact.value] : [])))];
const wordsOf = (facts: readonly PersonFact[]) => facts.flatMap(fact => (typeof fact.value === 'number' ? [] : [unvowelled(fact.text).trim()]));

export function yearsOf(facts: readonly PersonFact[]) {
  const years = numbersOf(facts);
  return either([...(years.length ? [`سنة ${years.map(num).join(' أو ')}هـ`] : []), ...wordsOf(facts)]);
}

export function agesOf(facts: readonly PersonFact[]) {
  const ages = numbersOf(facts);
  const last = ages.at(-1);
  return either([...(last === undefined ? [] : [[...ages.slice(0, -1).map(num), counted(last, ['سنة', 'سنتين', 'سنين'])].join(' أو ')]), ...wordsOf(facts)]);
}

export const wordsEither = (facts: readonly PersonFact[]) => either(wordsOf(facts));
export const placesOf = (facts: readonly PersonFact[]) => either(facts.map(fact => unvowelled(fact.text).trim().replace(/^ب(?=ال)/u, '')));
