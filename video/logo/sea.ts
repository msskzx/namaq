import { NIB, NIB_CENTRE, NIB_EDGE, NIB_SLIT, WAVE, WAVE_CUT } from '../../mobile/src/lib/nibMark';
import { SLOGAN, WORDMARK } from '../../shared/brand';
import { breaker, swell, type Point } from './geometry';

export const LOGO_SEA_SECONDS = 5.5;
export const CUTS = {
  short: { film: [0, 0.38, 1.25, 2.05, 3], full: [0.1, 0.9, 2.2, 4, 4.8] },
  social: { film: [0, 0.25, 0.85, 1.4, 2], full: [0.15, 0.9, 2.2, 4, 4.6] },
};

const SEA = '#215a76';
const CREAM = '#f6f3ea';
const SKY = '#d3e6ef';
const FOAM = '#cfe4ee';
const RISING = [
  { colour: '#a5cbdc', from: -0.12, takes: 1.15, height: 26, length: 420 },
  { colour: '#78aec7', from: 0.04, takes: 1.3, height: 30, length: 500 },
  { colour: '#4f8fac', from: 0.22, takes: 2.0, height: 34, length: 560 },
];
const RESTING = [
  { colour: '#1d5069', high: 0.74, low: 0.86, height: 13, length: 360, speed: 0.9 },
  { colour: '#19465d', high: 0.83, low: 0.915, height: 14, length: 440, speed: -0.7 },
  { colour: '#153c50', high: 0.92, low: 0.965, height: 12, length: 520, speed: 0.55 },
];
const TIP: Point = [512, 956];

const clamp = (k: number) => Math.min(1, Math.max(0, k));
const between = (t: number, from: number, takes: number) => clamp((t - from) / takes);
const out = (k: number) => 1 - (1 - k) ** 3;
const inOut = (k: number) => (k < 0.5 ? 4 * k ** 3 : 1 - (2 - 2 * k) ** 3 / 2);
const settle = (k: number) => 1 + 2.1 * (k - 1) ** 3 + 1.1 * (k - 1) ** 2;
const mix = (a: number, b: number, k: number) => a + (b - a) * k;

function trace(points: Point[]) {
  const path = new Path2D();
  points.forEach(([x, y], i) => (i ? path.lineTo(x, y) : path.moveTo(x, y)));
  return path;
}

function floor(points: Point[], bottom: number) {
  const path = trace(points);
  path.lineTo(points[points.length - 1][0], bottom);
  path.lineTo(points[0][0], bottom);
  path.closePath();
  return path;
}

export function fullTime(t: number, cut: keyof typeof CUTS) {
  const { film, full } = CUTS[cut];
  const slope = (i: number) => (full[i + 1] - full[i]) / (film[i + 1] - film[i]);
  const last = film.length - 2;
  const pace = (i: number) => (slope(Math.max(0, i - 1)) + slope(Math.min(last, i))) / 2;
  const i = Math.min(last, Math.max(0, film.findIndex((_, n) => t < film[n + 1])));
  if (t >= film[last + 1]) return full[last + 1] + t - film[last + 1];
  const span = film[i + 1] - film[i];
  const k = (t - film[i]) / span;
  return full[i] * (1 + 2 * k) * (1 - k) ** 2 + span * pace(i) * k * (1 - k) ** 2 + full[i + 1] * k * k * (3 - 2 * k) + span * pace(i + 1) * k * k * (k - 1);
}

type Frame = { width: number; height: number; t: number; font: string; clear?: boolean };

