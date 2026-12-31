import { allLife } from '../history';
import otherYears from '../data/tarajim/otherYears.json';
import { allPeople } from '../peopleDirectory';
import { pageSources, type AppPerson, type PersonFact } from '../tarajim';
import type { AppLife, AppLifeEntry } from '../events/life';
import { yearsName } from './yearsName';
import { genitive } from '../tarajimGraph';
import { fixedOrder, shuffle, type Random } from './random';
import type { ChoiceKind, ChoiceQuestion } from './choiceKinds';
import { citeSource, uniqueSources, type QuizSource } from './sources';
import { storyNamed } from './quoted';

export const TARAJIM_LIFE = 'TARAJIM_LIFE';
export const TARAJIM_LIFE_NAME = 'في أي سنة كان؟';
const CHOICES = 4;

const nameOf = (person: AppPerson) => (person.slug === 'prophet-muhammad' && !person.name.includes('ﷺ') ? `${person.name} ﷺ` : person.name);

export type Dated = { key: string; name: string; story?: true; years: number[]; sources: QuizSource[]; slug: string; mark: string };

export { yearsName } from './yearsName';

const was = (name: string) => (/^\S+ة(\s|$)/u.test(name) ? 'كانت' : 'كان');

const TELLS_ITS_YEAR = /(?:^|\s)سنة\s/u;
const DEATH = 'death:';

type Other = { things: string[]; years?: number[]; from?: number; to?: number };
export const yearsOf = ({ years, from = 1, to = 0 }: Other) => years ?? Array.from({ length: to - from + 1 }, (_, i) => from + i);
const NOT_ASKED: Record<string, string> = otherYears.notAsked;
const SAID = new Map<string, Set<number>>();
for (const other of otherYears.others as Other[]) {
  for (const key of other.things) SAID.set(key, new Set([...(SAID.get(key) ?? []), ...yearsOf(other)]));
}
export const saidBySome = (thing: Dated, year: number) => SAID.get(thing.key)?.has(year) ?? false;

export function datedThings(people: AppPerson[] = allPeople(), life: AppLife = allLife()): Dated[] {
  const things = new Map<string, Dated>();
  for (const person of people) {
    for (const entry of (life[person.slug] ?? []) as AppLifeEntry[]) {
      const key = `${entry.kind}:${entry.slug}`;
      if (entry.kind === 'battle' || !entry.year || entry.year.others?.length || things.has(key) || TELLS_ITS_YEAR.test(entry.name)) continue;
      const { name } = entry;
      things.set(key, { key, name, ...(entry.kind === 'story' && { story: true as const }), years: [entry.year.value], sources: entry.year.refs.map(citeSource), slug: person.slug, mark: key });
    }
    const deaths = person.died.year.filter((fact): fact is PersonFact & { value: number } => typeof fact.value === 'number');
    if (deaths.length) {
      things.set(`${DEATH}${person.slug}`, {
        key: `${DEATH}${person.slug}`, name: `وفاة ${genitive(nameOf(person))}`, years: deaths.map(fact => fact.value),
        sources: deaths.flatMap(fact => pageSources(fact.refs, { text: fact.text })), slug: person.slug, mark: 'own:death',
      });
    }
  }
  return [...things.values()].filter(thing => !(thing.key in NOT_ASKED));
}

const NEAREST = 5;
const isDeath = (thing: Dated) => thing.key.startsWith(DEATH);
export const leastApart = (thing: Dated) => (isDeath(thing) || thing.years.some(year => year < 1) ? 4 : 2);

export type Pools = { deaths: number[]; events: number[] };
export const poolsOf = (things: Dated[]): Pools => {
  const yearsIn = (some: Dated[]) => [...new Set(some.flatMap(thing => thing.years))].filter(year => year > 0);
  return { deaths: yearsIn(things.filter(isDeath)), events: yearsIn(things.filter(thing => !isDeath(thing))) };
};

export function wrongYears(thing: Dated, pools: Pools) {
  const given = [...new Set(thing.years)].sort((a, b) => a - b);
  if (given.length > 2) return null;
  const off = (year: number) => Math.min(...given.map(each => Math.abs(year - each)));
  const far = (year: number) => off(year) >= leastApart(thing) && !saidBySome(thing, year);
  const gap = given.length === 2 ? given[1] - given[0] : 0;
  const years = (isDeath(thing) ? pools.deaths : pools.events).filter(year => far(year) && (!gap || far(year + gap)))
    .sort((a, b) => off(a) - off(b) || a - b).slice(0, NEAREST);
  return years.length < CHOICES - 1 ? null : { given, gap, years };
}

export function yearQuestion(thing: Dated, pools: Pools, random: Random): ChoiceQuestion | null {
  const found = wrongYears(thing, pools);
  if (!found) return null;
  const { given, gap, years } = found;
  const wrong = fixedOrder(years, thing.key, String).slice(0, CHOICES - 1).map(year => (gap ? [year, year + gap] : [year]));
  const choices = shuffle([given, ...wrong], random);
  return {
    key: `${TARAJIM_LIFE}:${thing.key}`,
    family: TARAJIM_LIFE,
    promptArabic: thing.story ? `في أي سنة كانت ${storyNamed(thing.name)}؟` : `في أي سنة ${was(thing.name)} ${thing.name}؟`,
    choices: choices.map((each, i) => ({ value: String(i), labelArabic: yearsName(each) })),
    correctAnswer: String(choices.indexOf(given)),
    ...(choices.flat().every(year => year > 0) && { drawing: { kind: 'years' as const, years: Object.fromEntries(choices.map((each, i) => [i, each])) } }),
    sources: uniqueSources(thing.sources),
    look: { view: 'person', slug: thing.slug, mark: { life: thing.mark } },
    evidence: { claimKeys: [] },
  };
}

export function lifeQuestions(people: AppPerson[] = allPeople(), random: Random = Math.random): ChoiceQuestion[] {
  const things = datedThings(people);
  const pools = poolsOf(things);
  return things.map(thing => yearQuestion(thing, pools, random)).filter((q): q is ChoiceQuestion => q !== null);
}

let dated: { things: Dated[]; pools: Pools } | undefined;
function appDated() {
  if (!dated) {
    const things = datedThings(allPeople());
    const pools = poolsOf(things);
    dated = { things: things.filter(thing => wrongYears(thing, pools)), pools };
  }
  return dated;
}

export const tarajimLife: ChoiceKind = {
  id: TARAJIM_LIFE,
  name: TARAJIM_LIFE_NAME,
  party: true,
  questions: (_scope, _difficulty, random, limit = Infinity) => {
    const { things, pools } = appDated();
    return shuffle(things, random).slice(0, limit).map(thing => yearQuestion(thing, pools, random)!);
  },
  count: () => appDated().things.length,
};
