import storiesDataFile from '../data/events/stories.json';
import battlesData from '../data/battles/battles.json';
import type { AppBattle, AppCite, AppPersonLink } from '../battles/battle';
import { rangeName, type AppReport, type AppStory } from '../stories/story';
import { momentPiece } from '../hadith/reportText';
import type { BookPiece } from '../bookText';
import surahRows from '../data/quran/surahs.json';
import { SURAH_NAMES } from '../quran/surahNames';
import { shuffle, type Random } from './random';
import { GOES_ON, type ChoiceKind, type ChoiceQuestion, type QuizLook } from './choiceKinds';
import { citeSource, uniqueSources } from './sources';
import { yearsName } from './life';
import { storyNamed } from './quoted';
import { dataOf } from '../appData';

const storiesData = dataOf(storiesDataFile);

export const SIRA = 'SIRA';
export const SIRA_NAME = 'السيرة والغزوات';
const CHOICES = 4;

const STORIES = storiesData as AppStory[];
const BATTLES = battlesData as AppBattle[];

const was = (name: string) => (/^(غزوة|سرية|معركة|بدر|وقعة)/.test(name) ? 'كانت' : 'كان');

function ask(key: string, promptArabic: string, right: string, wrong: string[], refs: AppCite[], look: QuizLook, random: Random): ChoiceQuestion | null {
  const others = [...new Set(wrong.filter(label => label !== right))];
  if (others.length < CHOICES - 1) return null;
  const choices = shuffle([right, ...shuffle(others, random).slice(0, CHOICES - 1)], random);
  return {
    key: `${SIRA}:${key}`,
    family: SIRA,
    promptArabic,
    choices: choices.map((label, i) => ({ value: String(i), labelArabic: label })),
    correctAnswer: String(choices.indexOf(right)),
    sources: uniqueSources(refs.map(citeSource)),
    look,
    evidence: { claimKeys: [] },
  };
}

const placeName = (value: string) => value.split('،')[0].trim();
const bareWord = (word: string) => word.replace(/[ً-ْٰـ]/g, '').replace(/[أإآ]/g, 'ا').replace(/^ال/, '');

const RECITED_SURAHS = new Set(STORIES.flatMap(story => story.ayat.filter(ayat => ayat.label.startsWith('ما قرأه')).map(ayat => Number(ayat.from.split(':')[0]))));

function recited(story: AppStory, random: Random) {
  return story.ayat.filter(ayat => ayat.label.startsWith('ما قرأه')).map(ayat => {
    const [surah, from] = ayat.from.split(':').map(Number);
    const to = Number(ayat.to.split(':')[1]);
    const named = new Set(story.name.split(/\s+/).map(bareWord));
    if (SURAH_NAMES[surah].split(/\s+/).some(word => named.has(bareWord(word)))) return null;
    const openings = from === 1 && !!ayat.others?.length;
    const label = (n: number) => (openings ? `أوائل سورة ${SURAH_NAMES[n]}` : rangeName(`${n}:${from}`, `${n}:${to}`));
    const wrong = surahRows.filter(row => row.number !== surah && !RECITED_SURAHS.has(row.number) && row.numberOfAyat >= to).map(row => label(row.number));
    const refs = [...ayat.refs, ...(ayat.others ?? []).flatMap(other => other.refs)];
    const question = ask(`recited:${story.slug}:${ayat.from}`, `أي آيات قُرئت في ${storyNamed(story.name)}؟`, label(surah), wrong, refs, { view: 'story', slug: story.slug }, random);
    const reading = ayat.label.replace(/^ما قرأه\s*/, '');
    const told = [`${rangeName(ayat.from, ayat.to)}${reading ? ` ${reading}` : ''}`, ...(ayat.others ?? []).map(other => other.text)].join('، ');
    return question && { ...question, note: { label: 'في القصة', text: told } };
  });
}

const named = (): AppPersonLink[] => {
  const all = [...STORIES.flatMap(story => story.people), ...BATTLES.flatMap(battle => battle.moments.flatMap(moment => moment.people))];
  return [...new Map(all.map(person => [person.slug, person])).values()].filter(person => person.slug !== 'prophet-muhammad');
};

function revealedAbout(story: AppStory, random: Random) {
  return story.ayat.filter(ayat => ayat.label.startsWith('نزل فيه')).map(ayat => {
    const about = ayat.about;
    if (!about) return null;
    const inStory = new Set(story.people.map(person => person.slug));
    const wrong = named().filter(person => !inStory.has(person.slug)).map(person => person.name);
    return ask(`revealed:${story.slug}:${ayat.from}`, `في من نزلت آيات ${rangeName(ayat.from, ayat.to)}؟`, about.name, wrong, ayat.refs, { view: 'story', slug: story.slug }, random);
  });
}

const PAUSE = /[،.:؟!]$/;
const OPENING_FROM = 6;
const OPENING_MOST = 16;
const OPENING_PLAIN = 12;
const TAIL_FROM = 6;
const TAIL_LETTERS = 150;

const wordEnds = (text: string) => [...text.matchAll(/\S+/g)].map(match => ({ from: match.index, to: match.index + match[0].length, word: match[0] }));

const quranSpans = (text: string) => [...text.matchAll(/﴿[^﴾]*(?:﴾|$)/g)].map(match => ({ from: match.index, to: match.index + match[0].length }));
const quoteAround = (text: string, at: number) => quranSpans(text).find(span => at > span.from && at < span.to);

