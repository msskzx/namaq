import { TIES_PACE } from '../tiesPace';
import { FILM_HEAD, FILM_SAFE, FILM_SLIM, FILM_TOP, HEAD, pictureScript, type FilmBand, type FilmHead, type HeadLook } from './filmHead';
import { QUIZ_FRAME, QUIZ_POINTS } from './frame';
import { QUIZ_SIZES } from './quizFilm';
import { OUTRO, PAUSE, PROGRESS, READY, RECORD, VIDEO_TYPES } from './recorder';

export type TiesLine = { pair: string; who: string; of: string; word: string; doubt: string; colour: string; dashed: boolean; along: number };
export type TiesView = { k: number; x: number; y: number };
export type TiesStep = { view: TiesView; place: Record<string, { x: number; y: number }>; enters: string[]; brings: string[]; lines: TiesLine[] };
export type TiesBand = FilmBand & { picture?: number };
export type TiesFilm = { band: TiesBand; names: Record<string, string>; steps: TiesStep[]; source: string[] };
export type TiesLook = HeadLook & { paper: string; pill: string; ink: string; muted: string; rule: string; ui: string; logo: string };

export const TIES_BARE: TiesBand = FILM_SAFE;
export const TIES_SAFE: TiesBand = { ...FILM_SAFE, top: FILM_TOP, picture: FILM_HEAD.height };
export const TIES_SLIM: TiesBand = { ...FILM_SAFE, top: FILM_SLIM + FILM_HEAD.under, picture: FILM_SLIM };
export const TIES_WHOLE: TiesBand = { left: 24, right: QUIZ_POINTS.width - 24, top: 24, bottom: QUIZ_POINTS.height - 24 };
export const TIES_SIZES = { name: 18, nameLeast: 16, word: 16, pill: 42, pillSide: 13, widest: 150, line: 24, arrow: 9, arrowHalf: 5, foot: 34, largest: 1.5, least: 14 };
const HALVINGS = 8;
const DROP = 8;

export function tiesView(boxes: readonly { x: number; y: number; w: number; h: number }[], { left, right, top, bottom, beside }: TiesBand): TiesView {
  const foot = bottom - TIES_SIZES.foot;
  const [high, low] = [Math.min(...boxes.map(({ y, h }) => y - h / 2)), Math.max(...boxes.map(({ y, h }) => y + h / 2))];
  const placed = (k: number): TiesView | null => {
    const spare = foot - top - (low - high) * k;
    for (let off = 0; off <= spare / 2; off += DROP) {
      for (const y of [top + spare / 2 - off - high * k, top + spare / 2 + off - high * k]) {
        let [from, to] = [-Infinity, Infinity];
        for (const box of boxes) {
          const row = beside && y + (box.y + box.h / 2) * k > beside.top ? beside : { left, right };
          from = Math.max(from, row.left - (box.x - box.w / 2) * k);
          to = Math.min(to, row.right - (box.x + box.w / 2) * k);
        }
        if (from <= to) return { k, x: (from + to) / 2, y };
      }
    }
    return null;
  };
  let [small, large] = [0, Math.min(TIES_SIZES.largest, (foot - top) / (low - high))];
  let best = placed(large);
  for (let i = 0; i < HALVINGS && !(best && best.k === large); i += 1) {
    const middle = (small + large) / 2;
    const next = placed(middle);
    if (next) { best = next; small = middle; } else large = middle;
  }
  return best ?? { k: 0, x: 0, y: 0 };
}
export const TIES_READABLE = TIES_SIZES.least / TIES_SIZES.word;

export const TIES_HOLD = { first: 900, person: 950, end: 1100, brought: 120, outro: 1500, fade: 400, leave: 260, source: 300 };

export type TiesClock = { at: number; end: number; pops: Record<string, number>; draws: Record<string, number> };

