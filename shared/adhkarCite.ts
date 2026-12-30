import { citedWords, dhikrGradeWords, sahihWords, type AdhkarCitation, type AdhkarOccasion, type Dhikr, type DhikrJudgment, type DhikrNarration, type JudgedNarration, type SahihCitation } from './adhkar';
import type { Passage } from './bookText';
import { num } from './quran/arabicNumber';
import { sourceById } from './sources';
import type { SourceEntry } from './quiz/sources';

export const ADHKAR_LABELS: Record<AdhkarOccasion, string> = { morning: 'صباح', evening: 'مساء', waking: 'يقظة', sleep: 'نوم', 'after-prayer': 'صلاة', clothing: 'لباس', 'leaving-home': 'خروج', food: 'طعام', travel: 'سفر', wudu: 'وضوء', adhan: 'أذان', mosque: 'مسجد', 'in-prayer': 'في الصلاة', distress: 'كرب', illness: 'مرض', death: 'عزاء', weather: 'مطر' };
export const ADHKAR_TABS: AdhkarOccasion[] = ['morning', 'evening', 'sleep', 'waking', 'after-prayer', 'in-prayer', 'wudu', 'adhan', 'mosque', 'distress', 'clothing', 'leaving-home', 'food', 'travel', 'illness', 'weather', 'death'];

const BOOK: Record<AdhkarCitation['source'], string> = { 'adhkar-nawawi': 'الأذكار', 'nataij-afkar': 'نتائج الأفكار', 'adhkar-nawawi-mustu': 'الأذكار، تحقيق مستو' };

export const adhkarCite = (citation: AdhkarCitation) =>
  `${BOOK[citation.source]} ${citation.volume > 1 ? `${num(citation.volume)}/` : ''}${num(citation.page)}${citation.report ? ` ح${num(citation.report)}` : ''}`;

export const ADHKAR_TITLES: Record<AdhkarOccasion, string> = { morning: 'الصباح', evening: 'المساء', waking: 'الاستيقاظ', sleep: 'النوم', 'after-prayer': 'ما بعد الصلاة', clothing: 'اللباس', 'leaving-home': 'الخروج من البيت', food: 'الطعام', travel: 'السفر', wudu: 'الخلاء والوضوء', adhan: 'الأذان', mosque: 'المسجد', 'in-prayer': 'داخل الصلاة', distress: 'الاستخارة والكرب', illness: 'المرض', death: 'الموت والعزاء', weather: 'الريح والمطر' };

export const SAHIH = { bukhari: sourceById('sahih-bukhari')!, muslim: sourceById('sahih-muslim')! };
export const sahihCite = ({ book, n }: Pick<SahihCitation, 'book' | 'n'>) => `${SAHIH[book].title.ar} ${num(n)}`;
export const sahihUrl = ({ book, shamela }: SahihCitation) => `${SAHIH[book].link.url}/${shamela}`;
const recorded = (item: Dhikr): readonly SahihCitation[] => (item.sahih ? [item.sahih, ...item.sahih.also] : []);

const citedBooks = (item: Dhikr) => (item.sahih ? [sahihCite(item.sahih)] : [adhkarCite(item.citation), ...item.collections]);

export const adhkarTitle = (item: Dhikr) => (item.sahih ? citedBooks(item).join(' · ') : `${adhkarCite(item.citation)} · ${item.collections.join('، ')}`);

const gradeQuotes = (item: Dhikr) => item.grades.map(grade => ({
  text: grade.quote,
  words: dhikrGradeWords(grade),
  cite: `${grade.scholar}${grade.reportedBy ? `، نقله ${grade.reportedBy}` : ''}، ${adhkarCite(grade.citation)}`,
  url: grade.citation.url,
}));

const judged = ({ scholar, about }: DhikrJudgment) => (about ? `${scholar} في ${about}` : scholar);

export const narrationCite = (narration: DhikrNarration) =>
  ('book' in narration ? sahihCite(narration) : `${judged(narration.judgment)}: «${narration.judgment.quote}»`);

function sahihQuotes(item: Dhikr, sahih: NonNullable<Dhikr['sahih']>) {
  const { judgment } = sahih;
  return [
    ...[item.occasionQuote, item.repeat?.quote, item.instructionQuote, item.noteQuote].flatMap(text => (text ? [{ text, words: sahihWords(sahih, text), cite: sahihCite(sahih), url: sahihUrl(sahih) }] : [])),
    ...(judgment ? [{ text: judgment.quote, words: citedWords(judgment.citation, judgment.quote), cite: `${judged(judgment)}، ${adhkarCite(judgment.citation)}`, url: judgment.citation.url }] : []),
    ...gradeQuotes(item),
  ];
}

export function adhkarQuotes(item: Dhikr): { text: string; words: Passage; cite: string; url: string }[] {
  if (item.sahih) return sahihQuotes(item, item.sahih);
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
    ...gradeQuotes(item),
  ];
}

export function adhkarSource(item: Dhikr): SourceEntry {
  const books = [...new Set([...(item.sahih ? [] : [item.citation.source]), ...item.grades.map(grade => grade.citation.source)])];
  return {
    line: adhkarTitle(item), fit: citedBooks(item), quotes: adhkarQuotes(item),
    ...(item.sahih && { links: item.sahih.also.map(place => ({ label: sahihCite(place), url: sahihUrl(place) })) }),
    places: item.grades.map(grade => `${grade.quote.startsWith('قال ') ? '' : `${grade.scholar}: `}«${grade.quote}»${grade.reportedBy ? `، نقله ${grade.reportedBy}` : ''}، ${adhkarCite(grade.citation)}`),
    editions: [
      ...[...new Set(recorded(item).map(place => place.book))].map(book => `${SAHIH[book].title.ar}: ${SAHIH[book].edition}`),
      ...books.flatMap(book => { const edition = sourceById(book)?.edition; return edition ? [`${BOOK[book]}: ${edition}`] : []; }),
    ],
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

export const sahihReportSource = (place: SahihCitation): SourceEntry => ({
  line: sahihCite(place),
  quotes: [],
  links: [{ label: sahihCite(place), url: sahihUrl(place) }],
  editions: [`${SAHIH[place.book].title.ar}: ${SAHIH[place.book].edition}`],
});

export function narrationsSource(narrations: readonly DhikrNarration[]): SourceEntry | undefined {
  const cited = narrations.filter((narration): narration is JudgedNarration => !('book' in narration)).flatMap(({ citation, judgment }) => [citation, judgment.citation]);
  if (!cited.length) return undefined;
  const places = [...new Map(cited.map(citation => [adhkarCite(citation), citation])).entries()];
  return {
    line: places.map(([label]) => label).join(' · '), fit: places.map(([label]) => label), quotes: [],
    links: places.map(([label, { url }]) => ({ label, url })),
    editions: [...new Set(cited.map(citation => citation.source))].flatMap(book => { const edition = sourceById(book)?.edition; return edition ? [`${BOOK[book]}: ${edition}`] : []; }),
  };
}
