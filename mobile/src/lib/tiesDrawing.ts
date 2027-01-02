import { tieName, turned, type JoinStep as Step } from '@shared/tarajimGraph';
import { PROPHET, tiesGraph } from './tarajim';
import { onLine, placeWords, wordWidth, type Spot } from './tieWords';
import { arrange, ARROW, edge, mirrored, type Box, type Spots } from './tiesLayout';

const NODE_W = 220;
const GAP = 8;
export const NODE_H = 44;
const ROW = 116;
const LABEL_W = 90;
const CROWDED = 48;
export const LABEL_H = 28;
export const WORD_SIZE = 13;
const ROW_FAN = 124;
const READABLE_W = 120;
export const LOOSE_W = 132;
export type Spacing = { w: number; gapX: number; gapY: number; link: number; scale?: (at: Spots) => number; pill?: (slug: string) => { w: number; h: number } };
const PAGE: Spacing = { w: LOOSE_W, gapX: 90, gapY: 52, link: 150 };

type Place = Box;

export function layout(nodes: readonly string[], steps: readonly Step[], first: string, width: number, tall: (slug: string) => number, spacing = PAGE) {
  const highest = nodes.includes(PROPHET) ? PROPHET : undefined;
  const depth = new Map<string, number>([[highest ?? first, 0]]);
  for (let changed = true; changed;) {
    changed = false;
    for (const step of steps) {
      for (const [a, b] of [[step.from, step.to], [step.to, step.from]]) {
        if (depth.has(a) && !depth.has(b)) { depth.set(b, depth.get(a)! + 1); changed = true; }
      }
    }
  }
  const apart = nodes.some(node => !depth.has(node));
  const last = Math.max(0, ...depth.values());
  for (const node of nodes) if (!depth.has(node)) depth.set(node, last + 1);
  const rows = new Map<number, string[]>();
  for (const node of nodes) rows.set(depth.get(node)!, [...(rows.get(depth.get(node)!) ?? []), node]);
  const xs = new Map<string, { x: number; w: number }>();
  for (const members of rows.values()) {
    const w = Math.min(NODE_W, (width - GAP * (members.length - 1)) / members.length);
    members.forEach((node, i) => xs.set(node, { x: width / 2 + (i - (members.length - 1) / 2) * (w + GAP), w }));
  }
  const crowded = new Set<number>();
  const lastRow = Math.max(0, ...rows.keys());
  for (let row = 0; row < lastRow; row++) {
    const mids = steps.filter(step => Math.min(depth.get(step.from)!, depth.get(step.to)!) === row && depth.get(step.from) !== depth.get(step.to))
      .map(step => (xs.get(step.from)!.x + xs.get(step.to)!.x) / 2).sort((a, b) => a - b);
    if (mids.some((x, i) => i > 0 && x - mids[i - 1] < CROWDED)) crowded.add(row);
  }
  const half = (row: number) => Math.max(NODE_H, ...(rows.get(row) ?? []).map(tall)) / 2;
  const top = new Map<number, number>([[0, half(0) + 8]]);
  for (let row = 1; row <= lastRow; row++) top.set(row, top.get(row - 1)! + half(row - 1) + half(row) + (crowded.has(row - 1) ? ROW_FAN : ROW) - NODE_H);
  const place = new Map<string, Place>();
  for (const node of nodes) place.set(node, { ...xs.get(node)!, y: top.get(depth.get(node)!)!, h: Math.max(NODE_H, tall(node)) });
  const sideways = steps.some(step => depth.get(step.from) === depth.get(step.to));
  const fits = !apart && !sideways && [...xs.values()].every(at => at.w >= READABLE_W);
  const pairs = steps.map(step => ({ a: step.from, b: step.to }));
  const { at, relaxed } = arrange(nodes, pairs, place, fits, { ...spacing, h: Math.max(NODE_H, ...nodes.map(tall)), width, top: highest });
  if (relaxed) {
    const loose = new Map<string, Place>(nodes.map(node => [node, { ...at.get(node)!, w: spacing.w, h: Math.max(NODE_H, tall(node)) }]));
    return { place: loose, height: Math.max(...[...loose.values()].map(p => p.y + p.h / 2)) + 8, upright: !!highest, scale: spacing.scale, fanned: () => false };
  }
  return { place, height: top.get(lastRow)! + half(lastRow) + 8, upright: true, scale: spacing.scale, fanned: (step: Step) => depth.get(step.from) !== depth.get(step.to) && crowded.has(Math.min(depth.get(step.from)!, depth.get(step.to)!)) };
}

