import { inAppOrder, type AppPerson, type PersonFact, type PersonTitle } from '@shared/tarajim';
import { byVolume, heldGroups as heldIn, kunyaLine, personLine, unvowelled } from '@shared/tarajimGroups';
import { bareName, matchesQuery, namesHay } from '@shared/tarajimLine';
import { chainBetween, genitive, peopleGraph } from '@shared/tarajimGraph';
import peopleJsonFile from '@shared/data/tarajim/people.json';
import tiePairsJson from '@shared/tarajimTiePairs.json';
import { dataOf } from '@shared/appData';
import { once } from '@shared/once';

export const PROPHET = 'prophet-muhammad';

export const allPeople = once((): AppPerson[] => inAppOrder(dataOf(peopleJsonFile) as AppPerson[]));

const bySlug = once(() => new Map(allPeople().map(person => [person.slug, person])));
export const findPerson = (slug: string) => bySlug().get(slug);

export const tiesGraph = once(() => peopleGraph(allPeople()));

export const TIE_PAIRS: readonly string[] = tiePairsJson;
const tieSet = new Set(TIE_PAIRS);

export function tiePair(id: string) {
  if (!tieSet.has(id)) return undefined;
  const [a, b] = id.split(',');
  const steps = chainBetween(tiesGraph(), a, b);
  return steps ? { a, b, steps } : undefined;
}

export function personName(person: { slug: string; name: string }) {
  if (person.slug === PROPHET) return person.name.includes('ﷺ') ? person.name : `${person.name} ﷺ`;
  const vowelled = bySlug().get(person.slug)?.vowelled;
  return vowelled && bareName(vowelled) === bareName(person.name) ? vowelled : person.name;
}

export const sentenceName = (person: { slug: string; name: string }) => unvowelled(personName(person));

export const ofName = (person: { slug: string; name: string }) => genitive(sentenceName(person));

export function nameCut(name: string, cut: (bare: string) => string) {
  const bare = unvowelled(name);
  const own = cut(bare);
  if (own === bare) return name;
  return name.split(/\s+/u).slice(0, own.split(/\s+/u).filter(Boolean).length).join(' ');
}

export const PROPHET_PAGE_TITLE = 'محمد رسول الله ﷺ';
export const pageTitle = (person: AppPerson) => (person.slug === PROPHET ? PROPHET_PAGE_TITLE : personName(person));

const PROPHET_TITLE = { fact: 'siyar-sira-prophet#a_t_rasul', said: 'رسول الله ﷺ' };

export function knownAs(slug: string): string | undefined {
  const person = findPerson(slug);
  if (!person) return undefined;
  if (slug !== PROPHET) return person.name;
  return [...person.kunya, ...person.laqab, ...person.titles].some(fact => fact.id === PROPHET_TITLE.fact) ? PROPHET_TITLE.said : undefined;
}

export const titleLabel = (title: PersonTitle) => (title.disputed ? `${title.name} (على خلاف)` : title.name);

export const titleLine = (key: string) => (person: AppPerson) =>
  [kunyaLine(person), person.titles.some(t => t.title === key && t.disputed) ? 'على خلاف' : ''].filter(Boolean).join('، ');

export function titleFilters(people: AppPerson[] = allPeople()) {
  const seen = new Map<string, string>();
  for (const person of people) for (const title of person.titles) if (title.shared && !seen.has(title.title)) seen.set(title.title, title.name);
  return [...seen].map(([key, name]) => ({ key, name }));
}

export function searchPeople(query: string, title?: string, people: AppPerson[] = allPeople()) {
  return people.filter(person => {
    if (title && !person.titles.some(t => t.title === title)) return false;
    return !query.trim() || matchesQuery(namesHay(person), query);
  });
}

export const refsOf = (facts: PersonFact[]) => facts.flatMap(fact => fact.refs);

export const heldGroups = () => heldIn(allPeople());

export { byVolume, kunyaLine, personLine, unvowelled };