export function tiesTimeline(steps: readonly TiesStep[], speed = 1): { clocks: TiesClock[]; end: number; total: number } {
  const { join, joining, draw, drawing, next, spread } = TIES_PACE;
  let at = 0;
  const clocks = steps.map((step, i): TiesClock => {
    if (i === 0) {
      at += TIES_HOLD.first / speed;
      return { at: 0, end: at, pops: {}, draws: {} };
    }
    const drew = new Set(steps[i - 1].lines.map(line => line.pair));
    const fresh = step.lines.filter(line => !drew.has(line.pair));
    const late = fresh.filter(line => step.brings.includes(line.who) || step.brings.includes(line.of));
    const soon = fresh.filter(line => !late.includes(line));
    const apart = (count: number) => Math.min(next, spread / Math.max(1, count - 1));
    const draws: Record<string, number> = {};
    soon.forEach((line, n) => { draws[line.pair] = draw + n * apart(soon.length); });
    let done = soon.length ? draws[soon[soon.length - 1].pair] + drawing : join + joining;
    const pops = Object.fromEntries(step.enters.map(slug => [slug, join]));
    if (step.brings.length) {
      const from = done + TIES_HOLD.brought;
      for (const slug of step.brings) pops[slug] = from;
      late.forEach((line, n) => { draws[line.pair] = from + joining + n * apart(late.length); });
      done = late.length ? draws[late[late.length - 1].pair] + drawing : from + joining;
    }
    const start = at;
    at += done + TIES_HOLD.person / speed;
    return { at: start, end: at, pops, draws };
  });
  const end = at + TIES_HOLD.end / speed;
  return { clocks, end, total: end + TIES_HOLD.outro };
}

export function tiesVideoPage({ film, head, look, speed, types = VIDEO_TYPES }: { film: TiesFilm; head: FilmHead; look: TiesLook; speed: number; types?: string[] }) {
  const data = { film, head, look, types, frame: QUIZ_FRAME, points: QUIZ_POINTS, safe: film.band, sizes: TIES_SIZES, pace: TIES_PACE, hold: TIES_HOLD, timeline: tiesTimeline(film.steps, speed), rest: QUIZ_SIZES.rest, speed };
  return (fontFace = '', picture = '') => `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<style>${fontFace}html,body{margin:0;height:100%;background:${look.paper};overflow:hidden}canvas{display:block;height:100%;width:auto;margin:0 auto;max-width:100%;object-fit:contain}</style></head>
<body><canvas width="${QUIZ_FRAME.width}" height="${QUIZ_FRAME.height}"></canvas><script>
var INPUT = ${JSON.stringify(data).replace(/</g, '\\u003c')};
${pictureScript(picture)}
${HEAD}
${READY}
${PROGRESS}
${RECORD}
${OUTRO}
${FILM}
${PAUSE}
</script></body></html>`;
}

