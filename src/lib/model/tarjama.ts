// see docs/person-tarjama.md
import { hasTarjama, type TarjamaBook } from '@shared/tarjamaText';
import { HARAKAT } from './span';
export const TARJAMA_FILE = 'shared/data/tarajim/tarjama.json';

export type { TarjamaBook } from '@shared/tarjamaText';
export type TarjamaEntry = TarjamaBook['entries'][string];

type Entry = { volume: number; number?: string; from: string };
export type Pages = { page: (volume: number, page: number) => string | undefined; skipped: (volume: number) => readonly number[]; last: (volume: number) => number };

const CALIPHS_VOLUME = 3;
const NUMBERED = /^([٠-٩]+)(?: - |\s*\n\s*\n- )/gmu;
const CALIPH_HEADING = /^\[- [^\n]*\]\s*$/gmu;
const NOTE_MARK = /\s*\(\s*[٠-٩]+\s*\)/gu;
const ANCHOR = /\s*\*+/gu;
const RUMUZ = /\*+\s*(\([^)]*\))\s*$/u;
const LEAD_IN = /:\s*$|^و$/u;
const SENTENCE_END = /[.؟!»)\]]\s*$/u;
const GROUP_LINE_WORDS = 3;
const COLOPHON = /^(?:جاء في آخر المجلد|تم الجزء|بعونه -تعالى- وتوفيقه نجز)/u;

const bare = (text: string) => text.replace(HARAKAT, '').trim();
const paragraphs = (text: string) => text.split(/\n/u).map((para) => para.trim()).filter(Boolean);
const isGroupLine = (para: string) => !/[.،:؟!()]/u.test(para) && para.split(/\s+/u).length <= GROUP_LINE_WORDS;
const clean = (text: string) => paragraphs(text.replace(NOTE_MARK, ''));

function cleanHeading(line: string) {
  const rumuz = RUMUZ.exec(line);
  const name = (rumuz ? line.slice(0, rumuz.index) : line).replace(NOTE_MARK, '').replace(ANCHOR, '').trim();
  return rumuz ? `${name} ${rumuz[1]}` : name;
}

function headings(text: string, volume: number, own?: string) {
  const found = [...text.matchAll(volume === CALIPHS_VOLUME ? CALIPH_HEADING : NUMBERED)];
  return found.filter((one) => volume === CALIPHS_VOLUME || one[1] !== own).map((one) => one.index);
}

export function tarjamaOf({ entry }: { entry: Entry }, pages: Pages): TarjamaEntry | undefined {
  if (!hasTarjama(entry)) return undefined;
  const { volume } = entry;
  const caliph = volume === CALIPHS_VOLUME;
  const skipped = (page: number) => pages.skipped(volume).includes(page);
  const read = (page: number) => {
    const text = pages.page(volume, page);
    if (text === undefined && !skipped(page)) throw new Error(`v${volume}/${page} is missing from our copy and not a skipped page`);
    return text;
  };
  const pageBefore = (page: number) => {
    let back = page - 1;
    while (back > 0 && pages.page(volume, back) === undefined && skipped(back)) back--;
    return back;
  };
  const before = (page: number, at: number): { para: string; page: number } | undefined => {
    const here = paragraphs(pages.page(volume, page)!.slice(0, at));
    const last = here.at(-1);
    if (last === undefined) {
      const back = pageBefore(page);
      const text = pages.page(volume, back);
      return text === undefined ? undefined : before(back, text.length);
    }
    if (here.length > 1) return { para: last, page };
    const earlier = pages.page(volume, pageBefore(page));
    return earlier === undefined || SENTENCE_END.test(clean(earlier).at(-1) ?? '.') ? { para: last, page } : undefined;
  };
  const leadIn = (page: number, at: number) => {
    const found = before(page, at);
    return found && LEAD_IN.test(bare(found.para.replace(NOTE_MARK, ''))) ? found : undefined;
  };

  const first = Number(entry.from);
  const opening = read(first);
  if (!opening) throw new Error(`no page v${volume}/${first}`);
  let start: number;
  let heading: string[] = [];
  if (caliph) {
    const found = new RegExp(CALIPH_HEADING.source, 'mu').exec(opening);
    if (!found) throw new Error(`no caliph heading on v${volume}/${first}`);
    start = found.index + found[0].length;
  } else {
    const found = entry.number ? new RegExp(`^${entry.number}(?: - |\\s*\\n\\s*\\n- )`, 'mu').exec(opening) : null;
    if (!found) throw new Error(`no heading «${entry.number} -» on v${volume}/${first}`);
    const after = found.index + found[0].length;
    const lineEnd = opening.indexOf('\n', after);
    const lead = leadIn(first, found.index);
    heading = [...(lead ? [lead.para.replace(NOTE_MARK, '')] : []), cleanHeading(opening.slice(after, lineEnd < 0 ? undefined : lineEnd))];
    start = lineEnd < 0 ? opening.length : lineEnd;
    const repeated = /^\s*\n([^\n]*)/u.exec(opening.slice(start));
    if (repeated && repeated[1].trim() === opening.slice(found.index, lineEnd).trim()) start += repeated[0].length;
  }

  const kept: [page: number, paras: string[]][] = [];
  let page = first;
  let text = opening.slice(start);
  let offset = start;
  for (;;) {
    const end = headings(text, volume, entry.number)[0];
    const paras = clean(end === undefined ? text : text.slice(0, end));
    const colophon = paras.findIndex((para) => COLOPHON.test(bare(para)));
    kept.push([page, colophon < 0 ? paras : paras.slice(0, colophon)]);
    if (colophon >= 0) break;
    if (end !== undefined) {
      const lead = leadIn(page, offset + end);
      if (lead) {
        const on = kept.find(([at]) => at === lead.page);
        if (on) on[1] = on[1].slice(0, -1);
      }
      for (const last of [...kept].reverse()) {
        while (last[1].length && isGroupLine(bare(last[1].at(-1)!))) last[1].pop();
        if (last[1].length) break;
      }
      break;
    }
    let next: string | undefined;
    do {
      page++;
      next = page > pages.last(volume) ? undefined : read(page);
    } while (next === undefined && skipped(page) && page <= pages.last(volume));
    if (next === undefined) break;
    text = next;
    offset = 0;
  }
  const shown = kept.filter(([, paras], i) => paras.length || (i === 0 && heading.length));
  return { volume, pages: shown.map(([at, paras], i) => [at, [...(i === 0 ? heading : []), ...paras].join('\n')]) };
}
