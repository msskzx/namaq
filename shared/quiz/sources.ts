import { judgmentScope } from '../citationStatements';
import type { AppCite } from '../battles/battle';
import type { Citation } from '../quran/mutashabih/types';
import { digitsOf, num } from '../quran/arabicNumber';
import { SURAH_NAMES } from '../quran/surahNames';
import { citationInBook } from '../readerBooks';
import type { InBook } from '../inApp';
import type { Passage } from '../bookText';
import { SOURCES } from '../sources';

export type QuizSource = { book: string; author?: string; at?: string; quote?: string; words?: Passage | readonly Passage[]; cited?: string; by?: string; isnad?: string; url?: string; edition?: string; read?: InBook };

export const booksOnly = (sources: QuizSource[]): QuizSource[] => sources.map(({ book, author, edition }) => ({ book, ...(author && { author }), ...(edition && { edition }) }));

export const ayahPlace = (key: string) => {
  const [surah, ayah] = key.split(':').map(Number);
  return `${SURAH_NAMES[surah]} ${num(ayah)}`;
};

export const MUSHAF_BOOK = 'مصحف المدينة برواية حفص';

export const mushafSource = (key: string, page?: number): QuizSource => ({
  book: MUSHAF_BOOK,
  at: page ? `${ayahPlace(key)}، ص ${num(page)}` : ayahPlace(key),
});

export function judgmentCaption({ judgment }: AppCite) {
  if (!judgment || judgment.scope === 'readings') return;
  const targets = judgment.support.map(ref => [ref.isnad, '«' + ref.text + '» (' + ref.cite + ')'].filter(Boolean).join(' '));
  return [judgmentScope[judgment.scope], ...targets].join(' · ');
}

export function citeSource(ref: AppCite): QuizSource {
  const caption = judgmentCaption(ref);
  const at = ref.cite.indexOf('، ');
  return {
    book: at < 0 ? ref.cite : ref.cite.slice(0, at),
    ...(at >= 0 && { at: ref.cite.slice(at + 2) }),
    ...(ref.text && { quote: ref.text }),
    ...(ref.isnad && { isnad: ref.isnad }),
    ...(caption && { by: caption }),
    ...(ref.url && { url: ref.url }),
  };
}

export function uniqueSources(sources: QuizSource[]): QuizSource[] {
  const seen = new Set<string>();
  return sources.filter(source => {
    const id = JSON.stringify([source.book, source.at, source.quote, source.by, source.isnad]);
    return !seen.has(id) && !!seen.add(id);
  });
}

const MUTASHABIH_SHORT: Record<string, string> = { K: 'أسرار التكرار', I: 'درة التنزيل', G: 'ملاك التأويل', Z: 'البرهان في علوم القرآن' };

export function citationSource(citation: Pick<Citation, 'id' | 'book' | 'locator' | 'quote' | 'url'> & Partial<Pick<Citation, 'edition'>>): QuizSource {
  const comma = citation.book.indexOf('، ');
  const title = comma < 0 ? citation.book : citation.book.slice(comma + 2);
  const read = citationInBook(citation);
  return {
    book: MUTASHABIH_SHORT[citation.id[0]] ?? title,
    ...(comma >= 0 && { author: citation.book.slice(0, comma) }),
    at: digitsOf(citation.locator.replace(/^§\s*/, '')),
    quote: citation.quote,
    cited: citation.id,
    url: citation.url,
    ...(citation.edition && { edition: citation.edition }),
    ...(read && { read }),
  };
}

const CITED_BY_HADITH = new Set(['صحيح البخاري', 'صحيح مسلم', 'سنن أبي داود', 'سنن الترمذي', 'سنن النسائي', 'سنن ابن ماجه', 'مسند أحمد', 'مسند الإمام أحمد']);

export const numbered = (place: string, book: string) =>
  (/^[٠-٩][٠-٩،–\- ]*$/.test(place) ? `${CITED_BY_HADITH.has(book) ? 'رقم' : 'ص'} ${place}` : place);

export type ReferenceLine = { text: string; words?: Passage | readonly Passage[]; cited?: string; cite?: string; url?: string; read?: InBook };

export const MUSHAF_LINE = 'القرآن الكريم';

const letters = (text: string) => text.replace(/[^ء-ي ]/g, '');
const OF_SURAH = new RegExp(`^(${Object.values(SURAH_NAMES).map(letters).join('|')}) `);
const placed = (places: string[]) => (OF_SURAH.test(`${letters(places[0]).trim()} `) ? `سورة ${places[0]}` : `${MUSHAF_LINE}، ${places[0]}`);

const ofAuthor = (author: string) => (author.startsWith('ال') ? `لل${author.slice(2)}` : `ل${author.replace(/^أبو /, 'أبي ')}`);

export function byLine(book: string, author?: string) {
  if (!author || book.includes(author)) return book;
  if (!/^[ء-ي]/.test(author)) return `${book}، ${author}`;
  const [name, ...rest] = book.split('، ');
  return [`${name} ${ofAuthor(author)}`, ...rest].join('، ');
}

export function listedEdition(book: string, url?: string): string | undefined {
  const books = SOURCES.filter(source => source.group === 'books');
  const named = books.filter(source => source.title.ar === book);
  const home = (source: (typeof SOURCES)[number]) => source.link.url.replace(/\/index\.html$/, '');
  const linked = url ? books.filter(source => url === source.link.url || url.startsWith(`${home(source)}/`)) : [];
  const listed = linked.length === 1 ? linked : named;
  return listed.length === 1 ? listed[0].edition : undefined;
}

