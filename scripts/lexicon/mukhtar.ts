import { letters, type TurathPage } from '../quran/gharib';
import type { MukhtarEntry } from '../../shared/lexicon/mukhtar';

// see docs/plans/muajam.md
export const pageText = (text: string) => text.replace(/<[^>]+>/g, '').normalize('NFC');

const BARE = /^((?:[ء-ي]ـ?\s?){1,5}?)\s?(?=[:.]|$)/;
const LETTER = '[ء-ي][ً-ْ]*';
const SPACED = new RegExp(`^((?:${LETTER}(?:\\s${LETTER}ـ?){1,4})|(?:[ء-ي](?:\\s${LETTER}(?:${LETTER})?ـ?){1,4}))\\s?(?=[:.])`);
const EDITOR_MARK = /^(?:\[[^\]\n]*\]|\([^)\n]{1,3}\))\s+(?=\S)/;
const WRAPPED = /^\[([^\]\n]+)\]\s*$/;

export function headingOf(line: string): string | null {
  const text = line.match(WRAPPED)?.[1] ?? line.replace(EDITOR_MARK, '');
  const found = text.match(BARE)?.[1] ?? text.match(SPACED)?.[1];
  return found ? letters(found).replace(/[\sـ]/g, '') : null;
}

const hasBody = (text: string) => /[:.\]]\s*\S/.test(text.replace(/^[^:.\]\n]*/, ''));
const PAGE_MARK = /⦗([٠-٩]+)⦘/g;
const MARKED_LINE = /\n⦗[٠-٩]+⦘ ?/g;
const arabicNumber = (digits: string) => Number([...digits].map(c => '٠١٢٣٤٥٦٧٨٩'.indexOf(c)).join(''));
const runsOn = (before: string, page: string) => /[[(][^\])\n]*$/.test(before) || /^[ً-ْ]/.test(page);

const OPENING = /^[-\s]*[[(][^\])]*$/;
const POINTS_ON = /(?:^| |وَ)فِي$/;

type Line = { text: string; id: number; page: number; opens: boolean };

export function readMukhtar(pages: TurathPage[]): MukhtarEntry[] {
  const start = pages.findIndex(page => /^<span[^>]*>\s*حَرْفُ\s/.test(page.text));
  if (start < 0) throw new Error('mukhtar: no «حرف الهمزة» page');
  const lines: Line[] = [];
  pages.slice(start).forEach((page, i) => {
    if (!page.page) throw new Error(`mukhtar: page id ${start + i + 1} has no printed page`);
    const text = pageText(page.text);
    const last = lines.at(-1);
    const own = text.split('\n').map((line, j) => ({ text: line, id: start + i + 1, page: page.page, opens: j === 0 }));
    if (last && OPENING.test(last.text)) own[0].text = lines.pop()!.text + own[0].text;
    else if (last && runsOn(last.text, text)) last.text += own.shift()!.text;
    else if (last && POINTS_ON.test(last.text)) last.text += ` ${own.shift()!.text}`;
    lines.push(...own);
  });
  const entries: MukhtarEntry[] = [];
  let open: { key: string; lines: Line[] } | null = null;
  const close = () => {
    if (!open) return;
    const raw = open.lines.map(line => line.text).join('\n');
    const first = open.lines[0];
    const to = Math.max(first.page, ...[...raw.matchAll(PAGE_MARK)].map(mark => arabicNumber(mark[1])));
    const text = raw.replace(MARKED_LINE, ' ').trimEnd();
    entries.push([hasBody(text) ? open.key : '', first.page, to, first.id, text]);
  };
  for (const line of lines) {
    const key = headingOf(line.text);
    if (line.opens || key) { close(); open = { key: key ?? '', lines: [] }; }
    open!.lines.push(line);
  }
  close();
  return entries;
}

const HAMZA = /ا/g;
export function headingsOf(root: string, headings: Map<string, number[]>): number[] {
  const r = letters(root).replace(HAMZA, 'ء');
  const weak = (c: string) => c === 'و' || c === 'ي';
  const tiers: string[][] = [
    [r],
    r.length === 3 && weak(r[2]) ? [`${r.slice(0, 2)}ا`, `${r.slice(0, 2)}ي`, `${r.slice(0, 2)}و`] : [],
    r.length === 3 && weak(r[1]) ? [`${r[0]}ا${r[2]}`] : [],
    r.length === 4 && r[0] === r[2] && r[1] === r[3] ? [`${r.slice(0, 2)}${r[1]}`] : [],
    r.length === 3 && r[1] === r[2] ? [r.slice(0, 2)] : [],
  ];
  for (const forms of tiers) {
    const found = [...new Set(forms.flatMap(form => headings.get(form) ?? []))];
    if (found.length) return found;
  }
  return [];
}

const POINTER = /^([^:\n]+?):? فِي ([^:\n]+?)\s*\.?\s*$/;

export function pointsAt(text: string, headings: Map<string, number[]>): number[] {
  const lines = text.split('\n').filter(Boolean);
  const pointers = lines.map(line => line.match(POINTER));
  if (!pointers.every(Boolean)) return [];
  const keys = pointers.flatMap(match => match![2].split(/\s?وَفِي\s/).map(place => letters(place).replace(/[\sـ()]/g, '')));
  return [...new Set(keys.flatMap(key => headings.get(key)?.slice(0, 1) ?? []))];
}
