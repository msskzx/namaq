import { allPeople } from '../peopleDirectory';
import type { AppPerson } from '../tarajim';
import { gapLine } from '../tarajimLine';
import { shuffle, type Random } from './random';
import { nasabFathers as fathers, nasabFillIds as fillIds, fillOf, bySlugOf, wrongOf, type Fill } from './lineagePool';
import { BOX_ASKED as ASKED, type ChoiceKind, type ChoiceQuestion } from './choiceKinds';
import { pool } from './poolReader';


export const TARAJIM_NASAB_FILL = 'TARAJIM_NASAB_FILL';
export const TARAJIM_NASAB_FILL_NAME = 'أكمل النسب';
const CHOICES = 4;
export { ownName, type Father } from './lineagePool';
export const nasabFathers = (people: AppPerson[] = allPeople()) => fathers(people);
export const nasabFillIds = (people: AppPerson[] = allPeople()) => fillIds(people);

const storedFills = new Map<string, Fill>();
function storedFill(slug: string) {
  let fill = storedFills.get(slug);
  if (!fill) storedFills.set(slug, (fill = fillOf(bySlugOf(allPeople()).get(slug)!, allPeople(), pool('nasabFathers'))!));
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
  questions: (_scope, _difficulty, random, limit = Infinity) => shuffle(pool('nasabFill'), random).slice(0, limit).map(id => nasabFillQuestion(id, allPeople(), random)),
  count: () => pool('nasabFill').length,
};
