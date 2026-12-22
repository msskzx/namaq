import peopleJsonFile from '../data/tarajim/people.json';
import { pageSources, type AppPerson } from '../tarajim';
import { bareName, boxName, gapLine, lineOf, sameName, type LineName } from '../tarajimLine';
import { shuffle, type Random } from './random';
import { uniqueSources } from './sources';
import { BOX_ASKED as ASKED, type ChoiceKind, type ChoiceQuestion } from './choiceKinds';
import { dataOf } from '../appData';
import { POOLS } from './poolData';


export const TARAJIM_NASAB_FILL = 'TARAJIM_NASAB_FILL';
export const TARAJIM_NASAB_FILL_NAME = 'أكمل النسب';
const BOXES = 8;
const FEWEST = 4;
const CHOICES = 4;

const allPeople = () => dataOf(peopleJsonFile) as AppPerson[];
const PROPHET = 'prophet-muhammad';
const nameOf = (person: AppPerson) => (person.slug === PROPHET && !person.name.includes('ﷺ') ? `${person.name} ﷺ` : person.name);
export const ownName = (name: string) => name.split(/\s+(?:بن|بنت|ابن|ابنة)\s+/u)[0].trim();
const HIS = new Set(['محمد', 'احمد'].map(bareName));
const shape = (name: string) => `${/^(?:أبو|ذو|عبد|امرؤ) /u.exec(name)?.[0] ?? ''}${name.split(' ').length}`;
const same = (a: string, b: string) => a === b || ((a.length < b.length ? b.includes(a) : a.includes(b)) && sameName(a, b));
const skeleton = (bare: string) => bare.replace(/^ال/u, '').replace(/(?!^)[اويه]/gu, '');

function told(text: string, name: string) {
  const shown = bareName(boxName(text)).split(' ');
  const asked = bareName(boxName(name));
  if (` ${shown.join(' ')} `.includes(` ${asked} `)) return true;
  const stem = skeleton(asked);
  return !asked.includes(' ') && stem.length > 1 && shown.some(word => /^ال.+ي$/u.test(word) && skeleton(word.slice(0, -1)) === stem);
}

function agreed(line: string[], k: number, others: string[][]) {
  if (k < 2) return true;
  const [a, b, c] = [line[k - 2], line[k - 1], line[k]];
  return others.every(other => other.every((name, j) => j + 2 >= other.length || name !== a || other[j + 1] !== b || same(other[j + 2], c)));
}

export type Father = { name: string; bare: string; depths: number[] };
function fathersOf(lines: Map<string, LineName[]>): Father[] {
  const all = new Map<string, Father>();
  for (const line of lines.values()) line.slice(1).forEach((father, i) => {
    const name = boxName(father.name);
    const bare = bareName(name);
    if (HIS.has(bare)) return;
    const seen = all.get(bare) ?? { name, bare, depths: [] };
    if (!seen.depths.includes(i + 1)) seen.depths.push(i + 1);
    all.set(bare, seen);
  });
  return [...all.values()];
}

const slugMaps = new WeakMap<AppPerson[], Map<string, AppPerson>>();
function bySlugOf(people: AppPerson[]) {
  let found = slugMaps.get(people);
  if (!found) slugMaps.set(people, (found = new Map(people.map(person => [person.slug, person]))));
  return found;
}

const fathersFor = new WeakMap<AppPerson[], Father[]>();
export function nasabFathers(people: AppPerson[] = allPeople()): Father[] {
  let found = fathersFor.get(people);
  if (!found) fathersFor.set(people, (found = fathersOf(new Map(people.map(person => [person.slug, lineOf(person, people)])))));
  return found;
}

type Fill = { person: AppPerson; names: string[]; asked: number[]; sources: ReturnType<typeof uniqueSources>; whole: string[]; others: Father[] };
function fillOf(person: AppPerson, people: AppPerson[], fathers: Father[]): Fill | null {
  const bySlug = bySlugOf(people);
  const full = lineOf(person, people);
  const line = full.slice(0, BOXES);
  if (line.length < FEWEST) return null;
  const shown = nameOf(person);
  const names = line.map((father, i) => (i === 0 ? ownName(shown) : boxName(father.name)));
  const asked = names.flatMap((name, k) => (k > 0 && !told(shown, name) && !names.some((other, i) => i !== k && same(bareName(other), bareName(name))) ? [k] : []));
  const sources = uniqueSources([...new Set(line.map(father => father.from))].flatMap(slug => {
    const entry = bySlug.get(slug)?.fullName;
    return entry ? pageSources(entry.refs, { text: entry.text }) : [];
  }));
  if (sources.length === 0) return null;
  const whole = full.map(father => bareName(boxName(father.name)));
  const shownWords = new Set(bareName(boxName(shown)).split(' '));
  const others = fathers.filter(father => !whole.some(own => same(own, father.bare)) && !told(shown, father.name)
    && !(/^ابو /u.test(father.bare) && father.bare.split(' ').slice(1).some(word => shownWords.has(word))));
  return { person, names, asked, sources, whole, others };
}

