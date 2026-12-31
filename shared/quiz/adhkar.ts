import { ADHKAR, dhikrGradeWords, dhikrOpening, type AdhkarCitation, type AdhkarOccasion, type Dhikr } from '../adhkar';
import { SAHIH, sahihUrl } from '../adhkarCite';
import { num } from '../quran/arabicNumber';
import { cutEnding, endingsOf } from './endings';
import { shuffle, type Random } from './random';
import { GOES_ON, type ChoiceKind, type ChoiceQuestion } from './choiceKinds';
import { uniqueSources, type QuizSource } from './sources';

export const ADHKAR_COMPLETE = 'ADHKAR_COMPLETE';
export const ADHKAR_COMPLETE_NAME = 'أكمل الذكر';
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

const byId = new Map(ADHKAR.map(item => [item.id, item]));
const textOf = (id: string) => {
  const content = byId.get(id)?.content;
  if (content?.kind !== 'text') throw Error(`No dhikr text for ${id}`);
  return content.text;
};
const asked = endingsOf('adhkar');

export function completeDhikrQuestions(random: Random, limit = Infinity): ChoiceQuestion[] {
  return shuffle(asked, random).slice(0, limit).map(([id, ending]) => {
    const item = byId.get(id)!;
    const { start, end, wrong } = cutEnding(textOf(id), ending, textOf);
    const picked = [{ label: end, of: null as Dhikr | null }, ...wrong.map(({ from, label }) => ({ label, of: byId.get(from)! }))];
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
  count: () => asked.length,
};
