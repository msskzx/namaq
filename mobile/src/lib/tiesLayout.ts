import { forceLink, forceManyBody, forceSimulation, forceX, type SimulationNodeDatum } from 'd3-force';

export type Point = { x: number; y: number };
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
const SEED = 1;
const GAP_X = 24;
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
  let seed = SEED;
  const random = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const [low, high] = [size.w / 2, Math.max(size.w / 2, size.width - size.w / 2)];
  const bodies: Body[] = nodes.map(id => ({ id, x: start.get(id)!.x, y: start.get(id)!.y }));
  const links = pairs.map(pair => ({ source: pair.a, target: pair.b }));
  const simulation = forceSimulation(bodies)
    .randomSource(random)
    .force('link', forceLink<Body, { source: string; target: string }>(links).id(body => body.id).distance(size.link).strength(0.7))
    .force('charge', forceManyBody().strength(-size.link * 3))
    .force('x', forceX(size.width / 2).strength(0.03))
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

export function arrange(nodes: readonly string[], pairs: readonly Pair[], rows: ReadonlyMap<string, Point>, fits: boolean, size: { w: number; h: number; width: number; link: number }) {
  const tangled = crossings(pairs, rows);
  if (fits && tangled === 0) return { at: rows, relaxed: false };
  const at = relax(nodes, pairs, rows, size);
  return !fits || crossings(pairs, at) < tangled ? { at, relaxed: true } : { at: rows, relaxed: false };
}
