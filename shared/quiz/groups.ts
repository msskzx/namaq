import { allPeople } from '../peopleDirectory';
import { TITLE_COUNTS } from '../peopleCards';
import { pageSources, type AppPerson } from '../tarajim';
import { bareName } from '../tarajimLine';
import { PICKS, type ChoiceKind, type ChoiceQuestion } from './choiceKinds';
import { nameOf, plain } from './personName';
import { fixedOrder, shuffle, type Random } from './random';
import { uniqueSources } from './sources';

export const TARAJIM_GROUP = 'TARAJIM_GROUP';
export const TARAJIM_GROUP_NAME = 'مجموعات الصحابة';
export const GROUP_CHOICES = 6;

type Group = { title: string; prompt: string; each: number; label: (person: AppPerson) => string; near: (person: AppPerson) => boolean };

const holds = (person: AppPerson, title: string) => person.titles.some(each => each.title === title && !each.disputed);
const PROPHET = 'prophet-muhammad';
const wifeOf = (person: AppPerson) => person.sex === 'FEMALE' && person.spouses.length > 0;
export const TENTH_IN_SOME = { slug: 'abdullah-ibn-masud', book: 'الاستيعاب', volume: 3, page: '988' } as const;
const ownName = (person: AppPerson) => plain(person.name).replace(/\s(?:بنت|بن|ابنة|ابن)\s.*$/u, '');

export const ASKED_GROUPS: readonly Group[] = [
  { title: 'the-ten-promised-paradise', prompt: 'من كان من العشرة المبشرين بالجنة؟ اختر كل ما يصح.', each: 12, label: nameOf,
    near: person => person.sex === 'MALE' && holds(person, 'al-sabiqoon') && person.slug !== TENTH_IN_SOME.slug },
  { title: 'mother-of-believers', prompt: 'من كانت من أمهات المؤمنين؟ اختر كل ما يصح.', each: 12, label: nameOf,
    near: person => wifeOf(person) && !person.spouses.some(link => link.slug === PROPHET) },
  { title: 'daughter-of-prophet', prompt: 'أيّ هذه من أسماء بنات النبي ﷺ؟ اختر كل ما يصح.', each: 5, label: ownName,
    near: person => wifeOf(person) && /^(?:أم )?\S+$/u.test(ownName(person)) },
];

export function groupMembers(title: string, people: AppPerson[] = allPeople()): AppPerson[] {
  const members = people.filter(person => holds(person, title));
  return members.length === TITLE_COUNTS[title] ? members : [];
}

export function groupOthers(group: Group, people: AppPerson[] = allPeople()): AppPerson[] {
  const taken = new Set(people.filter(person => person.titles.some(each => each.title === group.title)).map(person => bareName(group.label(person))));
  const seen = new Set<string>();
  return people.filter(person => {
    const name = bareName(group.label(person));
    if (!group.near(person) || taken.has(name) || seen.has(name)) return false;
    seen.add(name);
    return true;
  });
}

const RIGHT_COUNTS = [2, 3, 3, 4];

function groupQuestions(group: Group, people: AppPerson[], random: Random): ChoiceQuestion[] {
  const members = groupMembers(group.title, people);
  const others = groupOthers(group, people);
  const most = Math.min(members.length, ...RIGHT_COUNTS.slice(-1));
  if (!members.length || others.length < GROUP_CHOICES - RIGHT_COUNTS[0]) return [];
  const questions = new Map<string, ChoiceQuestion>();
  for (let tries = 0; questions.size < group.each && tries < group.each * 10; tries += 1) {
    const inOrder = (from: AppPerson[]) => fixedOrder(from, `${group.title}:${tries}`, person => person.slug);
    const right = inOrder(members).slice(0, Math.min(most, RIGHT_COUNTS[tries % RIGHT_COUNTS.length]));
    const shown = shuffle([...right, ...inOrder(others).slice(0, GROUP_CHOICES - right.length)], random);
    const correctAnswers = shown.filter(person => right.includes(person)).map(person => person.slug);
    const key = `${TARAJIM_GROUP}:${group.title}:${shown.map(person => person.slug).sort().join('|')}`;
    questions.set(key, {
      key,
      family: TARAJIM_GROUP,
      promptArabic: group.prompt,
      choices: shown.map(person => ({ value: person.slug, labelArabic: group.label(person) })),
      correctAnswer: correctAnswers.join(PICKS),
      correctAnswers,
      look: { view: 'group', title: group.title },
      sources: uniqueSources(right.flatMap(person => person.titles.filter(title => title.title === group.title).flatMap(title => pageSources(title.refs, { text: title.text })))),
      evidence: { claimKeys: [] },
    });
  }
  return [...questions.values()];
}

export const CALIPHS = ['abu-bakr-as-siddiq', 'umar-ibn-al-khattab', 'uthman-ibn-affan', 'ali-ibn-abi-talib'] as const;
export const CALIPHS_ORDER = { volume: 2, page: '332', by: 'سفينة', text: 'أمسك أبو بكر سنتين، وعمر عشرا، وعثمان اثنتي عشرة، وعلي ستا' };

export function caliphsQuestion(people: AppPerson[] = allPeople(), random: Random = Math.random): ChoiceQuestion {
  const order = CALIPHS.map((_, at) => String(at + 1));
  const { volume, page, text, by } = CALIPHS_ORDER;
  return {
    key: `${TARAJIM_GROUP}:caliphs`,
    family: TARAJIM_GROUP,
    promptArabic: 'رتّب الخلفاء الراشدين كما تولّوا الخلافة',
    choices: shuffle(CALIPHS.map((slug, at) => ({ value: order[at], labelArabic: nameOf(people.find(person => person.slug === slug)!) })), random),
    look: { view: 'own' },
    correctAnswer: order.join(PICKS),
    order,
    sources: pageSources([{ volume, page }], { text, by }),
    evidence: { claimKeys: [] },
  };
}

export function allGroupQuestions(people: AppPerson[] = allPeople(), random: Random = Math.random): ChoiceQuestion[] {
  return [...ASKED_GROUPS.flatMap(group => groupQuestions(group, people, random)), caliphsQuestion(people, random)];
}

export const tarajimGroup: ChoiceKind = {
  id: TARAJIM_GROUP,
  name: TARAJIM_GROUP_NAME,
  party: true,
  questions: (_scope, _difficulty, random, limit = Infinity) => shuffle(allGroupQuestions(allPeople(), random), random).slice(0, limit),
  count: () => allGroupQuestions().length,
};