export function openingCut(text: string): string {
  const whole = text.trim();
  const words = wordEnds(whole);
  if (words.length <= OPENING_MOST) return whole;
  const pause = words.findIndex((word, i) => i + 1 >= OPENING_FROM && i < OPENING_MOST && PAUSE.test(word.word));
  const end = words[pause >= 0 ? pause : OPENING_PLAIN - 1].to;
  const quote = quoteAround(whole, end);
  return whole.slice(0, quote ? (words.find(word => word.to >= quote.to)?.to ?? whole.length) : end);
}

export function tailCut(text: string): string {
  const whole = text.trimEnd();
  const words = wordEnds(whole);
  const fits = (i: number) => whole.length - words[i].from <= TAIL_LETTERS;
  const outside = (i: number) => !quoteAround(whole, words[i].from);
  if (fits(0)) return whole.trimStart();
  const after = words.findIndex((_, i) => i > 0 && fits(i) && outside(i) && words.length - i >= TAIL_FROM && PAUSE.test(words[i - 1].word));
  const plain = words.findIndex((_, i) => fits(i) && outside(i));
  const start = after >= 0 ? after : plain >= 0 && words.length - plain >= TAIL_FROM ? plain : words.findLastIndex((word, i) => i <= plain && outside(i));
  return whole.slice(words[Math.max(start, 0)].from);
}

const bareText = (text: string) => text.split(/\s+/).map(bareWord).join(' ').replace(/[^ء-ي ]/g, '');

function next(name: string, key: string, report: AppReport, random: Random) {
  const { moments } = report;
  const openings = moments.map(moment => openingCut(moment.text));
  const shown = (opening: string, text: string) => (opening === text.trim() ? opening : `${opening}${GOES_ON}`);
  const labels = moments.map((moment, i) => shown(openings[i], moment.text));
  return moments.slice(0, -1).map((moment, i) => {
    const tail = tailCut(moment.text);
    const lead = tail === moment.text.trim() ? '' : '… ';
    const said = bareText(tail);
    const seen = new Set([bareText(openings[i + 1])]);
    const wrong = labels.filter((label, at) => at !== i && at !== i + 1 && !said.includes(bareText(openings[at])) && !seen.has(bareText(openings[at])) && !!seen.add(bareText(openings[at])));
    const question = ask(`next:${key}:${i}`, `${lead}${tail}\nفي ${name}، ما الذي جاء بعد هذا مباشرة؟`, labels[i + 1], wrong, [{ text: '', cite: report.cite, url: report.url }], { view: 'story', slug: key }, random);
    const words = (value: string): BookPiece[] => {
      const at = labels.indexOf(question!.choices.find(choice => choice.value === value)!.labelArabic);
      return [{ words: momentPiece(report, at, openings[at]) }, ...(labels[at] === openings[at] ? [] : [{ mark: GOES_ON }])];
    };
    return question && { ...question, promptWords: [...(lead ? [{ mark: lead }] : []), { words: momentPiece(report, i, tail) }],
      choiceWords: Object.fromEntries(question.choices.map(choice => [choice.value, words(choice.value)])) };
  });
}

function battleYear(battle: AppBattle, random: Random) {
  const year = battle.year;
  if (!year) return null;
  const right = yearsName([year.value]);
  const wrong = [...new Set(BATTLES.flatMap(other => (other.year ? [other.year.value] : [])))]
    .filter(other => Math.abs(other - year.value) > 1).map(other => yearsName([other]));
  return ask(`year:${battle.slug}`, `في أي سنة ${was(battle.name)} ${battle.name}؟`, right, wrong, year.refs, { view: 'battle', slug: battle.slug }, random);
}


function battlePlace(battle: AppBattle, random: Random) {
  const place = battle.location;
  if (!place) return null;
  const name = placeName(place.value);
  const said = new Set(battle.name.split(/\s+/).map(bareWord));
  if (name.split(/\s+/).some(word => said.has(bareWord(word)))) return null;
  const wrong = BATTLES.flatMap(other => (other.location && other.slug !== battle.slug ? [placeName(other.location.value)] : []));
  const question = ask(`place:${battle.slug}`, `أين ${was(battle.name)} ${battle.name}؟`, name, wrong, place.refs, { view: 'battle', slug: battle.slug }, random);
  return question && name !== place.value ? { ...question, note: { label: 'في المصدر', text: place.value } } : question;
}

export function siraQuestions(random: Random): ChoiceQuestion[] {
  const all = [
    ...STORIES.flatMap(story => [
      ...recited(story, random),
      ...revealedAbout(story, random),
      ...story.reports.slice(0, 1).flatMap(report =>
        next(storyNamed(story.name), story.slug, report, random)),
    ]),
    ...BATTLES.flatMap(battle => [
      battleYear(battle, random),
      battlePlace(battle, random),
    ]),
  ];
  return shuffle(all.filter((question): question is ChoiceQuestion => question !== null), random);
}

export const siraQuiz: ChoiceKind = {
  id: SIRA,
  name: SIRA_NAME,
  party: true,
  questions: (_scope, _difficulty, random, limit = Infinity) => siraQuestions(random).slice(0, limit),
  count: () => siraQuestions(Math.random).length,
};
