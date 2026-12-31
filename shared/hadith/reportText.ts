import { matchedWords } from '../search/words';
import { passage, type BookId, type Passage } from '../bookText';
import { printedIsnad, splitLead, type HadithUnitView, type ReportView, type SceneLine } from '../hadith';
import { reportLines, type AppReport } from '../stories/story';
import { prophetSaying, type AppCite, type AppMoment } from '../battles/battle';
import type { SahihHadith, SahihRoute } from '../sahih';
import { namePieces, type SahihQuote } from '../tarajim';

export type Place = { book: BookId; at: number };

export type SceneBlock =
  | { kind: 'narration'; line: number; text: Passage }
  | { kind: 'turn'; line: number; speaker?: string; lead?: Passage; text: Passage };

export type SceneText = { isnad?: Passage; lines: SceneLine[]; blocks: SceneBlock[]; tailLine?: number };

export type UnitReport = { unit: Pick<HadithUnitView, 'book' | 'reports'>; report: ReportView };
export type Told = AppReport | UnitReport;

const UNIT_BOOKS: Record<string, BookId> = { 'صحيح البخاري': 'bukhari', 'صحيح مسلم': 'muslim', 'فتح الباري بشرح صحيح البخاري': 'fath' };
const SIYAR = /^https:\/\/shamela\.ws\/book\/10906\/(\d+)$/;
const SUNNAH = /^https:\/\/sunnah\.com\/(bukhari|muslim):(\d+)$/;

export function citedPlace(url: string): Place {
  const sahih = SUNNAH.exec(url);
  if (sahih) return { book: sahih[1] as BookId, at: Number(sahih[2]) };
  const siyar = SIYAR.exec(url);
  if (siyar) return { book: 'siyar', at: Number(siyar[1]) };
  throw new Error(`no book for ${url}`);
}

const PLACE_BOOKS: Record<string, BookId> = { 9777: 'biladi', 23735: 'yaqut', 23677: 'shurrab', 36540: 'lughat', 71: 'asakir' };

export function placeWords({ text, url = '' }: AppCite): Passage {
  const [, id = '', page] = /^https:\/\/shamela\.ws\/book\/(\d+)\/(\d+)$/.exec(url) ?? [];
  if (!PLACE_BOOKS[id]) throw new Error(`no book of places for ${url}`);
  return passage(PLACE_BOOKS[id], Number(page), text, true);
}

export function siyarQuote(text: string, url: string, held: Readonly<Record<string, readonly string[]>>): Passage[] | undefined {
  const page = SIYAR.exec(url);
  if (!page || !held[page[1]]?.includes(text)) return undefined;
  const pieces = text.split('…').map(piece => piece.trim()).filter(Boolean);
  return pieces.length ? pieces.map(piece => passage('siyar', Number(page[1]), piece, true)) : undefined;
}

export const unitBook = (title: string): BookId => {
  const book = UNIT_BOOKS[title];
  if (!book) throw new Error(`no book for ${title}`);
  return book;
};

const unitPlace = ({ unit, report }: UnitReport): Place => ({ book: unitBook(unit.book), at: unit.reports.indexOf(report) });

const cut = (place: Place, text: string, part = true) => passage(place.book, place.at, text, part);

function blocksOf(place: Place, lines: readonly SceneLine[]): SceneBlock[] {
  return lines.flatMap((line, i): SceneBlock[] => {
    if (line.kind === 'narration') {
      const next = lines[i + 1];
      const before = next?.kind === 'turn' && next.lead === undefined ? splitLead(line.text).before : line.text;
      return before ? [{ kind: 'narration', line: i, text: cut(place, before) }] : [];
    }
    const previous = lines[i - 1];
    const lead = line.lead ?? (previous?.kind === 'narration' ? splitLead(previous.text).lead : undefined);
    return [{ kind: 'turn', line: i, ...(line.speaker ? { speaker: line.speaker } : {}), ...(lead ? { lead: cut(place, lead) } : {}), text: cut(place, line.text) }];
  });
}

export function sceneText(told: Told): SceneText {
  if ('moments' in told) {
    const place = citedPlace(told.url);
    const lines = reportLines(told);
    return { ...(told.isnad ? { isnad: cut(place, told.isnad) } : {}), lines, blocks: blocksOf(place, lines),
      tailLine: lines.length - (told.moments.at(-1)?.turns?.length ?? 0) };
  }
  const place = unitPlace(told);
  const lines = told.report.scenes.flatMap(scene => scene.lines);
  const isnad = printedIsnad(told.report);
  return { ...(isnad ? { isnad: cut(place, isnad) } : {}), lines, blocks: blocksOf(place, lines) };
}

export function reportWords(report: AppReport): { isnad?: Passage; words: Passage[] } {
  const place = citedPlace(report.url);
  return { ...(report.isnad ? { isnad: cut(place, report.isnad) } : {}), words: report.moments.map(moment => cut(place, moment.text)) };
}

export function momentPiece(report: { url: string; moments: readonly { text: string }[] }, moment: number, text: string): Passage {
  const whole = report.moments[moment]?.text.trim() ?? '';
  if (!text || !(whole.startsWith(text) || whole.endsWith(text))) throw new Error(`«${text.slice(0, 30)}» neither opens nor ends moment ${moment} of ${report.url}`);
  return cut(citedPlace(report.url), text);
}

