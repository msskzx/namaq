import { num } from './arabicNumber';
import { ITQAN_BOOK, ITQAN_EDITION, itqanCredit, itqanInBook, itqanPage, itqanPassage, type ItqanData } from './itqanBalagha';
import { closingOf, openingOf, passage, piecesOf, type BookPiece, type Hidden, type Passage } from '../bookText';
import type { QuizSource } from '../quiz/sources';


const RENAMED: Record<string, string> = { 'فِي أَنْوَاعِ الْحَذْفِ': 'الْحَذْفُ', 'الإطناب الزيادة': 'الإطناب بالزيادة', 'الافتان': 'الافتنان' };
const UNCLEAR = new Set(['الْأَعْلَامُ']);
const CHAPTER: Record<number, string> = { 52: 'الْمَجَازُ', 53: 'التَّشْبِيهُ وَالِاسْتِعَارَةُ', 54: 'الْكِنَايَةُ وَالتَّعْرِيضُ', 55: 'الْحَصْرُ وَالِاخْتِصَاصُ' };

export const BROAD_TERMS = ['الْمَجَازُ', 'التَّشْبِيهُ وَالِاسْتِعَارَةُ', 'الْكِنَايَةُ وَالتَّعْرِيضُ', 'الْحَصْرُ وَالِاخْتِصَاصُ', 'الْحَذْفُ', 'إيجاز الحذف'];
export const BROAD_ITNAB = ['الإطناب بالزيادة', 'الإطناب بالبسط'];

export function termOf(kind: number, heading: string): string | null {
  if (UNCLEAR.has(heading)) return null;
  return heading ? RENAMED[heading] ?? heading : CHAPTER[kind] ?? null;
}

export function termOfParagraph(itqan: ItqanData, paragraph: { kind: string; heading: string }): string | null {
  const kind = Number(Object.keys(itqan.kinds).find(at => itqan.kinds[Number(at)] === paragraph.kind));
  return kind ? termOf(kind, paragraph.heading) : null;
}

export type TermQuote = { book: 'itqan' | 'talkhis'; part: number; pages: [number, number]; id: number; text: string };
export type BalaghaTerm = { name: string; kind: number; defines: boolean; quotes: TermQuote[] };
export type BalaghaTermsData = { terms: BalaghaTerm[] };

export const plainName = (name: string) => name.replace(/[ً-ٰٟ]/g, '');

const TALKHIS_SHORT = 'تلخيص المفتاح للقزويني';
const TALKHIS_EDITION = 'تلخيص المفتاح لجلال الدين القزويني (ت ٧٣٩هـ)، متنًا فوق شرح بهاء الدين السبكي «عروس الأفراح في شرح تلخيص المفتاح»، تحقيق عبد الحميد هنداوي، المكتبة العصرية، ١٤٢٣هـ/٢٠٠٣م';
const TERM_EDITION: Record<TermQuote['book'], string> = {
  itqan: `${ITQAN_BOOK}، ${ITQAN_EDITION}. النص من نسخة المكتبة الشاملة التي نشرها موقع تراث، الفقرة كاملة كما في الكتاب.`,
  talkhis: `${TALKHIS_EDITION}. كلام القزويني في أعلى الصفحة، من نسخة المكتبة الشاملة التي نشرها موقع تراث. لم يعرّفه السيوطي في الإتقان، فنقلنا تعريف القزويني.`,
};
export const termCredit = (quote: TermQuote) => quote.book === 'itqan'
  ? itqanCredit(quote)
  : `${TALKHIS_SHORT}، في عروس الأفراح ${num(quote.part)}/${num(quote.pages[0])}${quote.pages[1] !== quote.pages[0] ? `–${num(quote.pages[1])}` : ''}`;
export const termSource = (quote: TermQuote): QuizSource => {
  const at = `${num(quote.part)}/${num(quote.pages[0])}${quote.pages[1] !== quote.pages[0] ? `–${num(quote.pages[1])}` : ''}`;
  return quote.book === 'itqan'
    ? { book: ITQAN_BOOK, author: 'السيوطي', at, url: termPage(quote), edition: TERM_EDITION.itqan, read: itqanInBook(quote) }
    : { book: 'تلخيص المفتاح', author: 'القزويني', at: `في عروس الأفراح ${at}`, url: termPage(quote), edition: TERM_EDITION.talkhis };
};
export const termPassage = (quote: Pick<TermQuote, 'book' | 'id' | 'text'>): Passage => passage(quote.book, quote.id, quote.text, quote.book === 'talkhis');

