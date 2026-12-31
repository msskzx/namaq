import { ADHKAR, dhikrGradeWords, dhikrOpening, type AdhkarCitation, type AdhkarOccasion, type Dhikr } from '../adhkar';
import { SAHIH, sahihUrl } from '../adhkarCite';
import { num } from '../quran/arabicNumber';
import { plainText } from '../sahih';
import { pool } from './poolReader';
import { shuffle, type Random } from './random';
import { rhyme } from '../tajwid/questions';
import { GOES_ON, type ChoiceKind, type ChoiceQuestion } from './choiceKinds';
import { uniqueSources, type QuizSource } from './sources';

export const ADHKAR_COMPLETE = 'ADHKAR_COMPLETE';
export const ADHKAR_COMPLETE_NAME = 'أكمل الذكر';
const CHOICES = 4;

const bare = plainText;

const TIME: Record<AdhkarOccasion, string> = { morning: 'الصباح', evening: 'المساء', waking: 'الاستيقاظ', sleep: 'النوم', 'after-prayer': 'دبر الصلاة', clothing: 'لبس الثوب', 'leaving-home': 'الخروج من البيت', food: 'الطعام', travel: 'السفر', wudu: 'الخلاء والوضوء', adhan: 'الأذان', mosque: 'المسجد', 'in-prayer': 'داخل الصلاة', distress: 'الاستخارة والكرب', illness: 'المرض', death: 'الموت والعزاء', weather: 'الريح والمطر' };
export const adhkarTimes = (item: Dhikr) => {
  const times = item.occasions.map(occasion => TIME[occasion]);
  return `أذكار ${times.join(' و')}`;
};

const at = (citation: AdhkarCitation) => `${citation.volume > 1 ? `ج ${num(citation.volume)}، ` : ''}ص ${num(citation.page)}${citation.report ? `، رقم ${num(citation.report)}` : ''}`;
const BOOKS: Record<AdhkarCitation['source'], { book: string; author: string }> = {
  'adhkar-nawawi': { book: 'الأذكار', author: 'النووي' },
  'nataij-afkar': { book: 'نتائج الأفكار', author: 'ابن حجر العسقلاني' },
  'adhkar-nawawi-mustu': { book: 'الأذكار، تحقيق مستو', author: 'النووي' },
};
const saidIn = (item: Dhikr): QuizSource => (item.sahih
  ? { book: SAHIH[item.sahih.book].title.ar, at: num(item.sahih.n), url: sahihUrl(item.sahih) }
  : { ...BOOKS[item.citation.source], at: at(item.citation), url: item.citation.url });
export function dhikrSources(item: Dhikr): QuizSource[] {
  return uniqueSources([
    saidIn(item),
    ...item.grades.map(grade => ({ ...BOOKS[grade.citation.source], at: at(grade.citation), quote: grade.quote, words: dhikrGradeWords(grade), by: grade.scholar, url: grade.citation.url })),
  ]);
}

export function dhikrEnding(text: string): { start: string; end: string } | null {
  const words = text.replace(/[.]+$/, '').trim().split(/\s+/);
  if (words.length < 6) return null;
  const comma = words.findLastIndex((word, i) => i < words.length - 1 && word.endsWith('،'));
  const clause = comma >= 0 ? words.length - 1 - comma : 0;
  const cut = clause >= 2 && clause <= 5 ? comma + 1 : words.length - 3;
  const start = words.slice(0, cut).join(' ').replace(/،$/, '');
  const end = words.slice(cut).join(' ');
  return bare(start).includes(bare(end)) ? null : { start, end };
}

const wordsIn = (text: string) => text.trim().split(/\s+/);
const joined = (text: string) => bare(wordsIn(text)[0] ?? '').startsWith('و');

export function likeness(right: string, other: string): number {
  return (rhyme(other) === rhyme(right) ? 2 : 0) + (joined(other) === joined(right) ? 1 : 0) - Math.abs(wordsIn(other).length - wordsIn(right).length) / 2;
}

const contentWords = (text: string) => new Set(wordsIn(bare(text)).map(word => word.replace(/^و/, '').replace(/^ال/, '')).filter(word => word.length > 2));
export const sharesWord = (right: string, other: string) => { const own = contentWords(right); return [...contentWords(other)].some(word => own.has(word)); };

function ending(at: number) {
  const item = ADHKAR[at];
  if (item.content.kind !== 'text' || item.instructionQuote === item.content.text) return null;
  const cut = dhikrEnding(item.content.text);
  return cut && { at, item, text: item.content.text, ...cut };
}

export function dhikrPool() {
  const all = ADHKAR.flatMap((_, at) => ending(at) ?? []);
  return all.map(({ at, text, start, end }) => {
    const ranks = new Map<number, number[]>();
    for (const other of all) {
      if (other.at === at || bare(text).includes(bare(other.end)) || bare(other.text).startsWith(bare(start)) || sharesWord(end, other.end)) continue;
      const score = likeness(end, other.end);
      const group = ranks.get(score) ?? [];
      group.push(other.at);
      ranks.set(score, group);
    }
    return { at, ranks: [...ranks].sort(([a], [b]) => b - a).map(([, group]) => group) };
  });
}

export function completeDhikrQuestions(random: Random, limit = Infinity): ChoiceQuestion[] {
  return shuffle(pool('adhkar'), random).slice(0, limit).map(({ at, ranks }) => {
    const { item, start, end } = ending(at)!;
    const picked = [{ label: end, of: null as Dhikr | null }];
    for (const group of ranks) {
      for (const index of shuffle(group, random)) {
        const other = ending(index)!;
        if (picked.some(choice => bare(choice.label) === bare(other.end) || sharesWord(choice.label, other.end))) continue;
        picked.push({ label: other.end, of: other.item });
        if (picked.length === CHOICES) break;
      }
      if (picked.length === CHOICES) break;
    }
    if (picked.length < CHOICES) throw Error('Missing endings for ' + item.id);
    const choices = shuffle(picked, random);
    const question: ChoiceQuestion = {
      key: `${ADHKAR_COMPLETE}:${item.id}`,
      family: ADHKAR_COMPLETE,
      promptArabic: `${start}${GOES_ON}`,
      promptWords: [...dhikrOpening(item, start), { mark: GOES_ON }],
      choices: choices.map((choice, i) => ({ value: String(i), labelArabic: choice.label })),
      correctAnswer: String(choices.findIndex(choice => !choice.of)),
      look: { view: 'dhikr', id: item.id },
      whereOf: Object.fromEntries(choices.flatMap((choice, i) => (choice.of ? [[String(i), `من ذكر آخر في ${adhkarTimes(choice.of)}`]] : []))),
      sources: uniqueSources([...dhikrSources(item), ...choices.flatMap(choice => (choice.of ? [saidIn(choice.of)] : []))]),
      evidence: { claimKeys: [] },
    };
    return question;
  });
}

export const askedDhikr = (key: string) => (key.startsWith(`${ADHKAR_COMPLETE}:`) ? ADHKAR.find(item => item.id === key.slice(ADHKAR_COMPLETE.length + 1)) : undefined);

export const adhkarCompleteQuiz: ChoiceKind = {
  id: ADHKAR_COMPLETE,
  name: ADHKAR_COMPLETE_NAME,
  party: true,
  questions: (_scope, _difficulty, random, limit = Infinity) => completeDhikrQuestions(random, limit),
  count: () => pool('adhkar').length,
};
