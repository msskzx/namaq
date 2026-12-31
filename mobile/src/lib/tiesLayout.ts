import { forceLink, forceManyBody, forceSimulation, forceX, forceY, type SimulationNodeDatum } from 'd3-force';

export type Point = { x: number; y: number };
export type Box = { x: number; y: number; w: number; h: number };
export type Pair = { a: string; b: string };
export type Spots = ReadonlyMap<string, Point>;

export const lineLength = (pairs: readonly Pair[], at: Spots) => pairs.reduce((sum, { a, b }) => sum + Math.hypot(at.get(a)!.x - at.get(b)!.x, at.get(a)!.y - at.get(b)!.y), 0);

const side = (p: Point, q: Point, r: Point) => Math.sign((q.x - p.x) * (r.y - p.y) - (q.y - p.y) * (r.x - p.x));

export function crossings(pairs: readonly Pair[], at: ReadonlyMap<string, Point>) {
  let count = 0;
  pairs.forEach((e, i) => {
    for (const f of pairs.slice(i + 1)) {
      if (e.a === f.a || e.a === f.b || e.b === f.a || e.b === f.b) continue;
      const [p, q, r, s] = [at.get(e.a)!, at.get(e.b)!, at.get(f.a)!, at.get(f.b)!];
      if (side(p, q, r) * side(p, q, s) < 0 && side(r, s, p) * side(r, s, q) < 0) count += 1;
    }
  });
  return count;
}

const TICKS = 300;
const SETTLE = 200;
export type Room = { w: number; h: number; width: number; link: number; gapX: number; gapY: number; scale?: (at: Spots) => number; pill?: (id: string) => { w: number; h: number }; top?: string };

type Body = SimulationNodeDatum & { id: string };

function boxes({ w, h, gapX, gapY }: Room) {
  let bodies: Body[] = [];
  const force = () => {
    for (let i = 0; i < bodies.length; i += 1) {
      for (let j = i + 1; j < bodies.length; j += 1) {
        const [p, q] = [bodies[i], bodies[j]];
        const dx = q.x! - p.x!;
        const dy = q.y! - p.y!;
        const ox = w + gapX - Math.abs(dx);
        const oy = h + gapY - Math.abs(dy);
        if (ox <= 0 || oy <= 0) continue;
        if (ox / (w + gapX) < oy / (h + gapY)) {
          const push = (ox / 2) * (dx < 0 ? -1 : 1);
          p.x! -= push; q.x! += push;
        } else {
          const push = (oy / 2) * (dy < 0 ? -1 : 1);
          p.y! -= push; q.y! += push;
        }
      }
    }
  };
  force.initialize = (next: Body[]) => { bodies = next; };
  return force;
}

export function relax(nodes: readonly string[], pairs: readonly Pair[], start: ReadonlyMap<string, Point>, size: Room) {
  const [low, high] = [size.w / 2, Math.max(size.w / 2, size.width - size.w / 2)];
  const bodies: Body[] = nodes.map(id => ({ id, x: start.get(id)!.x, y: start.get(id)!.y }));
  const links = pairs.map(pair => ({ source: pair.a, target: pair.b }));
  const simulation = forceSimulation(bodies)
    .force('link', forceLink<Body, { source: string; target: string }>(links).id(body => body.id).distance(size.link).strength(0.7))
    .force('charge', forceManyBody().strength(-size.link * 3))
    .force('x', forceX(size.width / 2).strength(0.03))
    .force('y', forceY(0).strength(0.03))
    .stop();
  const highest = bodies.find(body => body.id === size.top);
  const others = bodies.filter(body => body !== highest);
  let lifted: Body | undefined;
  const run = (ticks: number) => {
    for (let tick = 0; tick < ticks; tick += 1) {
      simulation.tick();
      for (const body of bodies) body.x = Math.min(high, Math.max(low, body.x!));
      if (lifted) for (const body of others) body.y = Math.max(lifted.y! + size.h, body.y!);
    }
  };
  run(TICKS);
  if (highest && others.length) {
    if (highest.y! > others.reduce((sum, body) => sum + body.y!, 0) / others.length) for (const body of bodies) { body.y = -body.y!; body.vy = -body.vy!; }
    highest.y = Math.min(...others.map(body => body.y!)) - size.h;
    lifted = highest;
  }
  simulation.force('boxes', boxes(size)).alpha(0.5);
  run(SETTLE);
  const placed: Body[] = [];
  for (const body of [...bodies].sort((p, q) => p.y! - q.y! || p.x! - q.x!)) {
    for (const other of placed) {
      if (Math.abs(body.x! - other.x!) < size.w + size.gapX && body.y! - other.y! < size.h + size.gapY) body.y = other.y! + size.h + size.gapY;
    }
    placed.push(body);
  }
  const top = Math.min(...bodies.map(body => body.y!));
  return new Map(bodies.map(body => [body.id, { x: body.x!, y: size.h / 2 + body.y! - top }]));
}

