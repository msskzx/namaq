// see docs/plans/language-quizzes.md
import data from '../data/lexicon/mukhtar';
import { MUKHTAR_BOOK, mukhtarFold, mukhtarPage, mukhtarPlace, mukhtarStretch, type MukhtarEntry } from '../lexicon/mukhtar';
import { markless } from '../quran/normalize';
import { shuffle, type Random } from './random';
import { spelledIn } from './lexiconRoot';
import type { ChoiceKind, ChoiceQuestion } from './choiceKinds';

export const LEXICON_OPPOSITE = 'LEXICON_OPPOSITE';
export const LEXICON_OPPOSITE_NAME = 'ما ضدّها؟';
export const LEXICON_THING = 'LEXICON_THING';
export const LEXICON_THING_NAME = 'ما اسمه؟';

const WRONG = 3;

export type Pair = { at: number; word: string; other: string; said: string; quote: string; by?: string };

type Make = (printed: (group: number) => string, stretch: string, at: number) => Pair;

function scan(entry: MukhtarEntry, at: number, pattern: RegExp, make: Make): Pair[] {
  const { bare, printed: printedSpan } = markless(entry[4]);
  const found: Pair[] = [];
  for (const match of bare.matchAll(pattern)) {
    const groupAt = (group: number) => {
      let from = 0;
      for (let earlier = 1; earlier < group; earlier++) from = match[0].indexOf(match[earlier], from) + match[earlier].length;
      return match.index + match[0].indexOf(match[group], from);
    };
    const printed = (group: number) => printedSpan(groupAt(group), groupAt(group) + match[group].length);
    const before = bare.slice(0, match.index);
    const after = bare.slice(match.index + match[0].length);
    if (/\)\s+و$/u.test(before) && /^\s+وال/u.test(after)) continue;
    const by = before.match(/(?:و?قال)\s+(ال[^\s:]+):\s*$/u);
    const pair = make(printed, printedSpan(match.index, match.index + match[0].length), at);
    found.push(by ? { ...pair, by: printedSpan(before.length - by[0].length + by[0].indexOf(by[1]), before.length - by[0].length + by[0].indexOf(by[1]) + by[1].length) } : pair);
  }
  return found;
}

const OPPOSITE = /\((ال[^()\s]{2,12})\)\s+(ضد)\s+(ال[^\s.,،()]+)/gu;
const STOP = '(?=\\s*[.،:]|\\s+(?:وقد|وقيل|والجمع|وجمعه|وكذا|ومنه|يقال|تقول|عن أبي|بفتح|بضم|بكسر|يذكر)(?=[\\s:]|$)|\\s+و?\\(|$)';
const THING = new RegExp(`\\((ال[^()\\s]{2,12})\\)\\s+((?:ولد|صوت|مأوى|موضع)\\s+ال[^\\s.,،()]+(?:\\s+[^\\s.,،()]+)*?)${STOP}`, 'gu');

const every = (pattern: RegExp, make: Make) => data.entries.flatMap((entry, at) => scan(entry, at, pattern, make));

let opposites: Pair[] | undefined;
export const oppositePairs = () => (opposites ??= every(OPPOSITE, (printed, quote, at) => ({ at, word: printed(1), other: printed(3), said: printed(2), quote })));

let things: Pair[] | undefined;
export const thingPairs = () => (things ??= every(THING, (printed, quote, at) => ({ at, word: printed(1), other: printed(1), said: printed(2), quote })));

export const bareWord = (word: string) => mukhtarFold(word).replace(/^ال/u, '');

// see docs/plans/language-quizzes.md
const SAME_SIDE = [
  'حزن ترح شقاوه', 'فرح سرور سعاده سعوده',
  'ضلال غي', 'حسن حسنه محاسن حسني نعمي يسري صلاح اصلاح استصلاح خير طيب معروف عرف فضيله مصلحه زين حق صواب نفع سعد يمن',
  'قبح سياه مساوا سواي باسي عسري شر خبيث فساد افساد استفساد مفسده منكر نكر نقص شين باطل خطا ضر نحس نحوسه شام',
  'موت ميت موتان', 'حياه حي حيوان', 'بغض تباغض معاداه عدو هجر هجران تقاطع تصارم', 'حب تحاب موالاه ولي وصل تواصل',
  'حر حراره حره', 'عبد امه', 'برد بروده', 'صباح اصباح غدو نهار نور', 'مساا امساا رواح ليل ظلمه',
  'معاسره تعاسر معسور حزونه جبل', 'مياسره تياسر ميسور سهوله سهل', 'ايسر ميسره يسره', 'ايمن ميمنه يمنه',
  'ذم هجاا', 'مدح حمد', 'ذل', 'عز', 'بطا', 'سرعه عجله', 'اجل اجله', 'عاجل عاجله', 'ثقل تثقيل', 'خفه تخفيف', 'خشونه', 'لين ملاسه',
  'شك جهل', 'يقين علم', 'كفر كفران', 'حرام تحريم محظور', 'حلال تحليل مباح', 'ادبار استدبار دبر', 'اقبال استقبال قبل',
  'ظاهر علانيه جلي تصريح', 'باطن سر خفي تعريض', 'قرب اقارب', 'بعد اباعد', 'رقيق رقه', 'غليظ خثوره',
  'ذكر تذكير رجل', 'انثي تانيث مراه', 'صغر قله قصير', 'كبر كثره طويل', 'هزال مهزول', 'سمن سمين', 'فرد وتر', 'زوج شفع',
  'صدق تصادق', 'كذب تكاذب', 'اول قدم مقدم', 'اخر حدوث ماخر', 'ريان شبع', 'عطشان جوع', 'منع حبس', 'اعطاا تخليه',
];
const SIDE = new Map(SAME_SIDE.flatMap((side, index) => side.split(' ').map(word => [word, index] as const)));
export const sideOf = (word: string) => SIDE.get(bareWord(word)) ?? bareWord(word);