export function unitWords(told: UnitReport): { frame?: Passage; words: Passage[] } {
  const place = unitPlace(told);
  const { frame, fullText, statements } = told.report;
  return { ...(frame ? { frame: cut(place, frame) } : {}), words: fullText ? [cut(place, fullText, false)] : statements.map(text => cut(place, text, statements.length > 1)) };
}

export function routeWords(book: 'bukhari' | 'muslim', n: number, route: SahihRoute): { chain: Passage; words: Passage } {
  const end = route.isnadEnd ?? 0;
  return { chain: passage(book, n, route.text.slice(0, end), true), words: passage(book, n, route.text.slice(end), end > 0) };
}

export function reportMatch(book: 'bukhari' | 'muslim', n: number, route: SahihRoute, query: string) {
  const spans = matchedWords(route.text, query);
  if (!spans.length) return undefined;
  const { from, to } = spans[0];
  const phrases: typeof spans = [];
  const boundary = route.isnadEnd ?? 0;
  for (const span of spans) {
    const last = phrases.at(-1);
    if (last && (last.from < boundary) === (span.from < boundary) && !route.text.slice(last.to, span.from).trim()) last.to = span.to;
    else phrases.push({ ...span });
  }
  const context = route.text.slice(0, from).match(/(?:\S+\s+){1,2}$/u)?.index ?? from;
  const start = route.text[context - 1] === '﴿' ? context - 1 : context;
  const before = route.text.slice(0, start);
  return {
    quranOpen: before.lastIndexOf('﴿') > before.lastIndexOf('﴾'),
    preview: passage(book, n, route.text.slice(start), start > 0),
    through: passage(book, n, route.text.slice(0, to), to < route.text.length),
    lit: phrases.map(span => route.text.slice(span.from, span.to).replace(/\s+/gu, ' ')),
  };
}

export function openingWords(book: 'bukhari' | 'muslim', hadith: Pick<SahihHadith, 'n' | 'routes'>): Passage {
  const route = hadith.routes[0];
  const end = route.isnadEnd ?? 0;
  const words = route.text.slice(end);
  const from = end + words.length - words.trimStart().length;
  const to = route.text.trimEnd().length;
  return passage(book, hadith.n, route.text.slice(from, to), from > 0 || to < route.text.length);
}

export type MomentWords = { isnad?: Passage } & ({ whole: Passage } | { lead: Passage; saying: Passage; mark?: Passage; rest?: Passage });

export function momentWords(moment: Pick<AppMoment, 'isnad' | 'quote' | 'url'>): MomentWords {
  const place = citedPlace(moment.url);
  const isnad = moment.isnad ? { isnad: cut(place, moment.isnad) } : {};
  const split = prophetSaying(moment.quote);
  if (!split) return { ...isnad, whole: cut(place, moment.quote, !!moment.isnad) };
  return { ...isnad, lead: cut(place, split.lead), saying: cut(place, split.saying), ...(split.mark ? { mark: cut(place, split.mark) } : {}), ...(split.rest ? { rest: cut(place, split.rest) } : {}) };
}

export type QuoteWords = { isnad?: Passage; lead?: Passage; words: { passage: Passage; name: boolean }[] };

const leadOf = (words: string) => {
  const at = words.search(/[«"“]/);
  return at > 0 && !/[.؟!]/.test(words.slice(0, at)) ? at : 0;
};

export function sahihQuoteWords(quote: SahihQuote, names: readonly string[]): QuoteWords {
  const at = leadOf(quote.words);
  const pieces = namePieces(quote.words.slice(at), names);
  const part = !!quote.isnad || at > 0 || pieces.length > 1;
  return {
    ...(quote.isnad ? { isnad: passage(quote.book, quote.n, quote.isnad, true) } : {}),
    ...(at ? { lead: passage(quote.book, quote.n, quote.words.slice(0, at), true) } : {}),
    words: pieces.map(piece => ({ passage: passage(quote.book, quote.n, piece.text, part), name: piece.name })),
  };
}

export type UnitSharh = {
  reader: { label: string; parts: { words: Passage; mark: boolean }[] }[];
  notes: { words: Passage; narrator?: Passage }[];
  explains: { unit: string; book: string; basis: Passage }[];
  sameEvent: { unit: string; book: string; source: string; basis: Passage }[];
  explainedBy: { unit: string; texts: Passage[] }[];
};

export function unitSharh(unit: HadithUnitView, bookOfUnit: (id: string) => string | undefined): UnitSharh {
  const own = unitBook(unit.book);
  return {
    reader: (unit.reader ?? []).map((page, at) => ({ label: page.label, parts: page.parts.map(part => ({ words: passage(own, at, part.text, page.parts.length > 1), mark: part.mark })) })),
    notes: unit.notes.map((note, at) => ({ words: passage(own, at, note.text), ...(note.narrator ? { narrator: passage(own, at, note.narrator, true) } : {}) })),
    explains: unit.explains.map(item => ({ unit: item.unit, book: item.book, basis: passage(unitBook(item.book), 0, item.basis, true) })),
    sameEvent: unit.sameEvent.map(item => ({ unit: item.unit, book: item.book, source: item.source, basis: passage(unitBook(item.source), 0, item.basis, true) })),
    explainedBy: unit.explainedBy.map(item => {
      const title = bookOfUnit(item.unit);
      if (!title) throw new Error(`no unit ${item.unit}`);
      return { unit: item.unit, texts: item.texts.map((text, at) => passage(unitBook(title), at, text, true)) };
    }),
  };
}

export const babWords = (book: 'bukhari' | 'muslim', kitab: number, title: string): Passage => passage(book, kitab, title, true);