const FILM = String.raw`
var film = INPUT.film, look = INPUT.look, F = INPUT.frame, SAFE = INPUT.safe, Z = INPUT.sizes, M = INPUT.pace, H = INPUT.hold, T = INPUT.timeline;
var K = F.width / INPUT.points.width, UI = look.ui, LOW = SAFE.beside || SAFE, W = LOW.right - LOW.left - HEAD.icon - HEAD.iconGap, head = null;
var canvas = document.querySelector('canvas'), ctx = canvas.getContext('2d');
var clamp = function (v) { return v < 0 ? 0 : v > 1 ? 1 : v; };
var lerp = function (a, b, p) { return a + (b - a) * p; };
var part = function (t, from, ms) { return clamp((t - from) / ms); };
var settle = function (p) { return 1 - Math.pow(1 - p, 3); };
var glide = function (p) { return p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2; };

function wide(text, size) { ctx.font = size + 'px ' + UI; return ctx.measureText(text).width; }
function pillOf(name) {
  var size, words = name.split(' '), best = null;
  for (size = Z.name; size >= Z.nameLeast; size--) if (wide(name, size) + 2 * Z.pillSide <= Z.widest) return { rows: [name], size: size, w: wide(name, size) + 2 * Z.pillSide, h: Z.pill };
  for (var count = 2; count <= words.length && (!best || best.w > Z.widest); count++) {
    var rows = split(words, count);
    best = { rows: rows, size: Z.nameLeast, w: Math.max.apply(null, rows.map(function (row) { return wide(row, Z.nameLeast); })) + 2 * Z.pillSide, h: Z.pill + (count - 1) * Z.line };
  }
  return best || { rows: [name], size: Z.nameLeast, w: wide(name, Z.nameLeast) + 2 * Z.pillSide, h: Z.pill };
}
function split(words, count) {
  if (count === 1) return [words.join(' ')];
  var best = null, least = Infinity;
  for (var i = 1; i <= words.length - count + 1; i++) {
    var rows = [words.slice(0, i).join(' ')].concat(split(words.slice(i), count - 1));
    var most = Math.max.apply(null, rows.map(function (row) { return wide(row, Z.nameLeast); }));
    if (most < least) { least = most; best = rows; }
  }
  return best;
}

var pills = {}, views = [], source = '';
function build() {
  Object.keys(film.names).forEach(function (slug) { pills[slug] = pillOf(film.names[slug]); });
  views = film.steps.map(function (step) { return step.view; });
  for (var n = film.source.length; n > 0; n--) {
    source = film.source.slice(0, n).join('، ') + (n < film.source.length ? '، ' + INPUT.rest : '');
    if (wide(source, HEAD.source) <= W) break;
  }
}

function edge(a, b, pill) {
  var dx = b.x - a.x, dy = b.y - a.y, t = Math.min(dx ? pill.w / 2 / Math.abs(dx) : Infinity, dy ? pill.h / 2 / Math.abs(dy) : Infinity, 1);
  return { x: a.x + dx * t, y: a.y + dy * t };
}
function ends(line, at) {
  var a = at[line.who], b = at[line.of];
  return { from: edge(a, b, pills[line.who]), to: edge(b, a, pills[line.of]) };
}
function wordsOf(line, at, along) {
  var tie = ends(line, at), rows = line.doubt ? [line.word, line.doubt] : [line.word], x = lerp(tie.from.x, tie.to.x, along), y = lerp(tie.from.y, tie.to.y, along);
  return rows.map(function (row, i) {
    var w = wide(row, Z.word) + 10, middle = y + (i - (rows.length - 1) / 2) * Z.line;
    return { text: row, x: x, y: middle, left: x - w / 2, right: x + w / 2, top: middle - Z.line / 2, bottom: middle + Z.line / 2 };
  });
}
function drawLine(line, at, drawn, said, alpha, along) {
  if (!at[line.who] || !at[line.of] || drawn <= 0 || alpha <= 0) return;
  var tie = ends(line, at), from = tie.from, to = tie.to, long = Math.hypot(to.x - from.x, to.y - from.y) || 1;
  var ux = (to.x - from.x) / long, uy = (to.y - from.y) / long, reach = long * drawn;
  if (reach <= Z.arrow) return;
  var tip = { x: from.x + ux * reach, y: from.y + uy * reach }, back = { x: tip.x - ux * Z.arrow, y: tip.y - uy * Z.arrow };
  ctx.globalAlpha = alpha; ctx.strokeStyle = line.colour; ctx.fillStyle = line.colour; ctx.lineWidth = 2;
  ctx.setLineDash(line.dashed ? [6, 5] : []);
  ctx.beginPath(); ctx.moveTo(from.x, from.y); ctx.lineTo(back.x, back.y); ctx.stroke(); ctx.setLineDash([]);
  ctx.beginPath(); ctx.moveTo(tip.x, tip.y); ctx.lineTo(back.x - uy * Z.arrowHalf, back.y + ux * Z.arrowHalf); ctx.lineTo(back.x + uy * Z.arrowHalf, back.y - ux * Z.arrowHalf); ctx.fill();
  if (said <= 0) return;
  ctx.globalAlpha = alpha * said;
  wordsOf(line, at, along).forEach(function (row, i) {
    ctx.fillStyle = look.paper; ctx.fillRect(row.left, row.top, row.right - row.left, row.bottom - row.top);
    ctx.fillStyle = i ? look.muted : line.colour; ctx.fillText(row.text, row.x, row.y + 1);
  });
}
function drawPill(slug, at, shown, scale) {
  if (shown <= 0) return;
  var pill = pills[slug];
  ctx.save(); ctx.translate(at.x, at.y); ctx.scale(scale, scale); ctx.globalAlpha = shown;
  ctx.beginPath(); ctx.roundRect(-pill.w / 2, -pill.h / 2, pill.w, pill.h, Z.pill / 2);
  ctx.fillStyle = look.pill; ctx.fill(); ctx.lineWidth = 1; ctx.strokeStyle = look.rule; ctx.stroke();
  ctx.fillStyle = look.ink; ctx.font = pill.size + 'px ' + UI;
  pill.rows.forEach(function (row, i) { ctx.fillText(row, 0, (i - (pill.rows.length - 1) / 2) * Z.line + 1); });
  ctx.restore();
}

function stateAt(t) {
  var i = film.steps.length - 1;
  while (i && t < T.clocks[i].at) i--;
  var now = t - T.clocks[i].at, was = i ? film.steps[i - 1] : null, gone = i ? glide(part(now, 0, M.slide)) : 1;
  var from = views[i ? i - 1 : 0], to = views[i], view = { x: lerp(from.x, to.x, gone), y: lerp(from.y, to.y, gone), k: lerp(from.k, to.k, gone) };
  return { i: i, now: now, was: was, gone: gone, view: view };
}
function drawTies(t) {
  var s = stateAt(t), step = film.steps[s.i], clock = T.clocks[s.i], old = s.was ? s.was.place : {}, at = {};
  ctx.setTransform(K * s.view.k, 0, 0, K * s.view.k, K * s.view.x, K * s.view.y);
  ctx.direction = 'rtl'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  Object.keys(old).forEach(function (slug) { at[slug] = old[slug]; });
  Object.keys(step.place).forEach(function (slug) {
    var to = step.place[slug], from = old[slug] || to;
    at[slug] = { x: lerp(from.x, to.x, s.gone), y: lerp(from.y, to.y, s.gone) };
  });
  var left = 1 - part(s.now, 0, H.leave), stays = {}, sat = {};
  step.lines.forEach(function (line) { stays[line.pair] = true; });
  if (s.was) s.was.lines.forEach(function (line) { sat[line.pair] = line.along; if (!stays[line.pair]) drawLine(line, at, 1, 1, left, line.along); });
  step.lines.forEach(function (line) {
    var from = clock.draws[line.pair];
    drawLine(line, at, from === undefined ? 1 : settle(part(s.now, from, M.drawing)), from === undefined ? 1 : part(s.now, from + M.drawing * 0.45, M.named), 1, from === undefined ? lerp(sat[line.pair], line.along, s.gone) : line.along);
  });
  Object.keys(old).forEach(function (slug) { if (!step.place[slug]) drawPill(slug, at[slug], left, 1); });
  Object.keys(step.place).forEach(function (slug) {
    var from = clock.pops[slug], come = from === undefined ? 1 : part(s.now, from, M.joining);
    drawPill(slug, at[slug], come, lerp(M.small, 1, settle(come)));
  });
}
function draw(t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.fillStyle = look.paper; ctx.fillRect(0, 0, F.width, F.height);
  var closing = glide(part(t, T.end, H.fade));
  if (closing < 1) {
    if (SAFE.picture) drawPicture(ctx, head, K, look);
    drawTies(t);
    ctx.setTransform(K, 0, 0, K, 0, 0);
    ctx.globalAlpha = part(t, T.clocks[T.clocks.length - 1].end - H.person / INPUT.speed, H.source);
    drawSource(ctx, source, LOW, SAFE.bottom - Z.foot / 2 + 4, look);
  }
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  if (closing > 0) outro(ctx, logo, { width: F.width, height: F.height, k: F.width / 390, alpha: closing, paper: look.paper, ink: look.ink, muted: look.muted, ui: UI });
}

function boxesAt(t) {
  var s = stateAt(t), step = film.steps[s.i], k = s.view.k;
  return Object.keys(step.place).map(function (slug) {
    var at = step.place[slug], pill = pills[slug], x = s.view.x + at.x * k, y = s.view.y + at.y * k;
    return { name: pill.rows.join(' '), left: x - pill.w / 2 * k, right: x + pill.w / 2 * k, top: y - pill.h / 2 * k, bottom: y + pill.h / 2 * k };
  });
}

var logo = new Image(); logo.src = look.logo;
record(canvas, INPUT.types, draw, function (go) {
  ready([logo, picture], [UI], function () {
    head = layHead(ctx, INPUT.head, UI, SAFE.picture);
    build();
    window.filmed = { speed: INPUT.speed, safe: SAFE, source: source, steps: T.clocks.map(function (clock) { return boxesAt(clock.end - 1); }), words: film.steps.map(function (step) { return step.lines.map(function (line) { return wordsOf(line, step.place, line.along); }); }), scales: views.map(function (view) { return view.k; }) };
    draw(0); go(T.total);
  });
});
`;
