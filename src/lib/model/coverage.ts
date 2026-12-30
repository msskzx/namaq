// docs/plans/siyar-parsing.md
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { loadSourceManifest, loadStorePage, sourcesRoot } from '../history/sourceStore';
import { dateTag } from './dateReader';
import { locateSpanRecord } from './render';
import { standingAgent } from './referents';
import { matchForm } from './span';
import { ofBattle, type UnitFile, type WorkFolder } from './types';

export interface NotModeled {
  page: string;
  text: string;
  tag?: string;
}

export interface Coverage {
  unit: string;
  pages: string[];
  segments: { page: string; start: number; end: number }[];
  sentences: number;
  covered: number;
  notModeled: NotModeled[];
  unresolvedPeople: string[];
  unresolvedEvents: string[];
  outside: string[];
  bounded: boolean;
}

const ARABIC_INDIC = '٠١٢٣٤٥٦٧٨٩';

const nextNumber = (printed: string) => {
  const digits = [...printed].map((c) => ARABIC_INDIC.indexOf(c));
  if (digits.some((d) => d < 0)) throw new Error(`entry number "${printed}" is not Arabic-Indic digits`);
  return String(Number(digits.join('')) + 1)
    .split('')
    .map((d) => ARABIC_INDIC[Number(d)])
    .join('');
};

function sentencesOf(body: string, from: number, to: number) {
  const found: { start: number; end: number; text: string }[] = [];
  const slice = body.slice(from, to);
  for (const match of slice.matchAll(/[^\n]+(?:\n(?!\n)[^\n]+)*/g)) {
    const base = from + (match.index ?? 0);
    for (const piece of match[0].matchAll(/[^.؟!]+[.؟!]*\s*/g)) {
      const text = piece[0].trim();
      const start = base + (piece.index ?? 0);
      if (text) found.push({ start, end: start + piece[0].trimEnd().length, text });
    }
  }
  return found;
}

function coveredLength(spans: { start: number; end: number }[], start: number, end: number) {
  const clipped = spans
    .map((at) => ({ start: Math.max(at.start, start), end: Math.min(at.end, end) }))
    .filter((at) => at.end > at.start)
    .sort((a, b) => a.start - b.start);
  let total = 0;
  let reached = start;
  for (const at of clipped) {
    if (at.end > reached) {
      total += at.end - Math.max(at.start, reached);
      reached = at.end;
    }
  }
  return total;
}

const literal = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const lineOf = (heading: string) => new RegExp(`(^|\\n\\n)${literal(heading)}(?=\\n|$)`);

interface Limits {
  volume: number;
  first: number;
  heading: RegExp;
  headingName: string;
  stop?: { on: RegExp; page?: string };
}

function limitsOf(unit: UnitFile['unit'], main: UnitFile['spans']): Limits {
  if (unit.bounds) {
    const { volume, from, to } = unit.bounds;
    return {
      volume,
      first: Number(from.page),
      heading: lineOf(from.heading),
      headingName: from.heading,
      stop: to === 'VOLUME_END' ? undefined : { on: lineOf(to.heading), page: to.page },
    };
  }
  const { volume } = main[0];
  const { printed } = unit.numbers;
  return {
    volume,
    first: Math.min(...main.filter((span) => span.volume === volume).map((span) => Number(span.page))),
    // The print may break the line after the number (Siyar 1/501: «٨٩» then «- خبيب بن يساف»), or join the dash to the name.
    heading: new RegExp(`(^|\\n\\n)${printed}(?: |\\n\\n)- ?`),
    headingName: `${printed} - `,
    stop: { on: new RegExp(`(^|\\n\\n)${nextNumber(printed)}(?: |\\n\\n)- ?`) },
  };
}

export const isBounded = ({ unit }: UnitFile) => Boolean(unit.numbers.printed || unit.bounds);

