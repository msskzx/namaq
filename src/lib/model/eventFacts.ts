// see docs/data-pipelines.md
import type { DatabaseSync } from 'node:sqlite';
import type { AppCite } from '@shared/battles/battle';
import { isEditorsHeading, siyarQuoteCite, siyarUrl } from '@shared/siyarPages';
import type { Engagement } from '../catalog/types';
import { locateSpanRecord, runsOn, type Place } from './render';
import type { WorkFolder } from './types';

export interface Reading {
  /** `unit#assertion`: the key an entity file names a rival reading by. */
  readonly ref: string;
  readonly refs: readonly AppCite[];
  /** The book's author sets this reading aside in his own words («وهذا لا يصح»). */
  readonly setAside: boolean;
}

export interface EventFact {
  readonly value: number | string;
  readonly refs: readonly AppCite[];
  readonly rivals: readonly Reading[];
  /** The editions its accepted quotes are read from, by witness slug. */
  readonly sources: readonly string[];
}

export type EventFacts = ReadonlyMap<string, ReadonlyMap<string, EventFact>>;

interface Piece extends Place { readonly source: string; readonly unit: string; readonly statement: string }

const digits = (text: string) => text.replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[Number(d)]);
const oneLine = (text: string) =>
  text.replace(/\s*\(\s*[٠-٩0-9]+\s*\)\s*(?=[،.؛:])/g, '').replace(/\(\s*[٠-٩0-9]+\s*\)/g, ' ').replace(/[،؛]\s*$/, '').replace(/\s+/g, ' ').trim();

const wordsOf = (piece: Piece) => piece.body.slice(piece.start, piece.end);

const joins = (before: Piece, after: Piece) => isEditorsHeading(wordsOf(before)) === isEditorsHeading(wordsOf(after)) && runsOn(before, after);

const siyarCite = ([first, last]: [Piece, Piece]) =>
  digits(`سير أعلام النبلاء، ${first.volume <= 2 ? `السيرة ${first.volume}` : first.volume === 3 ? 'سيرة الخلفاء الراشدين' : `ج ${first.volume - 3}`}، ص ${first.page}${last.page > first.page ? `-${last.page}` : ''}`);

/** The statements as the book prints them: neighbours read as one quote, and words left out inside one statement show as «…». */
export function quotesOf(pieces: readonly Piece[]): AppCite[] {
  const quotes: { pieces: Piece[]; text: string }[] = [];
  const seen = new Set<string>();
  const within = (piece: Piece) => pieces.some((other) => other.volume === piece.volume && other.page === piece.page && other.start <= piece.start && other.end >= piece.end && other.end - other.start > piece.end - piece.start);
  for (const piece of pieces) {
    if (within(piece) && pieces.every((other) => other.unit !== piece.unit || other.statement !== piece.statement || within(other))) continue;
    const key = `${piece.volume}/${piece.page}/${piece.start}-${piece.end}`;
    if (seen.has(key)) continue;
    seen.add(key);
    const quote = quotes.at(-1);
    const before = quote?.pieces.at(-1);
    const words = wordsOf(piece);
    if (!quote || !before) quotes.push({ pieces: [piece], text: words });
    else if (joins(before, piece)) {
      quote.text += before.page === piece.page ? piece.body.slice(before.end, Math.max(before.end, piece.end)) : `${before.body.slice(before.end)} ${piece.body.slice(0, piece.end)}`;
      quote.pieces.push(piece.page === before.page && piece.end < before.end ? before : piece);
    } else if (before.unit === piece.unit && before.statement === piece.statement) {
      quote.text += ` … ${words}`;
      quote.pieces.push(piece);
    } else quotes.push({ pieces: [piece], text: words });
  }
  return quotes.map(({ pieces: held, text }) => {
    const ends: [Piece, Piece] = [held[0], held.at(-1)!];
    return { text: oneLine(text), cite: siyarQuoteCite(siyarCite(ends), text), url: siyarUrl(ends[0].volume, ends[0].page) };
  });
}

/** Reads a unit's statement as its pieces of the page. */
function statementReader(folders: readonly WorkFolder[], root = '.') {
  const units = new Map(folders.flatMap((folder) => folder.units.map((file) => [file.unit.id, { folder, file }] as const)));
  return ({ unit, statement }: { unit: string; statement: string }): Piece[] => {
    const { folder, file } = units.get(unit)!;
    return file.statements.find((each) => each.id === statement)!.spans.map((id) => {
      const span = file.spans.find((each) => each.id === id)!;
      const { key, body, start, end } = locateSpanRecord(folder, span, root);
      return { source: key.split('/')[0], unit, statement, volume: span.volume, page: Number(span.page), body, start, end };
    });
  };
}

export function eventFacts(db: DatabaseSync, folders: readonly WorkFolder[], root = '.'): EventFacts {
  const read = statementReader(folders, root);
  const quoted = db.prepare('SELECT unit, statement FROM event_fact_quote WHERE n = ? ORDER BY ord');
  const piecesOf = (n: number) => (quoted.all(n) as { unit: string; statement: string }[]).flatMap(read);

  const facts = new Map<string, Map<string, { value?: number | Engagement | string; pieces: Piece[]; rivals: Reading[] }>>();
  type Row = { n: number; unit: string; assertion: string; event: string; fact: string; role: string | null; status: string; number: number | null; kind: string | null; place: string | null; set_aside: number };
  const rows = db.prepare('SELECT * FROM event_fact ORDER BY n').all() as unknown as Row[];
  const preferredDates = new Set(rows.filter(r => r.fact === 'EVENT_DATE' && r.status !== 'DISPUTED').map(r => JSON.stringify([r.event, r.role])));
  for (const row of rows) {
    if (row.fact === 'EVENT_DATE' && row.status === 'DISPUTED' && !preferredDates.has(JSON.stringify([row.event, row.role]))) continue;
    const ofEvent = facts.get(row.event) ?? facts.set(row.event, new Map()).get(row.event)!;
    const key = row.role ? `${row.fact}:${row.role}` : row.fact;
    const fact = ofEvent.get(key) ?? ofEvent.set(key, { pieces: [], rivals: [] }).get(key)!;
    const pieces = piecesOf(row.n);
    if (row.status === 'DISPUTED') fact.rivals.push({ ref: `${row.unit}#${row.assertion}`, refs: quotesOf(pieces), setAside: row.set_aside === 1 });
    else {
      fact.value ??= row.number ?? row.kind ?? row.place ?? undefined;
      fact.pieces.push(...pieces);
    }
  }
  return new Map([...facts].map(([event, held]) => [event, new Map([...held].map(([name, { value, pieces, rivals }]) => {
    if (value === undefined) throw new Error(`${event} has no accepted ${name}`);
    return [name, { value, refs: quotesOf(pieces), rivals, sources: [...new Set(pieces.map((piece) => piece.source))] }];
  }))]));
}