export const editionsOf = (quotes: readonly { url?: string }[]) =>
  [...new Set(quotes.flatMap(quote => (quote.url ? [listedEdition('', quote.url) ?? ''] : [])).filter(Boolean))];

export function referenceGroups(sources: QuizSource[]): { title: string; lines: ReferenceLine[]; places: string[]; editions: string[]; book?: string; fit?: string[] }[] {
  const groups = new Map<string, ReferenceLine[]>();
  const placesOf = new Map<string, string[]>();
  const fits = new Map<string, string[]>();
  const books = new Map<string, string>();
  const mushaf = sources.filter(source => source.book === MUSHAF_BOOK);
  if (mushaf.length) {
    const each = [...new Set(mushaf.flatMap(source => (source.at ? [source.at.split('، ص ')[0]] : [])))];
    const title = each.length ? [placed(each), ...each.slice(1)].join('، ') : MUSHAF_LINE;
    if (title.startsWith(MUSHAF_LINE)) books.set(title, MUSHAF_LINE);
    if (each.length > 1) fits.set(title, [placed(each), ...each.slice(1)]);
    groups.set(title, [{ text: MUSHAF_BOOK }, ...mushaf.flatMap(source => (source.at ? [{ text: source.at }] : []))]);
    const pages = [...new Set(mushaf.flatMap(source => (source.at?.includes('، ص ') ? [`ص ${source.at.split('، ص ')[1]}`] : [])))];
    placesOf.set(title, [MUSHAF_BOOK, ...pages]);
  }
  const editions = new Map<string, string[]>();
  for (const source of sources) {
    if (source.book === MUSHAF_BOOK) continue;
    const title = byLine(source.book, source.author);
    books.set(title, source.book);
    const at = numbered(source.at ?? '', source.book);
    const lines = groups.get(title) ?? [];
    const cited = placesOf.get(title) ?? [];
    if (at && !cited.includes(at)) cited.push(at);
    placesOf.set(title, cited);
    if (source.by) lines.push({ text: source.by });
    if (source.isnad) lines.push({ text: source.isnad });
    const words = source.quote && (source.words || source.cited) ? { ...(source.words && { words: source.words }), ...(source.cited && { cited: source.cited }) } : {};
    if (source.url) lines.push({ text: source.quote ?? '', ...words, cite: at, url: source.url, ...(source.read && { read: source.read }) });
    else lines.push({ text: source.quote ? `«${source.quote}»${at ? `، ${at}` : ''}` : at, ...words, ...((words.words || words.cited) && at ? { cite: at } : {}) });
    groups.set(title, lines);
    const printed = editions.get(title) ?? [];
    const edition = source.edition ?? listedEdition(source.book, source.url);
    if (edition && !printed.includes(edition)) editions.set(title, [...printed, edition]);
  }
  return [...groups].map(([title, lines]) => ({
    title, places: placesOf.get(title) ?? [], editions: editions.get(title) ?? [], ...(books.has(title) && books.get(title) !== title && { book: books.get(title) }), ...(fits.has(title) && { fit: fits.get(title) }),
    lines: [...lines, ...(editions.get(title) ?? []).map((text): ReferenceLine => ({ text }))].filter(line => line.text || line.url),
  }));
}

export type SourceEntry = { line: string; book?: string; quotes: ReferenceLine[]; links?: { label: string; url: string }[];
  places?: string[];
  fit?: string[];
  editions?: string[];
  notes?: string[] };

export function mergeSources<T extends SourceEntry>(sources: T[]): SourceEntry[] {
  const books = new Map<string, SourceEntry>();
  for (const source of sources) {
    const was = books.get(source.line);
    if (!was) {
      books.set(source.line, { line: source.line, ...(source.book && { book: source.book }), quotes: [...source.quotes], ...(source.links && { links: [...source.links] }),
        ...(source.places && { places: [...source.places] }), ...(source.editions && { editions: [...source.editions] }), ...(source.notes && { notes: [...source.notes] }) });
      continue;
    }
    for (const place of source.places ?? []) if (!was.places?.includes(place)) was.places = [...(was.places ?? []), place];
    for (const edition of source.editions ?? []) if (!was.editions?.includes(edition)) was.editions = [...(was.editions ?? []), edition];
    for (const note of source.notes ?? []) if (!was.notes?.includes(note)) was.notes = [...(was.notes ?? []), note];
    for (const quote of source.quotes)
      if (!was.quotes.some(other => other.text === quote.text && other.cite === quote.cite && other.url === quote.url)) was.quotes.push(quote);
    for (const link of source.links ?? [])
      if (!was.links?.some(other => other.url === link.url)) was.links = [...(was.links ?? []), link];
  }
  return [...books.values()];
}

export const withNote = (entries: SourceEntry[], note: string): SourceEntry[] => entries.map((entry, at) => (at ? entry : { ...entry, notes: [...(entry.notes ?? []), note] }));

export const notesOf = (entries: SourceEntry[]) => [...new Set(entries.flatMap(entry => entry.notes ?? []))];

export const sourceEntries = (sources: QuizSource[]): SourceEntry[] => referenceGroups(sources).map(group => ({
  line: group.title, ...(group.book && { book: group.book }), quotes: group.lines,
  ...(group.places.length && { places: group.places }), ...(group.editions.length && { editions: group.editions }),
  ...(group.fit && { fit: group.fit }),
}));