export const pairOf = (step: Step) => [step.from, step.to].sort().join('|');
export type Label = { left: number; top: number; width: number; height: number };
type TieDrawn = { pair: string; step: Step; word: string; doubt: string; who: string; of: string; label: Label };
export type Drawing = { place: ReadonlyMap<string, Place>; height: number; lines: TieDrawn[] };

export function draw({ place: placed, height, upright, scale, fanned }: ReturnType<typeof layout>, steps: readonly Step[], width: number, last?: Drawing): Drawing {
  const place = mirrored(placed, last?.place, { width, height, upright, scale });
  const lines = steps.map(step => {
    const { word, doubt, who, of } = tieName(tiesGraph(), step);
    const p = place.get(who)!;
    const q = place.get(of)!;
    const a = edge(p, q, p.w / 2, p.h / 2);
    const tip = edge(q, p, q.w / 2, q.h / 2);
    return { pair: pairOf(step), step, word, doubt: step.link.disputed ? '' : doubt, who, of, p, q, from: a, to: tip };
  }).reduce<{ pair: string; step: Step; word: string; doubt: string; who: string; of: string; p: Place; q: Place; from: Spot; to: Spot }[]>((kept, line) => {
    const same = kept.find(other => other.pair === line.pair);
    if (same) same.word = `${same.word}، ${line.who === same.who ? line.word : tieName(tiesGraph(), turned(tiesGraph(), line.step)).word}`;
    else kept.push(line);
    return kept;
  }, []);
  const tallOf = (doubt: string) => (doubt ? 2 * LABEL_H : LABEL_H);
  const beside = ({ step, doubt, p, q }: typeof lines[number]): Label | null => {
    if (!fanned(step)) return null;
    const lower = p.y > q.y ? p : q;
    const clear = lower === q ? ARROW + 2 : 2;
    return { left: lower.x - lower.w / 2, top: lower.y - lower.h / 2 - clear - tallOf(doubt), width: lower.w, height: tallOf(doubt) };
  };
  const besides = lines.map(beside);
  const along = placeWords(lines.map(({ from, to, word, doubt }, i) => {
    const set = besides[i];
    return { from, to, w: Math.max(wordWidth(word, WORD_SIZE), wordWidth(doubt, WORD_SIZE)), h: tallOf(doubt), fixed: set ? { x: set.left + set.width / 2, y: set.top + set.height / 2 } : undefined };
  }), [...place.values()]);
  const mids = lines.map((line, i) => onLine(line, along[i]));
  const label = ({ doubt }: typeof lines[number], i: number): Label => {
    const set = besides[i];
    if (set) return set;
    const mid = mids[i];
    const room = Math.min(LABEL_W, ...mids.filter((_, j) => j !== i).map(other => (Math.abs(other.y - mid.y) < LABEL_H ? Math.abs(other.x - mid.x) - 6 : Infinity)));
    return { left: Math.max(0, Math.min(width - room, mid.x - room / 2)), top: mid.y - tallOf(doubt) / 2, width: room, height: tallOf(doubt) };
  };
  return { place, height, lines: lines.map((line, i) => ({ pair: line.pair, step: line.step, word: line.word, doubt: line.doubt, who: line.who, of: line.of, label: label(line, i) })) };
}