const NOT_ASKED = new Set(['جبر', 'قدر', 'حقيقه', 'قبل', 'جهل', 'سوقه']);
const left = (pair: Pair) => NOT_ASKED.has(bareWord(pair.word)) || NOT_ASKED.has(bareWord(pair.other));

const source = (pair: Pair) => [{ book: MUKHTAR_BOOK, author: 'الرازي', at: mukhtarPlace(data.entries[pair.at]), quote: pair.quote, words: mukhtarStretch(pair.at, pair.quote), ...(pair.by && { by: pair.by }), url: mukhtarPage(data.entries[pair.at]) }];

const SHAPES: [string, RegExp][] = [['است', /^است/u], ['ت', /^ت.{3,}/u], ['م', /^م.{4,}/u], ['ا', /^ا.{4,}/u], ['ي', /^...[يا]$/u]];
const shapeOf = (word: string) => SHAPES.find(([, pattern]) => pattern.test(bareWord(word)))?.[0] ?? '';

function oppositeWrong(asked: Pair, random: Random | null): string[] {
  const own = new Set([sideOf(asked.word), sideOf(asked.other)]);
  const tied = new Set(oppositePairs().filter(pair => own.has(sideOf(pair.word)) || own.has(sideOf(pair.other))).flatMap(pair => [sideOf(pair.word), sideOf(pair.other)]));
  const shape = shapeOf(asked.other);
  const picked: string[] = [];
  const used = new Set(tied);
  for (const pair of random ? shuffle(oppositePairs(), random) : oppositePairs()) {
    if (picked.length === WRONG) break;
    const side = sideOf(pair.other);
    if (used.has(side) || left(pair) || shapeOf(pair.other) !== shape) continue;
    used.add(side);
    picked.push(pair.other);
  }
  return picked;
}

let asked: Pair[] | undefined;
function oppositeAsked() {
  const seen = new Set<string>();
  return (asked ??= oppositePairs().filter(pair => {
    const key = `${bareWord(pair.word)}|${bareWord(pair.other)}`;
    if (left(pair) || seen.has(key) || oppositeWrong(pair, null).length < WRONG) return false;
    seen.add(key);
    return true;
  }));
}

function oppositeQuestion(pair: Pair, random: Random): ChoiceQuestion {
  const choices = shuffle([pair.other, ...oppositeWrong(pair, random)], random);
  return {
    key: `${LEXICON_OPPOSITE}:${pair.at}:${bareWord(pair.word)}:${bareWord(pair.other)}`,
    family: LEXICON_OPPOSITE,
    promptArabic: `ما ضدّ «${pair.word}»؟`,
    choices: choices.map(value => ({ value, labelArabic: value })),
    correctAnswer: pair.other,
    look: { view: 'lexicon', at: pair.at },
    sources: source(pair),
    evidence: { claimKeys: [] },
  };
}

export const lexiconOppositeQuiz: ChoiceKind = {
  id: LEXICON_OPPOSITE,
  name: LEXICON_OPPOSITE_NAME,
  party: true,
  questions: (_scope, _difficulty, random, limit = Infinity) => shuffle(oppositeAsked(), random).slice(0, limit).map(pair => oppositeQuestion(pair, random)),
  count: () => oppositeAsked().length,
};

const PLACE = new Set(['موضع', 'ماوي']);
const relation = (pair: Pair) => (PLACE.has(bareWord(pair.said.split(' ')[0])) ? 'موضع' : bareWord(pair.said.split(' ')[0]));

const thingOf = (pair: Pair) => `${relation(pair)} ${bareWord(pair.said.split(' ')[1])}`;
const tells = (pair: Pair) => pair.said.split(' ').some(word => spelledIn(mukhtarFold(data.entries[pair.at][0]), bareWord(word)));

function thingAsked() {
  const seen = new Set<string>();
  return thingPairs().filter(pair => {
    const key = thingOf(pair);
    if (seen.has(key) || tells(pair)) return false;
    seen.add(key);
    return true;
  });
}

function thingWrong(asked: Pair, random: Random): string[] {
  const same = new Set(thingPairs().filter(pair => thingOf(pair) === thingOf(asked)).map(pair => bareWord(pair.word)));
  const kin = thingPairs().filter(pair => relation(pair) === relation(asked) && !tells(pair));
  const pool = kin.length > WRONG + same.size ? kin : thingPairs();
  const picked: string[] = [];
  for (const pair of shuffle(pool, random)) {
    if (picked.length === WRONG) break;
    if (same.has(bareWord(pair.word)) || picked.some(word => bareWord(word) === bareWord(pair.word))) continue;
    picked.push(pair.word);
  }
  return picked;
}

function thingQuestion(pair: Pair, random: Random): ChoiceQuestion {
  const choices = shuffle([pair.word, ...thingWrong(pair, random)], random);
  return {
    key: `${LEXICON_THING}:${pair.at}:${bareWord(pair.word)}`,
    family: LEXICON_THING,
    promptArabic: `ما «${pair.said}»؟`,
    choices: choices.map(value => ({ value, labelArabic: value })),
    correctAnswer: pair.word,
    look: { view: 'lexicon', at: pair.at },
    sources: source(pair),
    evidence: { claimKeys: [] },
  };
}

export const lexiconThingQuiz: ChoiceKind = {
  id: LEXICON_THING,
  name: LEXICON_THING_NAME,
  party: true,
  questions: (_scope, _difficulty, random, limit = Infinity) => shuffle(thingAsked(), random).slice(0, limit).map(pair => thingQuestion(pair, random)),
  count: () => thingAsked().length,
};
