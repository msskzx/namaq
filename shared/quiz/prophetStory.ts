import corpus from '../quran/quranText/corpus';
import type { BranchAyah } from '../quran/branches';
import { filteredAyat } from '../quran/mutashabih/browse';
import { normalizeWord } from '../quran/normalize';
import { PROPHETS, prophetName } from '../quran/prophets';
import { STORIES } from '../quran/prophets/stories';
import { shuffle, type Random } from './random';
import type { ChoiceKind, ChoiceQuestion, ChoiceScope } from './choiceKinds';
import { MUSHAF_BOOK } from './sources';
import { ayahPlaces } from '../quran/ayahPlaces';
import { num } from '../quran/arabicNumber';
import { SURAH_NAMES } from '../quran/surahNames';
import { POOLS } from './poolData';

export const PROPHET_STORY = 'PROPHET_STORY';
export const PROPHET_STORY_NAME = 'في قصة مَن هذه الآيات؟';
const CHOICES = 4;
const MOST_WORDS = 70;
const ALIKE_RUN = 4;

const NAMES: Record<string, string[]> = {
  adam: ['ادم'], idris: ['ادريس'], nuh: ['نوح'], hud: ['هود'], salih: ['صلح', 'صالح'], ibrahim: ['ابرهيم', 'ابرهم', 'ابراهيم'],
  lut: ['لوط'], shuayb: ['شعيب'], yaqub: ['يعقوب', 'اسريل', 'اسرءيل'], yusuf: ['يوسف'], ayyub: ['ايوب'], 'dhul-kifl': ['الكفل'],
  yunus: ['يونس', 'النون', 'الحوت'], musa: ['موسي'], harun: ['هرون', 'هارون'], ilyas: ['الياس', 'الياسين'], alyasa: ['اليسع'],
  dawud: ['داود', 'داوود'], sulayman: ['سليمن', 'سليمان'], zakariyya: ['زكريا'], yahya: ['يحيي'], isa: ['عيسي', 'المسيح'],
};
const ASKED = PROPHETS.filter(prophet => NAMES[prophet.slug] && STORIES[prophet.slug]);

const bare = (word: string) => normalizeWord(word).replace(/[^ء-ي]/g, '').replace(/^[وفبلك](?=ال)/, '');
const names = (word: string, slug: string) => {
  const plain = normalizeWord(word).replace(/[^ء-ي]/g, '');
  return NAMES[slug].some(name => plain.includes(name));
};
const POINTING = ['اسمعيل', 'اسحق', 'اسماعيل', 'اسحاق'];
const TOLD_TOGETHER: Record<string, string> = { musa: 'harun', harun: 'musa' };
const SPOKEN_TO_HIM = new Set(['2:252', '3:60', '5:74']);
const NEAR = 3;
const AROUND = 2;

let ayat: Map<string, BranchAyah> | undefined;
const ayatByKey = () => (ayat ??= new Map((corpus.ayat as BranchAyah[]).map(ayah => [ayah.key, ayah])));
const wordsOf = (key: string) => ayatByKey().get(key)?.words ?? [];
const namesAny = (key: string) => wordsOf(key).some(word => ASKED.some(prophet => names(word, prophet.slug)) || POINTING.some(name => normalizeWord(word).includes(name)));

export type ProphetAyah = { keys: string[]; slug: string; event: number; named?: string; passage: string[]; nearby: string[] };

const RUN_SIZES = [2, 3];
const STORY_WORD_AYAT = 2;

function storyPassages() {
  return ASKED.flatMap(prophet => STORIES[prophet.slug].events.flatMap((event, n) => event.segments.map(({ surah, range: [lo, hi] }) =>
    ({ slug: prophet.slug, event: n, passage: Array.from({ length: hi - lo + 1 }, (_, k) => `${surah}:${lo + k}`) }))));
}

function allStoryAyat() {
  return Object.entries(STORIES).flatMap(([slug, story]) => story.events.flatMap(event => event.segments.flatMap(({ surah, range: [lo, hi] }) =>
    Array.from({ length: hi - lo + 1 }, (_, k) => ({ slug, key: `${surah}:${lo + k}` })))));
}

const runsOf = (key: string, size: number) => {
  const words = wordsOf(key).map(bare);
  return new Set(words.slice(0, words.length - size + 1).map((_, i) => words.slice(i, i + size).join(' ')));
};