function through(p: Point, q: Point, box: Point, w: number, h: number) {
  let [t0, t1] = [0, 1];
  const [dx, dy] = [q.x - p.x, q.y - p.y];
  for (const [d, e] of [[-dx, p.x - (box.x - w / 2)], [dx, box.x + w / 2 - p.x], [-dy, p.y - (box.y - h / 2)], [dy, box.y + h / 2 - p.y]]) {
    if (d === 0) { if (e < 0) return false; continue; }
    const t = e / d;
    if (d < 0) t0 = Math.max(t0, t); else t1 = Math.min(t1, t);
    if (t0 > t1) return false;
  }
  return true;
}

export const behind = (pairs: readonly Pair[], boxes: ReadonlyMap<string, Box>) =>
  pairs.reduce((sum, pair) => sum + [...boxes].filter(([id, box]) => id !== pair.a && id !== pair.b && through(boxes.get(pair.a)!, boxes.get(pair.b)!, box, box.w, box.h)).length, 0);

const SMALL = 8;
const TRIES = 24;
const CROWD_TRIES = 8;
const LAST_TRIES = 40;
const ENOUGH_TRIES = 3;
const SLOTS = 7;

export function arrange(nodes: readonly string[], pairs: readonly Pair[], rows: ReadonlyMap<string, Point>, fits: boolean, size: Room) {
  const tall = (at: Spots) => Math.max(...[...at.values()].map(p => p.y));
  const roomier = (a: Spots, b: Spots) => (size.scale ? size.scale(b) - size.scale(a) || lineLength(pairs, a) - lineLength(pairs, b) : tall(a) - tall(b));
  const judged = (at: ReadonlyMap<string, Point>) => ({ at, faults: [behind(pairs, new Map([...at].map(([id, p]) => [id, { ...p, ...(size.pill?.(id) ?? { w: size.w, h: size.h }) }]))), crossings(pairs, at)] });
  const worse = (a: readonly number[], b: readonly number[]) => a[0] - b[0] || a[1] - b[1];
  const tidy = ([hidden, crossed]: readonly number[]) => !hidden && !crossed;
  const still = judged(rows);
  if (fits && tidy(still.faults)) return { at: rows, relaxed: false };
  let seed = 1;
  const random = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const scattered = () => new Map(nodes.map(id => [id, { x: random() * size.width, y: random() * size.link * nodes.length / 2 }]));
  const tries = nodes.length <= SMALL ? TRIES : size.scale || size.top ? CROWD_TRIES : 0;
  const slots = Array.from({ length: SLOTS }, (_, i) => size.w / 2 + (i / (SLOTS - 1)) * Math.max(0, size.width - size.w));
  const free = (id: string, spot: Point, at: ReadonlyMap<string, Point>) =>
    [...at].every(([other, p]) => other === id || Math.abs(p.x - spot.x) >= size.w + size.gapX || Math.abs(p.y - spot.y) >= size.h + size.gapY);
  const moved = nodes.filter(id => id !== size.top);
  const repaired = (from: ReturnType<typeof judged>, slide = !!size.top) => {
    let now = from;
    for (let better = true; better && !tidy(now.faults);) {
      const swaps = moved.flatMap((a, i) => moved.slice(i + 1).map(b => judged(new Map([...now.at, [a, now.at.get(b)!], [b, now.at.get(a)!]]))));
      const slides = !slide || !(now.faults[0] || size.top) ? [] : nodes.flatMap(id => slots.map(x => ({ id, spot: { x, y: now.at.get(id)!.y } })).filter(({ spot }) => free(id, spot, now.at)).map(({ id, spot }) => judged(new Map([...now.at, [id, spot]]))));
      const next = [...swaps, ...slides].reduce((x, y) => (worse(y.faults, x.faults) < 0 ? y : x), now);
      better = next !== now;
      now = next;
    }
    return now;
  };
  const drawnUp = (at: ReadonlyMap<string, Point>) => {
    const start = at.get(size.top!)!;
    const up = new Map([[size.top!, start]]);
    for (const [id, { x }] of [...at].filter(([id]) => id !== size.top).sort(([, p], [, q]) => p.y - q.y)) {
      const heights = [start.y + size.h, ...[...up.values()].map(p => p.y + size.h + size.gapY + 1)].sort((a, b) => a - b);
      up.set(id, { x, y: heights.find(y => free(id, { x, y }, up))! });
    }
    return up;
  };
  let best = repaired(judged(relax(nodes, pairs, rows, size)));
  for (let i = 0; i < tries || (size.scale && best.faults[0] && i < LAST_TRIES); i += 1) {
    if (size.top && !size.scale && i >= ENOUGH_TRIES && tidy(best.faults)) break;
    const found = repaired(judged(relax(nodes, pairs, scattered(), size)));
    for (const next of size.top ? [found, repaired(judged(drawnUp(found.at)))] : [found]) {
      const by = worse(next.faults, best.faults);
      if (by < 0 || (by === 0 && roomier(next.at, best.at) < 0)) best = next;
    }
  }
  if (best.faults[0]) best = repaired(best, true);
  return !fits || worse(best.faults, still.faults) < 0 ? { at: best.at, relaxed: true } : { at: rows, relaxed: false };
}