function water(ctx: CanvasRenderingContext2D, { width, height, t }: Frame, k: number) {
  for (const [i, layer] of RISING.entries()) {
    const risen = inOut(between(t, layer.from, layer.takes));
    if (!risen) continue;
    const top = mix(height + layer.height * 2 * k, -layer.height * 4 * k, risen);
    const line = swell(width, top, layer.height * k, layer.length * k, t * (i % 2 ? -1.6 : 1.9) + i * 2);
    ctx.fillStyle = layer.colour;
    ctx.fill(floor(line, height + 10));
    ctx.strokeStyle = FOAM;
    for (const [below, weight, alpha] of [[0, 3.4, 0.9], [15, 1.7, 0.5], [30, 1.1, 0.3]]) {
      ctx.globalAlpha = alpha;
      ctx.lineWidth = weight * k;
      ctx.save();
      ctx.translate(0, below * k);
      ctx.stroke(trace(line));
      ctx.restore();
    }
    ctx.globalAlpha = 1;
  }
}

function taper(ctx: CanvasRenderingContext2D, points: Point[], weight: number) {
  for (let i = 1; i < points.length; i++) {
    ctx.lineWidth = weight * Math.sin((Math.PI * (i + 1)) / (points.length + 1)) ** 0.7;
    ctx.beginPath();
    ctx.moveTo(...points[i - 1]);
    ctx.lineTo(...points[i]);
    ctx.stroke();
  }
}

function pen(ctx: CanvasRenderingContext2D) {
  ctx.fill(new Path2D(NIB));
  ctx.lineWidth = NIB_EDGE.width;
  ctx.stroke(new Path2D(NIB));
}

function lines(ctx: CanvasRenderingContext2D, t: number) {
  const drawn = inOut(between(t, 2.15, 0.6));
  if (!drawn) return;
  ctx.lineWidth = NIB_EDGE.width * Math.min(1, drawn * 6);
  for (const start of [[322, 652], [702, 652]]) {
    ctx.beginPath();
    ctx.moveTo(start[0], start[1]);
    ctx.lineTo(mix(start[0], TIP[0], drawn), mix(start[1], TIP[1], drawn));
    ctx.stroke();
  }
}

function slit(ctx: CanvasRenderingContext2D, t: number) {
  const { cx, cy, r } = NIB_SLIT.hole;
  const climbed = out(between(t, 2.68, 0.3));
  ctx.lineWidth = NIB_SLIT.width;
  if (climbed) {
    ctx.beginPath();
    ctx.moveTo(cx, 930);
    ctx.lineTo(cx, mix(930, 812, climbed));
    ctx.stroke();
  }
  const opened = settle(between(t, 2.88, 0.42));
  if (between(t, 2.88, 0.42) <= 0) return;
  ctx.lineWidth = NIB_SLIT.width * opened;
  ctx.beginPath();
  ctx.arc(cx, cy, r * opened, 0, Math.PI * 2);
  ctx.fillStyle = SEA;
  ctx.fill();
  ctx.stroke();
}

function mark(ctx: CanvasRenderingContext2D, t: number) {
  const grown = inOut(between(t, 0.45, 1.75));
  const wave = breaker(grown, mix(-620, 0, out(between(t, 0.45, 1.75))));
  const rise = mix(620, 0, out(between(t, 0.4, 1.1)));
  const calm = 1 - inOut(between(t, 1.8, 0.5));
  const depth = 4000;
  ctx.strokeStyle = CREAM;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  const merged = inOut(between(t, 1.75, 0.9));
  if (merged) {
    const line = swell(6400, mix(820, -640, merged), 34, 620, t * 2.2).map(([x, y]): Point => [x - 2700, y]);
    ctx.fillStyle = SEA;
    ctx.fill(floor(line, depth));
    ctx.save();
    ctx.strokeStyle = FOAM;
    ctx.globalAlpha = 0.8;
    ctx.lineWidth = 4.5;
    ctx.stroke(trace(line));
    ctx.restore();
  }

  const fallen = between(t, 1.2, 0.95);
  if (fallen) {
    ctx.save();
    ctx.translate(0, mix(-1500, 0, settle(fallen)));
    ctx.fillStyle = CREAM;
    pen(ctx);
    ctx.restore();
  }

  ctx.save();
  ctx.translate(0, rise);
  const body = grown === 1 ? new Path2D(WAVE) : floor(wave.surface, depth);
  if (grown === 1) body.addPath(floor(wave.surface, depth));
  ctx.fillStyle = SEA;
  ctx.fill(body);
  ctx.restore();

  ctx.save();
  lines(ctx, t);
  ctx.beginPath();
  ctx.rect(WAVE_CUT.x, WAVE_CUT.y, WAVE_CUT.width, WAVE_CUT.height);
  ctx.clip();
  ctx.translate(0, rise);
  ctx.fillStyle = SEA;
  ctx.fill(body);
  ctx.restore();

  ctx.save();
  ctx.translate(0, rise);
  if (calm > 0) {
    ctx.save();
    ctx.clip(body);
    ctx.strokeStyle = '#6fa9c3';
    for (const [depth, weight, alpha] of [[0.24, 7, 0.95], [0.46, 5, 0.7], [0.68, 3.5, 0.45]]) {
      ctx.globalAlpha = alpha * calm;
      ctx.lineWidth = weight * mix(0.5, 1, grown);
      ctx.stroke(trace(wave.contour(depth, 1 - depth * 0.35)));
    }
    ctx.restore();
    ctx.save();
    ctx.strokeStyle = CREAM;
    ctx.globalAlpha = calm;
    taper(ctx, wave.contour(0, 0.97), 18 * mix(0.4, 1, grown));
    ctx.restore();
  }
  ctx.restore();
  slit(ctx, t);
}

