import { factSources } from '@shared/tarajim';
import { joinAll, type JoinOptions, type JoinStep } from '@shared/tarajimGraph';
import { sourceNames } from '@shared/video/quizFilm';
import { TIES_READABLE, TIES_SAFE, TIES_SIZES, TIES_WHOLE, tiesScale, type TiesBand, type TiesFilm, type TiesStep } from '@shared/video/tiesVideo';
import { DOUBT, kindColor } from './tieColours';
import { personName, PROPHET, tiesGraph } from './tarajim';
import { draw, layout, NODE_H, type Drawing, type Spacing } from './tiesDrawing';
import { behind, crossings, edge, type Box } from './tiesLayout';
import { nameWidth, onLine, placeWords, wordWidth } from './tieWords';
import type { Palette } from './theme';

const ENOUGH = 3;
const CLOSER: Spacing[] = [
  { w: TIES_SIZES.widest, gapX: 2, gapY: 40, link: 80, enough: ENOUGH },
  { w: TIES_SIZES.widest, gapX: 2, gapY: 40, link: 100, enough: ENOUGH },
  { w: TIES_SIZES.widest, gapX: 20, gapY: 44, link: 120, enough: ENOUGH },
];
const CLEAR = 6;
const ALONE = 200;

export const filmOrder = (picked: readonly string[]) => (picked.includes(PROPHET) ? [PROPHET, ...picked.filter(slug => slug !== PROPHET)] : [...picked]);

const doubtOf = ({ step, doubt }: Drawing['lines'][number]) => (step.link.disputed ? DOUBT : doubt);

function pillsOf(place: Drawing['place']) {
  const { name, pill, pillSide, widest, line } = TIES_SIZES;
  return new Map([...place].map(([slug, { x, y }]): [string, Box] => {
    const whole = nameWidth(personName(tiesGraph().nodes.get(slug)!), name) + 2 * pillSide;
    return [slug, { x, y, w: Math.min(widest, whole), h: whole > widest ? pill + line : pill }];
  }));
}

function wordsOf({ place, lines }: Drawing) {
  const { word, line: row } = TIES_SIZES;
  const pills = pillsOf(place);
  const words = lines.map(line => {
    const [a, b] = [pills.get(line.who)!, pills.get(line.of)!];
    const doubt = doubtOf(line);
    return { from: edge(a, b, a.w / 2, a.h / 2), to: edge(b, a, b.w / 2, b.h / 2), w: Math.max(wordWidth(line.word, word), wordWidth(doubt, word)), h: (doubt ? 2 * row : row) + CLEAR };
  });
  return { words, along: placeWords(words, [...pills.values()]) };
}

function scaleOf(place: Drawing['place'], band: TiesBand) {
  const pills = [...pillsOf(place).values()];
  const span = (at: 'x' | 'y', size: 'w' | 'h') => Math.max(...pills.map(pill => pill[at] + pill[size] / 2)) - Math.min(...pills.map(pill => pill[at] - pill[size] / 2));
  return tiesScale(band, span('x', 'w'), span('y', 'h'));
}

const meet = (a: Box, b: Box) => Math.abs(a.x - b.x) < (a.w + b.w) / 2 && Math.abs(a.y - b.y) < (a.h + b.h) / 2;

function hiddenWords(drawing: Drawing) {
  const { words, along } = wordsOf(drawing);
  const pills = [...pillsOf(drawing.place).values()];
  const spots = words.map((word, i) => ({ ...onLine(word, along[i]), w: word.w, h: word.h }));
  return spots.filter((spot, i) => spots.some((other, j) => j !== i && meet(spot, other)) || pills.some(pill => meet({ ...spot, h: TIES_SIZES.word }, pill))).length;
}

const pairsOf = ({ lines }: Drawing) => lines.map(line => ({ a: line.who, b: line.of }));
const linesBehind = (drawing: Drawing) => behind(pairsOf(drawing), pillsOf(drawing.place));

