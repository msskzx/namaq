import { citedWords, dhikrGradeWords, type AdhkarCitation, type AdhkarOccasion, type Dhikr } from './adhkar';
import type { Passage } from './bookText';
import { num } from './quran/arabicNumber';
import { sourceById } from './sources';
import type { SourceEntry } from './quiz/sources';

export const ADHKAR_LABELS: Record<AdhkarOccasion, string> = { morning: 'صباح', evening: 'مساء', waking: 'يقظة', sleep: 'نوم', 'after-prayer': 'صلاة', clothing: 'لباس', 'leaving-home': 'خروج', food: 'طعام', travel: 'سفر' };
export const ADHKAR_TABS: AdhkarOccasion[] = ['morning', 'evening', 'sleep', 'waking', 'after-prayer', 'clothing', 'leaving-home', 'food', 'travel'];

const BOOK: Record<AdhkarCitation['source'], string> = { 'adhkar-nawawi': 'الأذكار', 'nataij-afkar': 'نتائج الأفكار', 'adhkar-nawawi-mustu': 'الأذكار، تحقيق مستو' };

export const adhkarCite = (citation: AdhkarCitation) =>
  `${BOOK[citation.source]} ${citation.volume > 1 ? `${num(citation.volume)}/` : ''}${num(citation.page)}${citation.report ? ` ح${num(citation.report)}` : ''}`;

export const ADHKAR_TITLES: Record<AdhkarOccasion, string> = { morning: 'الصباح', evening: 'المساء', waking: 'الاستيقاظ', sleep: 'النوم', 'after-prayer': 'ما بعد الصلاة', clothing: 'اللباس', 'leaving-home': 'الخروج من البيت', food: 'الطعام', travel: 'السفر' };

export const adhkarTitle = (item: Dhikr) => `${adhkarCite(item.citation)} · ${item.collections.join('، ')}`;

export function adhkarQuotes(item: Dhikr): { text: string; words: Passage; cite: string; url: string }[] {
  const at = { cite: adhkarCite(item.citation), url: item.citation.url };
  const own = (text: string) => ({ text, words: citedWords(item.citation, text), ...at });
  return [
    own(item.occasionQuote),
    ...(item.repeat ? [own(item.repeat.quote)] : []),
    ...(item.instructionQuote ? [own(item.instructionQuote)] : []),
    ...(item.noteQuote ? [own(item.noteQuote)] : []),
    ...[...(item.fixes ?? []).map(fix => ({ fix, copy: 'في المطبوع' })), ...(item.reportFixes ?? []).map(fix => ({ fix, copy: 'في نسختنا' }))].map(({ fix, copy }) => ({
      text: fix.quote,
      words: citedWords(fix.citation, fix.quote),
      cite: `${copy} «${fix.printed}»، والصواب «${fix.reads}» كما هنا: ${adhkarCite(fix.citation)}`,
      url: fix.citation.url,
    })),
    ...item.grades.map(grade => ({
      text: grade.quote,
      words: dhikrGradeWords(grade),
      cite: `${grade.scholar}${grade.reportedBy ? `، نقله ${grade.reportedBy}` : ''}، ${adhkarCite(grade.citation)}`,
      url: grade.citation.url,
    })),
  ];
}

export const ADHKAR_NAMES: Record<AdhkarOccasion, string> = { morning: 'الصباح', evening: 'المساء', sleep: 'النوم', waking: 'الاستيقاظ', 'after-prayer': 'الصلاة', clothing: 'اللباس', 'leaving-home': 'الخروج من البيت', food: 'الطعام', travel: 'السفر' };

export function adhkarSource(item: Dhikr): SourceEntry {
  const books = [...new Set([item.citation.source, ...item.grades.map(grade => grade.citation.source)])];
  return {
    line: adhkarTitle(item), fit: [adhkarCite(item.citation), ...item.collections], quotes: adhkarQuotes(item),
    places: item.grades.map(grade => `${grade.quote.startsWith('قال ') ? '' : `${grade.scholar}: `}«${grade.quote}»${grade.reportedBy ? `، نقله ${grade.reportedBy}` : ''}، ${adhkarCite(grade.citation)}`),
    editions: books.flatMap(book => { const edition = sourceById(book)?.edition; return edition ? [`${BOOK[book]}: ${edition}`] : []; }),
  };
}

export function adhkarReportSource(item: Dhikr): SourceEntry {
  const edition = sourceById(item.citation.source)?.edition;
  return {
    line: adhkarCite(item.citation),
    quotes: [],
    links: [{ label: adhkarCite(item.citation), url: item.citation.url }],
    editions: edition ? [`${BOOK[item.citation.source]}: ${edition}`] : [],
  };
}
