import { citationStatements } from '../../../../shared/citationStatements';
import type { AppCite } from '../../../../shared/battles/battle';
import { GEONAMES } from '../../../../shared/battles/geonames';
import { sourceById } from '../../../../shared/sources';
import { flat, withoutNoteMarks } from '../../../../shared/siyarCites';
import { siyarQuoteCite, siyarUrl } from '../../../../shared/siyarPages';
import { graphStories, type GraphStory } from './stories';
import { readSources, type GraphDb } from './db';

export const digits = (line: string) => line.replace(/\d/g, n => '٠١٢٣٤٥٦٧٨٩'[Number(n)]);

export function siyar(volume: number, page: number, words: string, end?: number): AppCite {
  const text = withoutNoteMarks(words);
  const part = volume <= 2 ? 'السيرة ' + volume : volume === 3 ? 'سيرة الخلفاء الراشدين' : 'ج ' + (volume - 3);
  const range = end && end !== page ? page + '–' + end : page;
  const cite = digits('سير أعلام النبلاء، ' + part + '، ص ' + range);
  return { text, cite: siyarQuoteCite(cite, text), url: siyarUrl(volume, page) };
}

export function anchored({ anchor, endPage, quote }: { anchor: string; endPage?: number; quote: string }) {
  const [volume, page] = anchor.split('-')[0].split('/').map(Number);
  return siyar(volume, page, quote, endPage);
}

export function hadith(book: string, number: number, text: string) {
  if (book !== 'bukhari' && book !== 'muslim') throw Error('Unknown story edition ' + book);
  const title = book === 'bukhari' ? 'صحيح البخاري' : 'صحيح مسلم';
  return { text, cite: digits(title + '، رقم ' + number), url: 'https://sunnah.com/' + book + ':' + number };
}

type Printed = { source: string; citation: string; passage: string };
type Reports = Map<string, Pick<GraphStory['reports'][number], 'start' | 'end' | 'hadith' | 'source' | 'quote'>>;
type Quote = { volume: number; page: string; raw: string; anchor: string; work: { slug: string } };
type Statement = { statement: { id: string }; quotes: Quote[]; report?: { frame?: string[]; isnadSpan?: string } };
type Citation = { selector: { id: string }; raw: string; anchor: string };
type HistorySource = {
  evidence?: Parameters<typeof citationStatements<Statement>>[0] & { assertion: { status: string }; citations?: Citation[] };
  witness?: { id: string; payload: Printed & {
    story?: string; start: number; end: number; report?: string; quote?: string; passages?: { anchor: string; passage: string }[];
  } };
};

function placeCitation({ source, citation, passage }: Printed): AppCite {
  if (source === 'siyar-alam-al-nubala-risalah') return anchored({ anchor: citation.slice(6), quote: passage });
  const book = sourceById(source);
  const match = /^(\S+) (\d+(?:\/\d+)?) · Shamela (\d+)$/.exec(citation);
  if (!book || !match || match[1] !== source) throw Error('Missing place source ' + citation);
  const page = match[2].includes('/') ? match[2] : 'ص ' + match[2];
  return { text: passage, cite: book.title.ar + '، ' + digits(page), url: book.link.url + '/' + match[3] };
}

const AYAH_ONLY = /^﴿[^﴾]*﴾$/;

function besideAyah(quotes: Quote[]): AppCite[] {
  const said = quotes.filter(({ raw }) => !AYAH_ONLY.test(raw));
  if (!said.length) return [];
  const text = said.reduce((words, { raw, anchor }, i) => {
    if (!i) return raw;
    const [place, start] = JSON.parse(anchor);
    const [before, , end] = JSON.parse(said[i - 1].anchor);
    return words + (place === before && Number(start) - Number(end) <= 1 ? ' ' : ' … ') + raw;
  }, '');
  const { title, link } = sourceById('itqan')!;
  return [{ text, cite: title.ar + '، ' + digits(said[0].volume + '/' + said[0].page), url: link.url }];
}

