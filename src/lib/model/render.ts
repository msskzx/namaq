// docs/adr/0021-a-span-selects-text-by-quote.md
import { loadStorePage } from '../history/sourceStore';
import { matchForm, resolveSpan } from './span';
import type { SpanRecord, WorkFolder } from './types';

export function locateSpanRecord(folder: WorkFolder, span: SpanRecord, root: string, readPage = loadStorePage) {
  const witness = folder.witnesses.find((w) => w.edition === span.edition);
  if (!witness) throw new Error(`edition "${span.edition}" has no witness`);
  const page = readPage(root, witness.slug, span.volume, span.page);
  const body = span.layer === 'NOTES' ? page?.notes : page?.body;
  if (body == null) throw new Error(`no ${span.layer} text for v${span.volume} page ${span.page}`);
  const { start, end } = resolveSpan(body, span);
  return {
    key: `${witness.slug}/v${span.volume}/${span.page}/${span.layer}`,
    body,
    start,
    end,
    text: matchForm(body.slice(start, end)),
  };
}

export function renderSpanRecord(folder: WorkFolder, span: SpanRecord, root: string) {
  return locateSpanRecord(folder, span, root).text;
}

export interface Place { readonly volume: number; readonly page: number; readonly body: string; readonly start: number; readonly end: number }

const PUNCTUATION_ONLY = /^[\s\p{P}]*$/u;

/** The second quote goes on from the first, with nothing but punctuation between them, on one page or across a clean page break. */
export function runsOn(before: Place, after: Place): boolean {
  if (before.volume !== after.volume) return false;
  if (before.page === after.page) return after.start >= before.start && (after.start < before.end || PUNCTUATION_ONLY.test(before.body.slice(before.end, after.start)));
  return after.page === before.page + 1 && PUNCTUATION_ONLY.test(before.body.slice(before.end)) && PUNCTUATION_ONLY.test(after.body.slice(0, after.start));
}