export type TiesFilmed = { film: TiesFilm | null; brought: string[] };

export function tiesFilm(asked: readonly string[], options: JoinOptions, palette: Palette): TiesFilmed {
  const graph = tiesGraph();
  const whole = joinAll(graph, asked, options);
  const order = asked.filter(slug => !whole.apart.includes(slug));
  const brought = whole.nodes.filter(slug => !asked.includes(slug));
  if (order.length < 2) return { film: null, brought };

  const nodes = whole.nodes.filter(slug => !whole.apart.includes(slug));
  for (const band of [TIES_SAFE, TIES_WHOLE]) {
    const width = band.right - band.left;
    const views = CLOSER.map(spacing => {
      const laid = new Map<string, ReturnType<typeof layout>>();
      const drawnAt = (people: readonly string[], ties: readonly JoinStep[], last?: Drawing) => {
        const key = `${people.join()} ${ties.map(tieKey).join()}`;
        const placed = laid.get(key) ?? layout(people, ties, order[0], width, () => NODE_H, spacing);
        laid.set(key, placed);
        return draw(placed, ties, width, last);
      };
      const drawing = drawnAt(nodes, whole.steps);
      return { drawnAt, scale: scaleOf(drawing.place, band), hidden: hiddenWords(drawing), crossed: crossings(pairsOf(drawing), drawing.place) };
    })
      .filter(view => view.scale >= TIES_READABLE).sort((a, b) => a.hidden - b.hidden || a.crossed - b.crossed || b.scale - a.scale);
    for (const { drawnAt } of views) {
      const steps = replayed(order, options, palette, width, drawnAt, drawing => scaleOf(drawing.place, band) >= TIES_READABLE && !linesBehind(drawing));
      if (!steps) continue;
      return {
        film: {
          band, steps,
          names: Object.fromEntries(steps.flatMap(step => Object.keys(step.place)).map(slug => [slug, personName(graph.nodes.get(slug)!)])),
          source: sourceNames(factSources(whole.steps.flatMap(step => (step.via ? [step.link, step.via] : [step.link])))),
        },
        brought,
      };
    }
  }
  return { film: null, brought };
}

const tieKey = (step: JoinStep) => `${step.from}|${step.to}|${step.kind}`;

function replayed(order: readonly string[], options: JoinOptions, palette: Palette, width: number, drawnAt: (nodes: readonly string[], ties: readonly JoinStep[], last: Drawing) => Drawing, clear: (drawing: Drawing) => boolean): TiesStep[] | null {
  const steps: TiesStep[] = [{ place: { [order[0]]: { x: width / 2, y: NODE_H / 2 } }, enters: [order[0]], brings: [], lines: [] }];
  let last: Drawing = { place: new Map([[order[0], { x: width / 2, y: NODE_H / 2, w: ALONE, h: NODE_H }]]), height: NODE_H, lines: [] };
  let shown = '';
  for (let count = 2; count <= order.length; count += 1) {
    const now = order.slice(0, count);
    const joined = joinAll(tiesGraph(), now, options);
    const nodes = joined.nodes.filter(slug => slug === order[0] || !joined.apart.includes(slug));
    const fresh = nodes.filter(slug => !last.place.has(slug));
    const ties = joined.steps.map(tieKey).sort().join();
    if (!fresh.length && ties === shown) continue;
    shown = ties;
    last = drawnAt(nodes, joined.steps, last);
    if (!clear(last)) return null;
    const { along } = wordsOf(last);
    steps.push({
      place: Object.fromEntries([...last.place].map(([slug, { x, y }]) => [slug, { x, y }])),
      enters: fresh.filter(slug => now.includes(slug)),
      brings: fresh.filter(slug => !now.includes(slug)),
      lines: last.lines.map((line, i) => ({ pair: line.pair, who: line.who, of: line.of, word: line.word, colour: kindColor(palette, line.step.kind), doubt: doubtOf(line), dashed: !!line.step.link.disputed, along: along[i] })),
    });
  }
  return steps;
}