function isnadOf({ quotes, report }: Statement, citations: Citation[]): string | undefined {
  const ids = report?.frame ?? (report?.isnadSpan ? [report.isnadSpan] : []);
  const words = ids.map(id => {
    const found = citations.find(({ selector }) => selector.id === id);
    if (!found) throw Error('Missing isnad ' + id);
    const [page, start, end] = JSON.parse(found.anchor);
    let length = found.raw.length;
    for (const quote of quotes) {
      const [source, from, to] = JSON.parse(quote.anchor);
      if (source === page && Number(to) >= Number(end) && Number(from) < Number(end)) {
        length = Math.min(length, Math.max(0, Number(from) - Number(start)));
      }
    }
    return found.raw.slice(0, length);
  }).filter(Boolean);
  return words.length ? flat(withoutNoteMarks(words.join(' '))) : undefined;
}

function quoted(statement: Statement, citations: Citation[]): AppCite[] {
  const { quotes } = statement;
  const book = quotes[0]?.work.slug;
  if (book === 'al-itqan') return besideAyah(quotes);
  if (book && book !== 'siyar-alam-al-nubala') throw Error('Unknown book ' + book);
  const isnad = isnadOf(statement, citations);
  return quotes.map(q => ({ ...siyar(q.volume, Number(q.page), q.raw), ...(isnad && { isnad }) }));
}

function citations(source: HistorySource, reports: Reports): AppCite[] {
  if (source.evidence) {
    const { citations: cited = [], statements } = source.evidence;
    return citationStatements(source.evidence).flatMap(({ statement, scope, support }) => {
      const refs = quoted(statement, cited);
      if (!scope) return refs;
      const targets = support ?? statements;
      const judgment = { scope, support: targets.flatMap(target => quoted(target, cited)) };
      return refs.map(ref => ({ ...ref, judgment }));
    });
  }
  const p = source.witness?.payload;
  if (!p) return [];
  if (p.story) {
    const selected = reports.get(p.story);
    if (!selected || p.start < selected.start || p.end > selected.end || p.start >= p.end) throw Error('Detached story role ' + p.story);
    const text = selected.quote.slice(p.start - selected.start, p.end - selected.start);
    if (selected.hadith) return [hadith(selected.hadith.edition.slug, selected.hadith.number, text)];
    const { volume, page, endPage } = selected.source!;
    return [siyar(volume, page, text, endPage)];
  }
  if (p.source === 'geonames') {
    const match = /^GeoNames (\d+(?:, \d+)*)$/.exec(p.citation);
    if (!match) throw Error('Invalid GeoNames source ' + p.citation);
    return [...new Set(match[1].split(', '))].map(id => ({
      text: '', cite: GEONAMES + '، رقم ' + digits(id), url: 'https://www.geonames.org/' + id,
    }));
  }
  if (p.citation) return [placeCitation(p)];
  if (p.quote && p.report) {
    const [kind, book, n, page, last] = JSON.parse(p.report);
    if (kind === 'PAGE' && book === 'siyar-alam-al-nubala-risalah') return [siyar(Number(n), Number(page), p.quote, Number(last))];
    return [hadith(book, Number(n), p.quote)];
  }
  return (p.passages ?? []).map(({ anchor, passage }) => {
    if (!p.source.startsWith('hadith:')) return anchored({ anchor, quote: passage });
    const [, book, n] = p.source.split(':');
    if (n !== 'chapter') return hadith(book, Number(n), passage);
    return { text: passage, cite: 'صحيح البخاري، ' + anchor.split(' · ')[1] };
  });
}

export async function historyCites(db: GraphDb, keys: Set<string>, reports: Reports) {
  const stories = graphStories(db);
  const accounts = new Map<string, { disputed: boolean; refs: AppCite[] }>();
  const ids = [...keys];
  for (let i = 0; i < ids.length; i += 200) {
    const sources = await readSources<HistorySource>(db, ids.slice(i, i + 200));
    for (const [id, source] of sources) {
      const report = source.witness?.payload.story;
      if (report && !reports.has(report)) reports.set(report, await stories.roleSource(report));
      accounts.set(id, { disputed: source.evidence?.assertion.status === 'DISPUTED', refs: citations(source, reports) });
    }
  }
  if (accounts.size !== keys.size) throw Error('Missing history evidence');
  return {
    disputed: (id: string) => accounts.get(id)?.disputed,
    refs: (ids: string[]) => ids.flatMap(id => accounts.get(id)?.refs ?? []),
  };
}