export function coverageOf(folder: WorkFolder, file: UnitFile, root: string): Coverage {
  const main = file.spans.filter((span) => span.layer === 'MAIN');
  if (main.length === 0) throw new Error(`${file.unit.id}: no MAIN span, so no page to start from`);
  const witness = folder.witnesses.find((w) => w.edition === main[0].edition);
  if (!witness) throw new Error(`${file.unit.id}: edition "${main[0].edition}" has no witness`);
  const { volume, first, heading, headingName, stop } = limitsOf(file.unit, main);
  const manifest = existsSync(join(root, sourcesRoot, witness.slug, 'source.json'))
    ? loadSourceManifest(root, witness.slug)
    : undefined;
  const lastPage = manifest?.volumes.find((v) => v.number === volume)?.lastPrintedPage ?? undefined;
  // A printed number the host never shows (v6 goes from 239 to 241) is not a gap in the store.
  const skipped = manifest?.volumes.find((v) => v.number === volume)?.skippedPrintedPages ?? [];

  const segments: { page: string; body: string; start: number; end: number }[] = [];
  let ended = false;
  for (let page = first; ; page += 1) {
    const loaded = loadStorePage(root, witness.slug, volume, String(page));
    if (!loaded && skipped.includes(page) && segments.length > 0) continue;
    if (!loaded) {
      if (lastPage !== undefined && page <= lastPage && segments.length > 0) {
        throw new Error(`${file.unit.id}: page ${page} is missing from the store before the entry ends`);
      }
      break;
    }
    const body = loaded.body;
    let start = 0;
    if (page === first) {
      const at = heading.exec(body);
      if (!at) throw new Error(`${file.unit.id}: heading "${headingName}" not found on page ${page}`);
      start = at.index + at[1].length;
    }
    const cut = stop && (stop.page === undefined || stop.page === String(page)) ? stop.on.exec(body.slice(start)) : null;
    const end = cut ? start + cut.index + cut[1].length : body.length;
    if (end > start) segments.push({ page: String(page), body, start, end });
    if (!cut && stop?.page === String(page)) throw new Error(`${file.unit.id}: the closing heading is not on page ${page}`);
    if (cut) {
      ended = true;
      break;
    }
  }
  if (stop && !ended && lastPage !== undefined && Number(segments[segments.length - 1]?.page) < lastPage) {
    throw new Error(`${file.unit.id}: the next entry's heading was not found before the volume ends`);
  }

  const located = main
    .filter((span) => span.volume === volume)
    .map((span) => ({ span, at: locateSpanRecord(folder, span, root) }));
  const outside = [
    ...main.filter((span) => span.volume !== volume).map((span) => span.id),
    ...located
      .filter(({ span, at }) => {
        const segment = segments.find((s) => s.page === span.page);
        return !segment || at.start < segment.start || at.end > segment.end;
      })
      .map(({ span }) => span.id),
  ];

  const notModeled: NotModeled[] = [];
  let sentences = 0;
  let covered = 0;
  for (const segment of segments) {
    const spans = located.filter(({ span }) => span.page === segment.page).map(({ at }) => at);
    for (const sentence of sentencesOf(segment.body, segment.start, segment.end)) {
      if (!/\p{L}/u.test(sentence.text)) continue;
      sentences += 1;
      if (coveredLength(spans, sentence.start, sentence.end) * 2 >= sentence.end - sentence.start) covered += 1;
      else {
        const text = matchForm(sentence.text);
        notModeled.push({ page: segment.page, text, tag: dateTag(text) });
      }
    }
  }

  const named = new Set(file.identifications.filter((i) => i.status !== 'REJECTED').map((i) => i.mention));
  const places = new Set(
    file.assertions
      .filter((a) => ofBattle(a.predicate))
      .flatMap((a) => ('object' in a.value ? [a.value.object] : [])),
  );
  const open = file.mentions.filter((m) => !named.has(m.id) && !standingAgent(m.exact));
  const unresolvedPeople = open.filter((m) => !places.has(m.id)).map((m) => m.exact);
  const unresolvedEvents = open.filter((m) => places.has(m.id)).map((m) => m.exact);

  return {
    unit: file.unit.id,
    pages: segments.map((s) => s.page),
    segments: segments.map(({ page, start, end }) => ({ page, start, end })),
    sentences,
    covered,
    notModeled,
    unresolvedPeople,
    unresolvedEvents,
    outside,
    bounded: ended || (lastPage !== undefined && Number(segments[segments.length - 1]?.page) === lastPage),
  };
}
