import { inAppOrder, type AppPerson, type PersonFact } from '@shared/tarajim';
import { byVolume, heldGroups as heldIn, personLine, unvowelled } from '@shared/tarajimGroups';
import { bareName, lineOf, meetingOf } from '@shared/tarajimLine';
import { nameSearch } from '@shared/search/names';
import { chainBetween, genitive, peopleGraph } from '@shared/tarajimGraph';
import { allPeople as directory } from '@shared/peopleDirectory';
import { pool } from '@shared/quiz/poolReader';
import { once } from '@shared/once';

export const PROPHET = 'prophet-muhammad';

export const allPeople = once((): AppPerson[] => inAppOrder(directory()));

const bySlug = once(() => new Map(allPeople().map(person => [person.slug, person])));
export const findPerson = (slug: string) => bySlug().get(slug);

export function nasabSlugs(person: AppPerson): string[] {
  const prophet = findPerson(PROPHET);
  const meets = prophet && person.slug !== PROPHET && meetingOf(lineOf(prophet, allPeople()), lineOf(person, allPeople()));
  return meets ? [PROPHET, person.slug] : [person.slug];
}

export const tiesGraph = once(() => peopleGraph(allPeople()));

export const tiePairs = () => pool('ties');
const tieSet = once(() => new Set(tiePairs()));

export function tiePair(id: string) {
  if (!tieSet().has(id)) return undefined;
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

export const titlesHeading = (person: { slug: string; sex?: string }) =>
  person.slug === PROPHET ? 'أسماؤه وألقابه' : person.sex === 'FEMALE' ? 'ألقابها' : 'ألقابه';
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


export const inDispute = (person: AppPerson, title: string) => person.titles.some(held => held.title === title && held.disputed);

export function titleFilters(people: AppPerson[] = allPeople()) {
  const seen = new Map<string, string>();
  for (const person of people) for (const title of person.titles) if (title.shared && !seen.has(title.title)) seen.set(title.title, title.name);
  return [...seen].map(([key, name]) => ({ key, name }));
}

const entryPages = ({ entry }: AppPerson) => (entry.toVolume ? Infinity : Number(entry.to) - Number(entry.from) + 1);

const peopleNamed = nameSearch<AppPerson>(person => [
  pageTitle(person), person.kunya.map(({ text }) => text), person.laqab.map(({ text }) => text), person.titles.map(({ name }) => name), person.fullName?.text,
], entryPages);

const subjectNames = new Set([
  'siyar-v4-76-bilal#a_bl_variant',
  'siyar-v4-91-salman-al-farisi#a_48', 'siyar-v4-91-salman-al-farisi#a_53',
  'siyar-v5-3-abu-rafi#a_12', 'siyar-v5-3-abu-rafi#a_17',
  'siyar-v6-4-abu-rifaah#a_rf_variant',
  'siyar-v6-11-abu-barzah#a_bz_variant_amr', 'siyar-v6-11-abu-barzah#a_bz_variant_aidh',
  'siyar-v6-11-abu-barzah#a_bz_variant_ibn_nadlah', 'siyar-v6-11-abu-barzah#a_bz_variant_khalid',
  'siyar-v6-17-abdullah-ibn-amr#a_aa_variant',
  'siyar-v6-57-wathilah#a_wa13',
  'siyar-v6-92-ghudayf-ibn-al-harith#a_gh_variant',
]);

const alternate = nameSearch<PersonFact>(fact => [fact.text]);

export function searchPeople(query: string, title?: string, people: AppPerson[] = allPeople()) {
  const within = title ? people.filter(person => person.titles.some(held => held.title === title)) : people;
  const primary = peopleNamed(within, query);
  if (primary.length === within.length) return primary;
  const owners = new Map<PersonFact, AppPerson>();
  for (const person of within) {
    const variants = person.nameVariants.filter(fact => fact.id && subjectNames.has(fact.id));
    for (const fact of [...(person.otherNames ?? []), ...variants]) {
      if (fact.refs.length && (!fact.disputed || fact.by.length)) owners.set(fact, person);
    }
  }
  const others = alternate([...owners.keys()], query).map(fact => owners.get(fact)!);
  return [...new Set([...primary, ...others])];
}

export const refsOf = (facts: PersonFact[]) => facts.flatMap(fact => fact.refs);

export const heldGroups = () => heldIn(allPeople());

export const personOrder = once(() => byVolume(allPeople()).flatMap(part => part.people));

export type Among = { title?: string; find?: string; people?: string };

export function peopleAmong({ title, find = '', people }: Among): readonly AppPerson[] {
  if (people) return people.split(',').flatMap(slug => findPerson(slug) ?? []);
  return find || title ? searchPeople(find, title) : personOrder();
}

export { byVolume, personLine, unvowelled };