let built: ProphetAyah[] | undefined;
export function prophetAyat(): ProphetAyah[] {
  if (built) return built;
  const told = allStoryAyat();
  const stories = new Map<string, Set<string>>();
  for (const item of told) stories.set(item.key, (stories.get(item.key) ?? new Set()).add(item.slug));
  const lemmaStories = new Map<string, Set<string>>();
  const lemmaAyat = new Map<string, Set<string>>();
  for (const { slug, key } of told) for (const lemma of ayatByKey().get(key)?.lemmas ?? []) {
    if (!lemma) continue;
    lemmaStories.set(lemma, (lemmaStories.get(lemma) ?? new Set()).add(slug));
    lemmaAyat.set(lemma, (lemmaAyat.get(lemma) ?? new Set()).add(key));
  }
  const storyWord = (key: string, slug: string) => (ayatByKey().get(key)?.lemmas ?? [])
    .some(lemma => !!lemma && lemmaStories.get(lemma)!.size === 1 && lemmaStories.get(lemma)!.has(slug) && lemmaAyat.get(lemma)!.size >= STORY_WORD_AYAT);
  const runsBySize = new Map<number, Map<string, Set<string>>>();
  const tellers = (run: string, size: number) => {
    let runs = runsBySize.get(size);
    if (!runs) {
      runs = new Map();
      for (const item of told) for (const each of runsOf(item.key, size)) runs.set(each, (runs.get(each) ?? new Set()).add(item.slug));
      runsBySize.set(size, runs);
    }
    return runs.get(run)!;
  };
  const askable = (key: string) => {
    const words = wordsOf(key);
    if (!words.length || stories.get(key)!.size > 1 || SPOKEN_TO_HIM.has(key) || namesAny(key)) return false;
    const size = Math.min(ALIKE_RUN, words.length);
    return ![...runsOf(key, size)].some(run => tellers(run, size).size > 1);
  };
  const seen = new Set<string>();
  built = storyPassages().flatMap(({ slug, event, passage }) => {
    const found: ProphetAyah[] = [];
    for (let at = 0; at < passage.length;) {
      const keys = RUN_SIZES.map(size => passage.slice(at, at + size)).find(run => run.length > 1 && run.every(key => askable(key) && !seen.has(key))
        && run.reduce((sum, key) => sum + wordsOf(key).length, 0) <= MOST_WORDS && run.some(key => storyWord(key, slug)));
      if (!keys) { at++; continue; }
      keys.forEach(key => seen.add(key));
      const edge = (key: string) => Math.min(...keys.map(each => Math.abs(passage.indexOf(each) - passage.indexOf(key))));
      const named = passage.filter(key => wordsOf(key).some(word => names(word, slug))).sort((a, b) => edge(a) - edge(b)).find(key => edge(key) <= NEAR);
      const [surah, first] = keys[0].split(':').map(Number);
      const nearby = new Set<string>();
      for (let k = first - AROUND; k <= first + keys.length - 1 + AROUND; k++) for (const other of stories.get(`${surah}:${k}`) ?? []) nearby.add(other);
      found.push({ keys, slug, event, ...(named && { named }), passage, nearby: [...nearby] });
      at += keys.length;
    }
    return found;
  });
  return built;
}

function question(item: ProphetAyah, random: Random): ChoiceQuestion {
  const others = shuffle(ASKED.filter(prophet => prophet.slug !== item.slug && prophet.slug !== TOLD_TOGETHER[item.slug] && !item.nearby.includes(prophet.slug)), random).slice(0, CHOICES - 1);
  const choices = shuffle([ASKED.find(prophet => prophet.slug === item.slug)!, ...others], random);
  const quran = item.keys.flatMap((key, at) => [...(at ? [num(Number(item.keys[at - 1].split(':')[1]))] : []), ...wordsOf(key)]);
  return {
    key: `${PROPHET_STORY}:${item.keys[0]}`,
    family: PROPHET_STORY,
    promptArabic: PROPHET_STORY_NAME,
    quran,
    number: Number(item.keys.at(-1)!.split(':')[1]),
    choices: choices.map(prophet => ({ value: prophet.slug, labelArabic: prophetName(prophet) })),
    correctAnswer: item.slug,
    ayahKey: item.keys[0],
    look: { view: 'ayat', keys: item.passage, mark: item.named ?? item.keys[0] },
    sources: [{ book: MUSHAF_BOOK, at: ayahPlaces(item.keys, SURAH_NAMES) }],
    evidence: { claimKeys: [] },
  };
}

export type StoredProphetAyah = Omit<ProphetAyah, 'passage'> & { passage: [from: number, to: number] };
export const storedProphetAyat = (): StoredProphetAyah[] => prophetAyat().map(item => ({ ...item, passage: [Number(item.passage[0].split(':')[1]), Number(item.passage.at(-1)!.split(':')[1])] }));
let asked: ProphetAyah[] | undefined;
const askedAyat = () => (asked ??= POOLS.prophetStory.map(({ passage: [from, to], ...item }) => {
  const surah = item.keys[0].split(':')[0];
  return { ...item, passage: Array.from({ length: to - from + 1 }, (_, k) => `${surah}:${from + k}`) };
}));

const candidates = (scope: ChoiceScope) => {
  const inScope = filteredAyat(ayatByKey(), scope.filters, scope.range);
  return askedAyat().filter(item => item.keys.every(key => inScope.has(key)));
};

function evenly(items: ProphetAyah[], random: Random, limit: number) {
  const bySlug = new Map<string, ProphetAyah[]>();
  for (const item of shuffle(items, random)) bySlug.set(item.slug, [...(bySlug.get(item.slug) ?? []), item]);
  const picked: ProphetAyah[] = [];
  while (picked.length < limit && bySlug.size) {
    for (const slug of shuffle([...bySlug.keys()], random)) {
      if (picked.length >= limit) break;
      const runs = bySlug.get(slug)!;
      picked.push(runs.pop()!);
      if (!runs.length) bySlug.delete(slug);
    }
  }
  return picked;
}

export const prophetStoryQuiz: ChoiceKind = {
  id: PROPHET_STORY,
  name: PROPHET_STORY_NAME,
  party: true,
  questions: (scope, _difficulty, random, limit = Infinity) => evenly(candidates(scope), random, limit).map(item => question(item, random)),
  count: scope => candidates(scope).length,
};
