import { forceLink, forceManyBody, forceSimulation, forceX, forceY, type SimulationNodeDatum } from 'd3-force';

export type Point = { x: number; y: number };
export type Box = { x: number; y: number; w: number; h: number };
export type Pair = { a: string; b: string };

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
const GAP_X = 90;
const GAP_Y = 52;

type Body = SimulationNodeDatum & { id: string };

function boxes(w: number, h: number) {
  let bodies: Body[] = [];
  const force = () => {
    for (let i = 0; i < bodies.length; i += 1) {
      for (let j = i + 1; j < bodies.length; j += 1) {
        const [p, q] = [bodies[i], bodies[j]];
        const dx = q.x! - p.x!;
        const dy = q.y! - p.y!;
        const ox = w + GAP_X - Math.abs(dx);
        const oy = h + GAP_Y - Math.abs(dy);
        if (ox <= 0 || oy <= 0) continue;
        if (ox / (w + GAP_X) < oy / (h + GAP_Y)) {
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

export function relax(nodes: readonly string[], pairs: readonly Pair[], start: ReadonlyMap<string, Point>, size: { w: number; h: number; width: number; link: number }) {
  const [low, high] = [size.w / 2, Math.max(size.w / 2, size.width - size.w / 2)];
  const bodies: Body[] = nodes.map(id => ({ id, x: start.get(id)!.x, y: start.get(id)!.y }));
  const links = pairs.map(pair => ({ source: pair.a, target: pair.b }));
  const simulation = forceSimulation(bodies)
    .force('link', forceLink<Body, { source: string; target: string }>(links).id(body => body.id).distance(size.link).strength(0.7))
    .force('charge', forceManyBody().strength(-size.link * 3))
    .force('x', forceX(size.width / 2).strength(0.03))
    .force('y', forceY(0).strength(0.03))
    .stop();
  const run = (ticks: number) => {
    for (let tick = 0; tick < ticks; tick += 1) {
      simulation.tick();
      for (const body of bodies) body.x = Math.min(high, Math.max(low, body.x!));
    }
  };
  run(TICKS);
  simulation.force('boxes', boxes(size.w, size.h)).alpha(0.5);
  run(SETTLE);
  const placed: Body[] = [];
  for (const body of [...bodies].sort((p, q) => p.y! - q.y! || p.x! - q.x!)) {
    for (const other of placed) {
      if (Math.abs(body.x! - other.x!) < size.w + GAP_X && body.y! - other.y! < size.h + GAP_Y) body.y = other.y! + size.h + GAP_Y;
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

export function untidy(nodes: readonly string[], pairs: readonly Pair[], at: ReadonlyMap<string, Point>, size: { w: number; h: number }) {
  const cut = pairs.reduce((sum, pair) => sum + nodes.filter(id => id !== pair.a && id !== pair.b && through(at.get(pair.a)!, at.get(pair.b)!, at.get(id)!, size.w, size.h)).length, 0);
  return crossings(pairs, at) + cut;
}

const SMALL = 8;
const TRIES = 24;

export function arrange(nodes: readonly string[], pairs: readonly Pair[], rows: ReadonlyMap<string, Point>, fits: boolean, size: { w: number; h: number; width: number; link: number }) {
  const mess = (at: ReadonlyMap<string, Point>) => untidy(nodes, pairs, at, size);
  if (fits && mess(rows) === 0) return { at: rows, relaxed: false };
  let seed = 1;
  const random = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const starts = [rows, ...Array.from({ length: nodes.length <= SMALL ? TRIES : 0 }, () => new Map(nodes.map(id => [id, { x: random() * size.width, y: random() * size.link * nodes.length / 2 }])))];
  const tall = (at: ReadonlyMap<string, Point>) => Math.max(...[...at.values()].map(p => p.y));
  const best = starts.map(start => relax(nodes, pairs, start, size)).reduce((a, b) => (mess(b) < mess(a) || (mess(b) === mess(a) && tall(b) < tall(a)) ? b : a));
  return !fits || mess(best) < mess(rows) ? { at: best, relaxed: true } : { at: rows, relaxed: false };
}

export function mirrored<P extends Point>(at: ReadonlyMap<string, P>, before: ReadonlyMap<string, Point> | undefined, size: { width: number; height: number; upright: boolean }): ReadonlyMap<string, P> {
  if (!before) return at;
  const turned = (x: boolean, y: boolean) => new Map([...at].map(([id, p]) => [id, { ...p, x: x ? size.width - p.x : p.x, y: y ? size.height - p.y : p.y }]));
  const moved = (now: ReadonlyMap<string, Point>) => [...now].reduce((sum, [id, p]) => { const was = before.get(id); return was ? sum + (p.x - was.x) ** 2 + (p.y - was.y) ** 2 : sum; }, 0);
  const ways = [at, turned(true, false), ...(size.upright ? [] : [turned(false, true), turned(true, true)])];
  return ways.reduce((best, way) => (moved(way) < moved(best) - 1 ? way : best));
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
