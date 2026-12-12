// see docs/person-tarjama.md
import { hasTarjama, type TarjamaBook } from '@shared/tarjamaText';
export const TARJAMA_FILE = 'shared/data/tarajim/tarjama.json';

export type { TarjamaBook } from '@shared/tarjamaText';
export type TarjamaEntry = TarjamaBook['entries'][string];

type Entry = { volume: number; number?: string; from: string };
type PageOf = (volume: number, page: number) => string | undefined;

const CALIPHS_VOLUME = 3;
const PAGES_MISSING_AT_MOST = 3;
const NUMBERED = /^[٠-٩]+(?: - |\s*\n\s*\n- )/mu;
const CALIPH_HEADING = /^\[- /mu;
const NOTE_MARK = /\s*\(\s*[٠-٩]+\s*\)/gu;
const ANCHOR = /\s*\*+/gu;
const RUMUZ = /\*+\s*(\([^)]*\))\s*$/u;

const headingAt = (text: string, number: string) => {
  const found = new RegExp(`^${number}(?: - |\\s*\\n\\s*\\n- )`, 'mu').exec(text);
  return found ? { at: found.index, after: found.index + found[0].length } : undefined;
};

const nextHeading = (text: string, volume: number) => {
  const found = (volume === CALIPHS_VOLUME ? CALIPH_HEADING : NUMBERED).exec(text);
  return found?.index;
};

function cleanHeading(line: string) {
  const rumuz = RUMUZ.exec(line);
  const name = (rumuz ? line.slice(0, rumuz.index) : line).replace(NOTE_MARK, '').replace(ANCHOR, '').trim();
  return rumuz ? `${name} ${rumuz[1]}` : name;
}

const cleanBody = (text: string) => text.replace(NOTE_MARK, '').split(/\n\s*\n/u).map((para) => para.trim()).filter(Boolean).join('\n');

export function tarjamaOf({ entry }: { entry: Entry }, pageOf: PageOf): TarjamaEntry | undefined {
  if (!hasTarjama(entry)) return undefined;
  const first = Number(entry.from);
  const opening = pageOf(entry.volume, first);
  if (!opening) throw new Error(`no page v${entry.volume}/${first}`);
  let start: number;
  let headingLine = '';
  if (entry.volume === CALIPHS_VOLUME) {
    const found = CALIPH_HEADING.exec(opening);
    if (!found) throw new Error(`no caliph heading on v${entry.volume}/${first}`);
    start = found.index;
  } else {
    const found = entry.number ? headingAt(opening, entry.number) : undefined;
    if (!found) throw new Error(`no heading «${entry.number} -» on v${entry.volume}/${first}`);
    const lineEnd = opening.indexOf('\n', found.after);
    headingLine = cleanHeading(opening.slice(found.after, lineEnd < 0 ? undefined : lineEnd));
    start = lineEnd < 0 ? opening.length : lineEnd;
  }
  const pages: TarjamaEntry['pages'] = [];
  const head = (text: string) => (headingLine && !pages.length ? `${headingLine}\n${text}` : text);
  let text = opening.slice(start);
  let page = first;
  let missing = 0;
  for (;;) {
    const fromAt = page === first && entry.volume === CALIPHS_VOLUME ? 1 : 0;
    const end = nextHeading(text.slice(fromAt), entry.volume);
    const kept = cleanBody(end === undefined ? text : text.slice(0, end + fromAt));
    if (kept || (headingLine && !pages.length)) pages.push([page, head(kept)]);
    if (end !== undefined) break;
    let next: string | undefined;
    do {
      page++;
      next = pageOf(entry.volume, page);
      missing = next === undefined ? missing + 1 : 0;
    } while (next === undefined && missing <= PAGES_MISSING_AT_MOST);
    if (next === undefined) break;
    text = next;
  }
  return { volume: entry.volume, pages };
}