function wrongOf({ names, others }: Fill, k: number) {
  const answer = names[k];
  const ranked = others.filter(father => shape(father.name) === shape(answer))
    .map(father => ({ name: father.name, bare: bareName(father.name), near: Math.min(...father.depths.map(depth => Math.abs(depth - k))) }))
    .sort((a, b) => a.near - b.near);
  const distinct: typeof ranked = [];
  for (const each of ranked) {
    if (distinct.length >= CHOICES - 1 && each.near > distinct[distinct.length - 1].near) break;
    if (!distinct.some(other => same(other.bare, each.bare))) distinct.push(each);
  }
  return distinct;
}

export function nasabFillIds(people: AppPerson[] = allPeople()): string[] {
  const fathers = nasabFathers(people);
  const fills = people.flatMap(person => fillOf(person, people, fathers) ?? []);
  const bares = new Map(fills.map(fill => [fill.person.slug, fill.whole]));
  const allLines = new Map(people.map(person => [person.slug, bares.get(person.slug) ?? lineOf(person, people).map(father => bareName(boxName(father.name)))]));
  return fills.flatMap(fill => {
    const otherLines = [...allLines].filter(([slug]) => slug !== fill.person.slug).map(([, other]) => other);
    return fill.asked.filter(k => agreed(fill.whole.slice(0, BOXES), k, otherLines) && wrongOf(fill, k).length >= CHOICES - 1).map(k => `${fill.person.slug}:${k}`);
  });
}

const storedFills = new Map<string, Fill>();
function storedFill(slug: string) {
  let fill = storedFills.get(slug);
  if (!fill) storedFills.set(slug, (fill = fillOf(bySlugOf(allPeople()).get(slug)!, allPeople(), POOLS.nasabFathers)!));
  return fill;
}

export function nasabFillQuestion(id: string, people: AppPerson[] = allPeople(), random: Random = Math.random): ChoiceQuestion {
  const [slug, at] = id.split(':');
  const k = Number(at);
  const fill = people === allPeople() ? storedFill(slug) : fillOf(bySlugOf(people).get(slug)!, people, nasabFathers(people))!;
  const answer = fill.names[k];
  const distinct = wrongOf(fill, k);
  const nears = [...new Set(distinct.map(each => each.near))];
  const wrong = nears.flatMap(near => shuffle(distinct.filter(each => each.near === near), random)).slice(0, CHOICES - 1).map(each => each.name);
  return {
    key: `${TARAJIM_NASAB_FILL}:${slug}:${k}`,
    family: TARAJIM_NASAB_FILL,
    promptArabic: TARAJIM_NASAB_FILL_NAME,
    boxes: fill.names.map((name, i) => (i === k ? ASKED : name)),
    nasabLine: gapLine(fill.person.sex, fill.names, k),
    choices: shuffle([answer, ...wrong], random).map(name => ({ value: name, labelArabic: name })),
    correctAnswer: answer,
    sources: fill.sources,
    look: { view: 'person' as const, slug },
    evidence: { claimKeys: [] },
  };
}

export function nasabFillQuestions(people: AppPerson[] = allPeople(), random: Random = Math.random): ChoiceQuestion[] {
  return nasabFillIds(people).map(id => nasabFillQuestion(id, people, random));
}

export const tarajimNasabFill: ChoiceKind = {
  id: TARAJIM_NASAB_FILL,
  name: TARAJIM_NASAB_FILL_NAME,
  party: true,
  questions: (_scope, _difficulty, random, limit = Infinity) => shuffle(POOLS.nasabFill, random).slice(0, limit).map(id => nasabFillQuestion(id, allPeople(), random)),
  count: () => POOLS.nasabFill.length,
};
