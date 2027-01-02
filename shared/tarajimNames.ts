import namesSkip from './data/tarajim/namesQuizSkip.json';
import { bareName } from './tarajimLine';
import { passage, type Passage } from './bookText';
import { kunyaName, type AppPerson, type PersonFact, type TieQuote } from './tarajim';

type Reading = Pick<PersonFact, 'text' | 'id' | 'anonymous' | 'disputed'>;
type Bearer<F extends Reading> = { slug: string; name: string; kunya: F[]; laqab: F[]; titles: (F & { shared?: boolean })[] };
export type NameFact<P = AppPerson, F = PersonFact> = { person: P; name: string; fact: F };

const PROPHET = 'prophet-muhammad';
const SKIP: Record<string, string> = namesSkip.skip;
const plainWords = (text: string) => ` ${text.split(/\s+/u).map(bareName).join(' ')} `;
export const inName = (person: { name: string }, name: string) => plainWords(person.name).includes(plainWords(name));
export const agreed = (fact: Pick<Reading, 'anonymous' | 'disputed'>) => !fact.anonymous && !fact.disputed;
const settled = (fact: Reading) => agreed(fact) && !(fact.id && SKIP[fact.id]);

export function kunyaFacts<P extends Bearer<Reading>>(people: readonly P[]): NameFact<P, P["kunya"][number]>[] {
  return people.flatMap(person => {
    if (person.slug === PROPHET || person.kunya.length !== 1 || !settled(person.kunya[0])) return [];
    const name = kunyaName(person.kunya[0].text);
    const shown = new Set(bareName(person.name).split(' '));
    const after = bareName(name).split(' ').slice(1);
    const unclear = shown.size === 1 && people.some(other => other !== person && bareName(other.name).split(' ')[0] === bareName(person.name));
    return inName(person, name) || /^(?:أبو|أم|ابن) /u.test(person.name) || after.some(word => shown.has(word)) || unclear ? [] : [{ person, name, fact: person.kunya[0] }];
  });
}

export function laqabFacts<P extends Bearer<Reading>>(people: readonly P[]): NameFact<P, P["kunya"][number]>[] {
  return people.flatMap(person => {
    if (person.slug === PROPHET) return [];
    const facts = [...person.laqab, ...person.titles.filter(title => !title.shared)];
    const seen = new Set<string>();
    return facts.flatMap(fact => {
      const name = kunyaName(fact.text);
      if (!settled(fact) || /^أن/u.test(name) || name.split(' ').length > 4 || inName(person, name) || seen.has(bareName(name))) return [];
      seen.add(bareName(name));
      return [{ person, name, fact }];
    });
  });
}

export const ENTRY_NUMBER = /^[٠-٩]+ - /u;

export const nameParts = (fact: PersonFact): string[] => fact.text.split('؛ ').filter(Boolean);

const nameSentences = (fact: PersonFact): string[] => {
  const parts = nameParts(fact);
  return [...new Set(fact.sentences ?? [])].filter(text => parts.some(part => text.includes(part))).map(text => text.replace(ENTRY_NUMBER, ''));
};
const sentencePassage = (fact: PersonFact, text: string) => passage('siyar', Number(fact.refs[0]?.page ?? 0), text, true);

export const namePassages = (fact: PersonFact): Passage[] => nameSentences(fact).map(text => sentencePassage(fact, text));

export const tiePassages = ({ text, refs }: Pick<TieQuote, 'text' | 'refs'>): Passage[] =>
  text.split('» «').filter(Boolean).map(words => passage('siyar', Number(refs[0]?.page ?? 0), words, true));

export function nameSayings(name: CardName): { said: Passage; lit: string[] }[] {
  const sayings = new Map<string, { said: Passage; lit: string[] }>();
  for (const fact of name.facts) {
    for (const text of nameSentences(fact)) {
      if (!sayings.has(text)) sayings.set(text, { said: sentencePassage(fact, text), lit: nameParts(fact).filter(part => part !== text && text.includes(part)) });
    }
  }
  return [...sayings.values()];
}

export type CardName = { key: string; name: string; facts: PersonFact[]; title?: string; shared: boolean };

export const laqabKey = (name: string) => `laqab:${bareName(name)}`;

export function cardNames(person: AppPerson): CardName[] {
  const laqabs = new Map<string, CardName>();
  for (const fact of person.laqab) {
    const name = kunyaName(fact.text);
    const key = bareName(name);
    if (person.titles.some(title => bareName(title.name) === key)) continue;
    const seen = laqabs.get(key);
    if (seen) seen.facts.push(fact); else laqabs.set(key, { key: laqabKey(name), name, facts: [fact], shared: false });
  }
  return [...laqabs.values(), ...person.titles.map(title => ({ key: `title:${title.title}`, name: title.name, facts: [title], title: title.title, shared: !!title.shared }))];
}

export const quotesFullName = (person: AppPerson, fact: PersonFact) => !!person.fullName
  && (fact.sentences ?? []).some(text => text.includes(fact.text) && bareName(text.replace(ENTRY_NUMBER, '')).includes(bareName(person.fullName!.text)));

export const laqabsOf = (person: AppPerson): NameFact[] => laqabFacts([person]);
export const kunyasOf = (person: AppPerson): NameFact[] => kunyaFacts([person]);
