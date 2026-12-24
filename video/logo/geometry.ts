export type Point = readonly [number, number];

const HALF_TURN = Math.PI;
const TOP = -Math.PI / 2;
const TROUGH = 716;
const TURNS = 1.08;
const FAR = 3200;

const mix = (a: number, b: number, k: number) => a + (b - a) * k;

function curve(a: Point, b: Point, c: Point, steps: number): Point[] {
  return Array.from({ length: steps + 1 }, (_, i) => {
    const t = i / steps;
    const [p, q, r] = [(1 - t) ** 2, 2 * (1 - t) * t, t * t];
    return [p * a[0] + q * b[0] + r * c[0], p * a[1] + q * b[1] + r * c[1]];
  });
}

function resample(points: Point[], step: number): Point[] {
  const out = [points[0]];
  let carried = 0;
  for (let i = 1; i < points.length; i++) {
    const [a, b] = [points[i - 1], points[i]];
    const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (!length) continue;
    let at = step - carried;
    for (; at <= length; at += step) out.push([mix(a[0], b[0], at / length), mix(a[1], b[1], at / length)]);
    carried = length - (at - step);
  }
  return out;
}

function soften(points: Point[], rounds: number): Point[] {
  let soft = points;
  for (let round = 0; round < rounds; round++) {
    soft = soft.map((p, i) => {
      const [a, b] = [soft[i - 1] ?? p, soft[i + 1] ?? p];
      return [(a[0] + 2 * p[0] + b[0]) / 4, (a[1] + 2 * p[1] + b[1]) / 4];
    });
  }
  return soft;
}

export type Breaker = { surface: Point[]; contour: (depth: number, stop: number) => Point[] };

export function breaker(grown: number, drift: number): Breaker {
  const radius = mix(26, 180, grown);
  const cx = 548 + drift;
  const cy = mix(TROUGH - 40, 468, grown);
  const turns = mix(0.1, TURNS, grown);
  const thick = 0.5;
  const last = TOP + turns * 2 * HALF_TURN;
  const shrink = Math.log(1 / mix(0.94, 0.34, grown)) / (last - TOP);
  const outer = (angle: number) => radius * Math.exp(-shrink * (angle - TOP));
  const at = (r: number, angle: number): Point => [cx + r * Math.cos(angle), cy + r * Math.sin(angle)];
  const middle = (angle: number) => at(outer(angle) * (1 - thick / 2), angle);
  const half = (angle: number) => (outer(angle) * thick) / 2;

  const frame = (angle: number) => {
    const [a, b, c] = [middle(angle - 1e-4), middle(angle + 1e-4), middle(angle)];
    const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const along: Point = [(b[0] - a[0]) / length, (b[1] - a[1]) / length];
    const out = along[1] * (c[0] - cx) - along[0] * (c[1] - cy) < 0 ? -1 : 1;
    return { c, along, across: [along[1] * out, -along[0] * out] as Point };
  };
  const beside = (angle: number, side: number): Point => {
    const { c, across } = frame(angle);
    return [c[0] + side * half(angle) * across[0], c[1] + side * half(angle) * across[1]];
  };

  const end = last - half(last) / (outer(last) * (1 - thick / 2));
  const angles = Array.from({ length: 201 }, (_, i) => mix(TOP, end, i / 200));
  const crest: Point = [cx, cy - radius];
  const foot = 150 + drift * 0.6;
  const footY = mix(TROUGH - 6, 640, grown);
  const slope = (2.4 * (footY - crest[1])) / (crest[0] - foot);
  const far = Array.from({ length: 160 }, (_, i): Point => {
    const x = mix(-FAR, foot, i / 160);
    const away = foot - x;
    return [x, footY + 110 * slope * (1 - Math.exp(-away / 110)) - 30 * (1 - Math.cos(away / 105)) * Math.min(1, away / 500)];
  });
  const back = Array.from({ length: 31 }, (_, i): Point => {
    const t = i / 30;
    return [mix(foot, crest[0], t), mix(footY, crest[1], 1 - (1 - t) ** 2.4)];
  });
  const tip = frame(end);
  const cap = Array.from({ length: 15 }, (_, i): Point => {
    const turn = (HALF_TURN * (i + 1)) / 16;
    const [c, s] = [Math.cos(turn) * half(end), Math.sin(turn) * half(end)];
    return [tip.c[0] + c * tip.across[0] + s * tip.along[0], tip.c[1] + c * tip.across[1] + s * tip.along[1]];
  });
  const inner = angles.map((angle) => beside(angle, -1)).reverse();
  const [ix, iy] = inner[inner.length - 1];
  const hollow = Math.hypot(ix - cx, iy - cy);
  const from = Math.atan2(iy - cy, ix - cx);
  const sweep = (100 * Math.PI) / 180;
  const under = Array.from({ length: 24 }, (_, i) => at(hollow * Math.exp((shrink * sweep * (i + 1)) / 24), from - (sweep * (i + 1)) / 24));
  const [[px, py], low] = under.slice(-2);
  const reach = (TROUGH - low[1]) / (low[1] - py);
  const face = curve(low, [low[0] + (low[0] - px) * reach, TROUGH], [cx + radius * 1.08, TROUGH], 24).slice(1);
  const shore = cx + radius * 1.08;
  const right = Array.from({ length: 120 }, (_, i): Point => {
    const x = ((FAR - shore) * (i + 1)) / 120;
    return [shore + x, TROUGH - 34 * (1 - Math.cos(x / 95)) * Math.min(1, x / 400)];
  });
  const line = [...far, ...back, ...angles.slice(1).map((angle) => beside(angle, 1)), ...cap, ...inner, ...under, ...face, ...right];

  return {
    surface: soften(resample(line, 4), 4),
    contour: (depth, stop) => {
      const rise = [...far.slice(-110), ...back];
      const inward = depth * thick * radius;
      const behind = rise.slice(1, -1).map(([x, y], i): Point => {
        const [a, b] = [rise[i], rise[i + 2]];
        const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
        return [x - ((b[1] - a[1]) / length) * inward, y + ((b[0] - a[0]) / length) * inward];
      });
      const curl = Array.from({ length: 120 }, (_, i) => beside(mix(TOP, end, (stop * i) / 119), 1 - 2 * depth));
      return soften(resample([...behind, ...curl], 5), 6);
    },
  };
}

export function swell(width: number, base: number, height: number, length: number, phase: number): Point[] {
  const count = Math.ceil(((width + 4 * length) / length) * 28);
  return Array.from({ length: count + 1 }, (_, i): Point => {
    const x = -2 * length + ((width + 4 * length) * i) / count;
    const turn = (x / length) * 2 * Math.PI + phase;
    const lift = 1 + 0.25 * Math.sin(turn * 0.37 + phase * 0.6);
    return [x + height * 0.75 * Math.sin(turn), base - height * lift * Math.cos(turn)];
  });
}