export function mirrored<P extends Point>(at: ReadonlyMap<string, P>, before: ReadonlyMap<string, Point> | undefined, size: { width: number; height: number; upright: boolean; scale?: (at: Spots) => number }): ReadonlyMap<string, P> {
  if (!before) return at;
  const turned = (x: boolean, y: boolean) => new Map([...at].map(([id, p]) => [id, { ...p, x: x ? size.width - p.x : p.x, y: y ? size.height - p.y : p.y }]));
  const moved = (now: ReadonlyMap<string, Point>) => [...now].reduce((sum, [id, p]) => { const was = before.get(id); return was ? sum + (p.x - was.x) ** 2 + (p.y - was.y) ** 2 : sum; }, 0);
  const ways = [at, turned(true, false), ...(size.upright ? [] : [turned(false, true), turned(true, true)])];
  const { scale } = size;
  return ways.filter(way => !scale || scale(way) >= scale(at)).reduce((best, way) => (moved(way) < moved(best) - 1 ? way : best));
}

export function edge(a: Point, b: Point, hw: number, hh: number) {
  'worklet';
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const t = Math.min(dx ? hw / Math.abs(dx) : Infinity, dy ? hh / Math.abs(dy) : Infinity, 1);
  return { x: a.x + dx * t, y: a.y + dy * t };
}

export const ARROW = 9;
const ARROW_HALF = 5;
export function arrowHead(tip: Point, u: Point) {
  'worklet';
  const back = { x: tip.x - u.x * ARROW, y: tip.y - u.y * ARROW };
  const head = [tip, { x: back.x - u.y * ARROW_HALF, y: back.y + u.x * ARROW_HALF }, { x: back.x + u.y * ARROW_HALF, y: back.y - u.x * ARROW_HALF }];
  return { back, head: head.map(pt => `${pt.x},${pt.y}`).join(' ') };
}