export const termPieces = (quotes: readonly Pick<TermQuote, 'book' | 'id' | 'text'>[], hidden: readonly Hidden[] = []): BookPiece[] =>
  piecesOf(quotes.map(quote => ({ book: quote.book, at: quote.id, text: quote.text, cut: quote.book === 'talkhis' })), ' ', 0, hidden);

export const examplePassage = (example: Pick<TermExample, 'id' | 'text'>): Passage => itqanPassage(example);

const QUOTED = /﴿[^﴾]*﴾/g;
const OWN_WORDS = /[\p{L}]/u;

export function exampleLead(example: Pick<TermExample, 'id' | 'text'>): Passage | undefined {
  const lead = example.text.slice(0, Math.max(example.text.indexOf('﴿'), 0)).trimEnd();
  return lead ? openingOf(examplePassage(example), lead) : undefined;
}

export function exampleRest(example: Pick<TermExample, 'id' | 'text' | 'undrawn'>): Passage | undefined {
  const from = example.text.indexOf('﴿');
  const rest = from >= 0 ? example.text.slice(from) : '';
  return rest && (example.undrawn || OWN_WORDS.test(rest.replace(QUOTED, ''))) ? closingOf(examplePassage(example), rest) : undefined;
}

export const termPage = (quote: TermQuote) => quote.book === 'itqan' ? itqanPage(quote) : `https://shamela.ws/book/11151/${quote.id}`;

export const exampleSource = (example: Pick<TermExample, 'part' | 'pages' | 'id' | 'text'>): QuizSource => ({
  ...termSource({ book: 'itqan', part: example.part, pages: example.pages, id: example.id, text: example.text }),
  edition: `${ITQAN_BOOK}، ${ITQAN_EDITION}. الفقرة كاملة كما في الكتاب، تحت عنوانه.`,
});

export const chapterTitle = (itqan: ItqanData, kind: number) => plainName(itqan.kinds[kind] ?? '');

export type TermExample = { entry: number; text: string; part: number; pages: [number, number]; id: number; ayat: string[]; undrawn: boolean };

export function itqanExample(itqan: ItqanData, entry: number): (TermExample & { term: string }) | undefined {
  const found = itqan.entries[entry];
  if (!found) return undefined;
  const [kind, heading, part, first, last, id, text, places] = found;
  const term = termOf(kind, heading);
  const ayat = [...new Set(places.filter(place => place[4] === 1).map(([surah, ayah]) => `${surah}:${ayah}`))];
  const drawn = new Set(places.filter(place => place[4] === 1).map(place => place[5]));
  const undrawn = Array.from({ length: text.split('﴿').length - 1 }, (_, quote) => quote).some(quote => !drawn.has(quote));
  return term && ayat.length ? { term, entry, text, part, pages: [first, last], id, ayat, undrawn } : undefined;
}

const examples = new WeakMap<ItqanData, Map<string, TermExample[]>>();

export function termExamples(itqan: ItqanData, name: string): TermExample[] {
  let index = examples.get(itqan);
  if (!index) {
    index = new Map();
    itqan.entries.forEach((_, entry) => {
      const found = itqanExample(itqan, entry);
      if (!found) return;
      const { term, ...example } = found;
      index!.set(term, [...(index!.get(term) ?? []), example]);
    });
    examples.set(itqan, index);
  }
  return index.get(name) ?? [];
}

export const examplesOf = (itqan: ItqanData, term: Pick<BalaghaTerm, 'name' | 'quotes'>): (TermExample & { inDefinition: boolean })[] =>
  termExamples(itqan, term.name).map(example => ({ ...example, inDefinition: term.quotes.some(quote => quote.text === example.text) }));

export function exampleWords(itqan: ItqanData, example: Pick<TermExample, 'entry'>, key: string): [number, number][] {
  const runs: [number, number][] = [];
  for (const [, , from, to] of itqan.entries[example.entry][7].filter(([surah, ayah]) => `${surah}:${ayah}` === key).sort((a, b) => a[2] - b[2])) {
    const run = runs.at(-1);
    if (run && from <= run[1] + 1) run[1] = Math.max(run[1], to);
    else runs.push([from, to]);
  }
  return runs;
}

export function termsByChapter(data: BalaghaTermsData): [number, BalaghaTerm[]][] {
  const chapters = new Map<number, BalaghaTerm[]>();
  for (const term of data.terms) chapters.set(term.kind, [...(chapters.get(term.kind) ?? []), term]);
  return [...chapters];
}

export const searchTerms = (data: BalaghaTermsData, query: string) => {
  const plain = plainName(query).trim();
  return plain ? data.terms.filter(term => plainName(term.name).includes(plain)) : data.terms;
};

export const termNamed = (data: BalaghaTermsData, name: string) => data.terms.find(term => term.name === name || plainName(term.name) === plainName(name));
