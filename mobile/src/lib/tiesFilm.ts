import { factSources } from '@shared/tarajim';
import { joinAll, type JoinOptions } from '@shared/tarajimGraph';
import { sourceNames } from '@shared/video/quizFilm';
import { TIES_SAFE, TIES_SIZES, TIES_WHOLE, tiesRoom, type TiesBand, type TiesFilm, type TiesStep } from '@shared/video/tiesVideo';
import { DOUBT, kindColor } from './tieColours';
import { personName, PROPHET, tiesGraph } from './tarajim';
import { draw, layout, LOOSE_W, NODE_H, type Drawing } from './tiesDrawing';
import { edge } from './tiesLayout';
import { placeWords, wordWidth } from './tieWords';
import type { Palette } from './theme';

const WIDEST = (TIES_WHOLE.right - TIES_WHOLE.left) / (TIES_SIZES.least / TIES_SIZES.word) - (TIES_SIZES.widest - LOOSE_W);
const ALONE = 200;

export const filmOrder = (picked: readonly string[]) => (picked.includes(PROPHET) ? [PROPHET, ...picked.filter(slug => slug !== PROPHET)] : [...picked]);

function alongs({ place, lines }: Drawing, doubtOf: (line: Drawing['lines'][number]) => string) {
  const { name, pill, pillSide, widest, word, line: row } = TIES_SIZES;
  const names = new Map([...place].map(([slug, { x, y }]) => {
    const whole = wordWidth(personName(tiesGraph().nodes.get(slug)!), name) + 2 * pillSide;
    return [slug, { x, y, w: Math.min(widest, whole), h: whole > widest ? pill + row : pill }];
  }));
  return placeWords(lines.map(line => {
    const [a, b] = [names.get(line.who)!, names.get(line.of)!];
    const doubt = doubtOf(line);
    return { from: edge(a, b, a.w / 2, a.h / 2), to: edge(b, a, b.w / 2, b.h / 2), w: Math.max(wordWidth(line.word, word), wordWidth(doubt, word)), h: doubt ? 2 * row : row };
  }), [...names.values()]);
}

export type TiesFilmed = { film: TiesFilm | null; brought: string[] };

export function tiesFilm(asked: readonly string[], options: JoinOptions, palette: Palette): TiesFilmed {
  const safe = filmedIn(TIES_SAFE, TIES_SAFE.right - TIES_SAFE.left, asked, options, palette);
  return safe.film ? safe : filmedIn(TIES_WHOLE, WIDEST, asked, options, palette);
}

function filmedIn(band: TiesBand, width: number, asked: readonly string[], options: JoinOptions, palette: Palette): TiesFilmed {
  const graph = tiesGraph();
  const whole = joinAll(graph, asked, options);
  const order = asked.filter(slug => !whole.apart.includes(slug));
  const brought = whole.nodes.filter(slug => !asked.includes(slug));
  if (order.length < 2) return { film: null, brought };

  const room = tiesRoom(band);
  const tall = (place: ReadonlyMap<string, { y: number }>) => {
    const ys = [...place.values()].map(spot => spot.y);
    return Math.max(...ys) - Math.min(...ys) + NODE_H;
  };
  const drawn = whole.nodes.filter(slug => !whole.apart.includes(slug));
  if (tall(layout(drawn, whole.steps, order[0], width, () => NODE_H).place) > room) return { film: null, brought };

  const steps: TiesStep[] = [{ place: { [order[0]]: { x: width / 2, y: NODE_H / 2 } }, enters: [order[0]], brings: [], lines: [] }];
  let last: Drawing = { place: new Map([[order[0], { x: width / 2, y: NODE_H / 2, w: ALONE, h: NODE_H }]]), height: NODE_H, lines: [] };
  let shown = '';
  for (let count = 2; count <= order.length; count += 1) {
    const now = order.slice(0, count);
    const joined = joinAll(graph, now, options);
    const nodes = joined.nodes.filter(slug => slug === order[0] || !joined.apart.includes(slug));
    const fresh = nodes.filter(slug => !last.place.has(slug));
    const ties = joined.steps.map(step => `${step.from}|${step.to}|${step.kind}`).sort().join();
    if (!fresh.length && ties === shown) continue;
    shown = ties;
    last = draw(layout(nodes, joined.steps, order[0], width, () => NODE_H), joined.steps, width, last);
    const doubtOf = ({ step, doubt }: Drawing['lines'][number]) => (step.link.disputed ? DOUBT : doubt);
    const along = alongs(last, doubtOf);
    if (tall(last.place) > room) return { film: null, brought };
    steps.push({
      place: Object.fromEntries([...last.place].map(([slug, { x, y }]) => [slug, { x, y }])),
      enters: fresh.filter(slug => now.includes(slug)),
      brings: fresh.filter(slug => !now.includes(slug)),
      lines: last.lines.map((line, i) => ({ pair: line.pair, who: line.who, of: line.of, word: line.word, colour: kindColor(palette, line.step.kind), doubt: doubtOf(line), dashed: !!line.step.link.disputed, along: along[i] })),
    });
  }
  return {
    film: {
      band,
      names: Object.fromEntries(steps.flatMap(step => Object.keys(step.place)).map(slug => [slug, personName(graph.nodes.get(slug)!)])),
      steps,
      source: sourceNames(factSources(whole.steps.flatMap(step => (step.via ? [step.link, step.via] : [step.link])))),
    },
    brought,
  };
}