function rest(ctx: CanvasRenderingContext2D, { width, height, t }: Frame, k: number) {
  for (const [i, layer] of RESTING.entries()) {
    const risen = out(between(t, 0.75 + i * 0.12, 0.9));
    if (!risen) continue;
    const settled = height * mix(layer.high, layer.low, inOut(between(t, 1.7, 1.3)));
    const top = mix(height + 40 * k, settled, risen);
    const line = swell(width, top, layer.height * k, layer.length * k, t * layer.speed + i * 1.7);
    ctx.fillStyle = layer.colour;
    ctx.fill(floor(line, height + 10));
  }
}

function word(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, k: number, shown: number) {
  if (!shown) return;
  ctx.globalAlpha = Math.min(1, shown * 1.4);
  ctx.fillText(text, x, y + (1 - settle(shown)) * 26 * k);
  ctx.globalAlpha = 1;
}

function names(ctx: CanvasRenderingContext2D, x: number, y: number, k: number, t: number, font: string) {
  ctx.direction = 'rtl';
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'center';
  ctx.fillStyle = CREAM;
  ctx.font = `bold ${50 * k}px ${font}`;
  word(ctx, WORDMARK, x, y, k, between(t, 2.95, 0.6));
  ctx.textAlign = 'right';
  ctx.font = `${23 * k}px ${font}`;
  let right = x + ctx.measureText(SLOGAN).width / 2;
  const space = ctx.measureText(' ').width;
  for (const [i, part] of SLOGAN.split(' ').entries()) {
    word(ctx, part, right, y + 58 * k, k, between(t, 3.25 + i * 0.1, 0.5));
    right -= ctx.measureText(part).width + space;
  }
}

export function drawLogoSea(ctx: CanvasRenderingContext2D, frame: Frame) {
  const { width, height, t, font, clear } = frame;
  const k = Math.min(width / 405, height / 530);
  const tall = height / width > 1.5;
  const logo = height * (tall ? 0.449 : 0.47) - 59 * k;
  const pulled = inOut(between(t, 0.8, 1.45));
  const scale = mix(0.95, 0.36, pulled) * k;

  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, width, height);
  if (!clear) {
    ctx.fillStyle = SKY;
    ctx.fillRect(0, 0, width, height);
  }
  water(ctx, frame, k);
  ctx.save();
  ctx.translate(width / 2, mix(height * 0.52, logo, pulled));
  ctx.scale(scale, scale);
  ctx.translate(-NIB_CENTRE.x, -NIB_CENTRE.y);
  mark(ctx, t);
  ctx.restore();
  rest(ctx, frame, k);
  names(ctx, width / 2, logo + 206 * k, k, t, font);
  ctx.restore();
}
