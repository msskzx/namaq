import { FILM_SAFE, HEAD, pictureScript, type FilmHead, type HeadLook } from './filmHead';
import { QUIZ_FRAME, QUIZ_POINTS } from './frame';
import { isFilmParts, type FilmParts } from './filmBar';
import type { HadithFilm } from './hadithFilm';
import { PAUSE, PROGRESS, READY, RECORD, VIDEO_TYPES } from './recorder';

export type HadithLook = HeadLook & { paper: string; ink: string; muted: string; slots: readonly string[]; ui: string };

export const HADITH_FRAME = QUIZ_FRAME;

const POINT = HADITH_FRAME.width / QUIZ_POINTS.width;
const { beside } = FILM_SAFE;

export const HADITH_SAFE = { left: beside.left * POINT, right: beside.right * POINT, top: FILM_SAFE.top * POINT, bottom: FILM_SAFE.bottom * POINT };

const PAGE_EDGE = 16;

const PLAYER_TALL = 480;
const LARGEST = 1.25;

const player = (width: number, height: number) => ({ frame: { width, height }, safe: { left: PAGE_EDGE * POINT, right: width - PAGE_EDGE * POINT, top: 0, bottom: height } });

export const HADITH_PLAYER = player(HADITH_FRAME.width, PLAYER_TALL * POINT);

export function fittedPlayer({ width, height }: { width: number; height: number }) {
  const zoom = Math.min(LARGEST, width / QUIZ_POINTS.width, height / PLAYER_TALL);
  return player(Math.round((width / zoom) * POINT), Math.round((height / zoom) * POINT));
}

export const HADITH_LAYOUT = {
  point: POINT,
  strip: 34 * POINT,
  source: 32 * POINT,
  size: 26 * POINT,
  line: 1.75,
  gap: 0.45,
  edge: 14 * POINT,
  padY: 4 * POINT,
  radius: 14 * POINT,
  tip: 4 * POINT,
  border: 3 * POINT,
  coverName: 28 * POINT,
  stripName: 17 * POINT,
};

export const HADITH_MOTION = {
  coverHold: 900,
  shrink: 500,
  lead: 100,
  pageWord: 150,
  word: { step: 140, fade: 400 },
  bubble: { fade: 400, words: 200 },
  rise: 6 * POINT,
  turnPause: 350,
  pageHold: 1300,
  swipe: 450,
  chips: 450,
};

const STILL_MOTION = { ...HADITH_MOTION, shrink: 1, word: { ...HADITH_MOTION.word, fade: 1 }, bubble: { ...HADITH_MOTION.bubble, fade: 1 }, swipe: 1, chips: 1 };

export type HadithVideoInput = { film: HadithFilm; look: HadithLook; speed: number; types?: string[]; live?: { width: number; height: number }; still?: boolean };

export function hadithVideoPage(input: HadithVideoInput) {
  const head: FilmHead | null = input.live ? null : { title: input.film.title, sub: input.film.source };
  const { frame, safe } = input.live ? fittedPlayer(input.live) : { frame: HADITH_FRAME, safe: HADITH_SAFE };
  const data = { film: input.film, head, look: input.look, speed: input.speed, types: input.types ?? VIDEO_TYPES, frame, safe, layout: input.live ? { ...HADITH_LAYOUT, source: 0 } : HADITH_LAYOUT, motion: input.still ? STILL_MOTION : HADITH_MOTION, live: !!input.live, still: !!input.still };
  return (fontFace = '', picture = '') => `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<style>${fontFace}html,body{margin:0;height:100%;background:${input.look.paper};overflow:hidden}canvas{display:block;height:100%;width:auto;margin:0 auto;max-width:100%;object-fit:contain}</style></head>
<body><canvas width="${frame.width}" height="${frame.height}"></canvas><script>
var INPUT = ${JSON.stringify(data).replace(/</g, '\\u003c')};
${pictureScript(picture)}
${HEAD}
${READY}
${PROGRESS}
${RECORD}
${FILM}
${PAUSE}
${input.live ? PLAY : ''}
${START}
</script></body></html>`;
}

const FILM = String.raw`
var film = INPUT.film, look = INPUT.look, F = INPUT.frame, S = INPUT.safe, L = INPUT.layout, M = INPUT.motion, speed = INPUT.speed;
var canvas = document.querySelector('canvas');
var ctx = canvas.getContext('2d');
var W = S.right - S.left, head = null, region = 0, SIZE = L.size;
var clamp = function (v) { return Math.max(0, Math.min(1, v)); };
var ease = function (v) { v = clamp(v); return v < 0.5 ? 4 * v * v * v : 1 - Math.pow(-2 * v + 2, 3) / 2; };
var back = function (v, s) { v = clamp(v) - 1; return 1 + (s + 1) * v * v * v + s * v * v; };
var lerp = function (a, b, v) { return a + (b - a) * v; };
var colourOf = function (who) { var one = film.cast.filter(function (c) { return c.who === who; })[0]; return look.slots[one ? one.slot % look.slots.length : 0]; };
var GLUED = /^ﷺ/, CLOSING = /^["».),،؛:!?؟…]+$/;
var quotes = function (word) { return (word.match(/"/g) || []).length; };
function font(size, bold) { ctx.font = (bold ? 'bold ' : '') + size + 'px ' + look.ui; }
function measure(word, size) { font(size); return ctx.measureText(word).width; }

function wrap(words, size, width, opened) {
  var space = measure(' ', size), lines = [], line = [], used = 0, open = (opened || 0) % 2;
  words.forEach(function (word) {
    var w = measure(word, size), carried = [];
    var glued = GLUED.test(word) || (CLOSING.test(word) && (!quotes(word) || open === 1));
    open = (open + quotes(word)) % 2;
    if (line.length && used + space + w > width) {
      if (glued && line.length > 1) { carried = line.splice(-1); used -= space + carried[0].width; }
      lines.push({ words: line, width: used }); line = carried; used = carried.length ? carried[0].width : 0;
    }
    line.push({ text: word, width: w }); used += (line.length > 1 ? space : 0) + w;
  });
  if (line.length) lines.push({ words: line, width: used });
  return lines;
}

function blockBox(block) {
  var lh = SIZE * L.line;
  if (block.kind === 'narration') { var lines = wrap(block.words, SIZE, W, block.opened); return { block: block, lines: lines, height: lines.length * lh }; }
  var lead = block.lead.length ? wrap(block.lead, SIZE, W) : [];
  var inner = wrap(block.words, SIZE, W, block.opened);
  var wide = Math.max.apply(null, inner.map(function (l) { return l.width; }));
  var bubble = { width: wide + 2 * L.edge, height: inner.length * lh + 2 * L.padY };
  return { block: block, lead: lead, lines: inner, bubble: bubble, height: lead.length * lh + bubble.height };
}

function pageHeight(blocks) {
  return blocks.reduce(function (sum, block, i) { return sum + blockBox(block).height + (i ? SIZE * L.gap : 0); }, 0);
}

function piece(block, words, i, opened, from) {
  var one = Object.assign({}, block, { words: words, opened: opened });
  if (block.isnad) one.isnad = Math.max(0, block.isnad - from);
  if (i) { delete one.tail; if (one.kind === 'turn') one.lead = []; }
  return one;
}

function piecesOf(block) {
  if (blockBox(block).height <= region) return [block];
  var lines = wrap(block.words, SIZE, W).map(function (line) { return line.words.map(function (w) { return w.text; }); });
  var said = function (at) { return [].concat.apply([], lines.slice(0, at)); };
  var before = function (at) { return said(at).reduce(function (sum, word) { return sum + quotes(word); }, 0); };
  for (var n = 2; n <= lines.length; n++) {
    var per = Math.ceil(lines.length / n), pieces = [];
    for (var at = 0; at < lines.length; at += per) pieces.push(piece(block, [].concat.apply([], lines.slice(at, at + per)), pieces.length, before(at), said(at).length));
    if (pieces.every(function (one) { return blockBox(one).height <= region; })) return pieces;
  }
  return lines.map(function (words, i) { return piece(block, words, i, before(i), said(i).length); });
}

function pack() {
  var pages = [], current = [];
  [].concat.apply([], film.blocks.map(piecesOf)).forEach(function (block) {
    if (current.length && (block.tail || pageHeight(current.concat([block])) > region)) { pages.push(current); current = []; }
    current.push(block);
  });
  if (current.length) pages.push(current);
  return pages.map(place);
}

function place(blocks) {
  var lh = SIZE * L.line, y = L.textTop, words = [], bubbles = [];
  function setLine(line, right, top, isnad) {
    var x = right, space = measure(' ', SIZE);
    line.words.forEach(function (word, i) { words.push({ text: word.text, x: x, width: word.width, y: top + lh / 2, size: SIZE, colour: i < isnad ? look.muted : look.ink }); x -= word.width + space; });
  }
  blocks.forEach(function (block, i) {
    if (i) y += SIZE * L.gap;
    var box = blockBox(block);
    if (block.kind === 'narration') {
      var isnad = block.isnad || 0;
      box.lines.forEach(function (line) { setLine(line, S.right, y, isnad); isnad -= line.words.length; y += lh; });
      return;
    }
    box.lead.forEach(function (line) { setLine(line, block.start ? S.right : S.left + line.width, y, 0); y += lh; });
    var right = block.start ? S.right + L.edge : S.left - L.edge + box.bubble.width;
    var bubble = { x: right - box.bubble.width, y: y, width: box.bubble.width, height: box.bubble.height, who: block.who, colour: colourOf(block.who), start: block.start, first: words.length };
    var top = y + L.padY;
    box.lines.forEach(function (line) { setLine(line, right - L.edge, top, 0); top += lh; });
    bubble.last = words.length;
    bubbles.push(bubble);
    y += box.bubble.height;
  });
  var speakers = blocks.filter(function (b) { return b.kind === 'turn'; }).map(function (b) { return b.who; });
  return { words: words, bubbles: bubbles, speakers: film.cast.map(function (c) { return c.who; }).filter(function (s) { return speakers.indexOf(s) >= 0; }) };
}

function chipWidth(c, size) { font(size); return size * 0.94 + ctx.measureText(c.label).width; }

function chipRow(speakers, size, top, column) {
  var shown = film.cast.filter(function (c) { return speakers.indexOf(c.who) >= 0; });
  return column ? chipColumns(shown, size, top) : chipLines(shown, size, top);
}

function chipLines(shown, size, top) {
  for (;;) {
    var x = S.right, y = top, row = {};
    shown.forEach(function (c) {
      var w = chipWidth(c, size);
      if (x < S.right && x - w < S.left) { x = S.right; y += size * 1.5; }
      row[c.who] = { x: x, y: y, size: size };
      x -= w + size * 0.8;
    });
    if (y + size * 1.5 <= L.textTop || size <= 12) return { chips: row, bottom: y + size * 1.5 };
    size -= 1;
  }
}

function chipColumns(shown, size, top) {
  var room = S.bottom - L.source - top, best = { size: 0, columns: 1 };
  for (var k = 1; k <= 4; k++) {
    var rows = Math.ceil(shown.length / k), fit = Math.min(size, room / (rows * 1.6));
    shown.forEach(function (c) { fit = Math.min(fit, (W / k - size * 0.8) * size / chipWidth(c, size)); });
    if (fit > best.size) best = { size: fit, columns: k };
  }
  var per = Math.ceil(shown.length / best.columns), row = {};
  shown.forEach(function (c, i) { row[c.who] = { x: S.right - Math.floor(i / per) * (W / best.columns), y: top + (i % per) * best.size * 1.6, size: best.size }; });
  return { chips: row, bottom: top + per * best.size * 1.6 };
}

function drawChip(c, at, alpha, scale) {
  if (alpha <= 0) return;
  var size = at.size, dot = size * 0.32, gap = size * 0.3;
  ctx.save(); ctx.globalAlpha = alpha;
  ctx.translate(at.x, at.y + size * 0.75); ctx.scale(scale, scale);
  ctx.fillStyle = look.slots[c.slot % look.slots.length];
  ctx.beginPath(); ctx.arc(-dot, 0, dot, 0, Math.PI * 2); ctx.fill();
  font(size); ctx.fillStyle = look.ink; ctx.direction = 'rtl'; ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
  ctx.fillText(c.label, -2 * dot - gap, 0);
  ctx.restore();
}

var pages, starts = [], wordAt = [], bubbleAt = [], total = 0, cover = { chips: {} }, strips = [];
var coverHold = M.coverHold / speed;

function schedule() {
  head = INPUT.head && layHead(ctx, INPUT.head, look.ui);
  L.stripTop = head ? head.bottom * L.point : L.padY; L.textTop = L.stripTop + L.strip; region = S.bottom - L.source - L.textTop;
  pages = pack();
  var t = coverHold + M.shrink + M.lead / speed;
  pages.forEach(function (page, p) {
    if (p) t += M.swipe;
    starts.push(p ? t - M.swipe : 0);
    var times = [], pops = [], last = null, nextBubble = 0;
    if (p) t += M.pageWord / speed;
    page.words.forEach(function (word, i) {
      var bubble = page.bubbles[nextBubble];
      if (bubble && i === bubble.first) {
        var who = bubble.who;
        if (last !== null && last !== who) t += M.turnPause / speed;
        last = who; pops.push(t); t += M.bubble.words / speed; nextBubble++;
      }
      times.push(t); t += M.word.step / speed;
    });
    while (pops.length < page.bubbles.length) pops.push(t);
    if (INPUT.still) { var shown = Math.min.apply(null, times.concat(pops, [t])); times = times.map(function () { return shown; }); pops = pops.map(function () { return shown; }); }
    wordAt.push(times); bubbleAt.push(pops);
    t += M.pageHold / speed;
  });
  total = t;
  layCover();
  strips = pages.map(function (page) { return chipRow(page.speakers, L.stripName, L.stripTop, false).chips; });
}

function layCover() {
  cover.chips = chipRow(film.cast.map(function (c) { return c.who; }), L.coverName, L.stripTop, true).chips;
}

function settle(v) { return 1 - Math.pow(1 - clamp(v), 3); }

function drawWords(page, p, t, dx) {
  page.bubbles.forEach(function (b, i) {
    var at = t - bubbleAt[p][i];
    if (at < 0) return;
    var shown = settle(at / M.bubble.fade);
    ctx.save(); ctx.globalAlpha *= shown; ctx.translate(0, (1 - shown) * M.rise);
    var r = L.radius, small = L.tip;
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(b.x + dx, b.y, b.width, b.height, b.start ? [r, r, small, r] : [r, r, r, small]); else ctx.rect(b.x + dx, b.y, b.width, b.height);
    ctx.fillStyle = look.paper; ctx.fill();
    ctx.lineWidth = L.border; ctx.strokeStyle = b.colour; ctx.stroke();
    ctx.restore();
  });
  ctx.direction = 'rtl'; ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
  page.words.forEach(function (w, i) {
    var at = t - wordAt[p][i];
    if (at < 0) return;
    var shown = settle(at / M.word.fade);
    ctx.save(); ctx.globalAlpha *= shown;
    font(w.size); ctx.fillStyle = w.colour; ctx.fillText(w.text, w.x + dx, w.y + (1 - shown) * M.rise);
    ctx.restore();
  });
}

function drawHead(t) {
  var shrink = ease((t - coverHold) / M.shrink), fade = 1 - shrink;
  var p = current(t), swap = p > 0 ? ease((t - starts[p]) / M.chips) : 1;
  film.cast.forEach(function (c) {
    if (t < coverHold + M.shrink) {
      var from = cover.chips[c.who], to = strips[0][c.who];
      if (to) drawChip(c, { x: lerp(from.x, to.x, shrink), y: lerp(from.y, to.y, shrink), size: lerp(from.size, to.size, shrink) }, 1, 1);
      else drawChip(c, from, fade, lerp(0.6, 1, fade));
      return;
    }
    var now = strips[p][c.who], before = p > 0 ? strips[p - 1][c.who] : now;
    if (now && before) drawChip(c, { x: lerp(before.x, now.x, swap), y: lerp(before.y, now.y, swap), size: now.size }, 1, 1);
    else if (now) drawChip(c, now, swap, back(swap, 1.7) * 0.4 + 0.6);
    else if (before) drawChip(c, before, 1 - swap, lerp(1, 0.6, swap));
  });
}

function current(t) { var p = 0; while (p + 1 < starts.length && t >= starts[p + 1]) p++; return p; }

function draw(t) {
  ctx.globalAlpha = 1; ctx.fillStyle = look.paper; ctx.fillRect(0, 0, F.width, F.height);
  var p = current(t);
  if (p > 0 && t < starts[p] + M.swipe) {
    var v = ease((t - starts[p]) / M.swipe);
    ctx.save(); ctx.globalAlpha = 1 - 0.7 * v; drawWords(pages[p - 1], p - 1, t, v * F.width * 1.1); ctx.restore();
    drawWords(pages[p], p, t, (v - 1) * F.width * 1.1);
  } else drawWords(pages[p], p, t, 0);
  if (head) {
    drawPicture(ctx, head, L.point, look);
    ctx.save(); ctx.scale(L.point, L.point); drawSource(ctx, film.source, { left: S.left / L.point, right: S.right / L.point }, (S.bottom - L.source / 2) / L.point, look); ctx.restore();
  }
  drawHead(t);
}

`;

const START = String.raw`
(INPUT.live ? play : function (draw, when) { record(canvas, INPUT.types, draw, when); })(draw, function (go) { ready(picture, [look.ui], function () { schedule(); draw(0); go(total); }); });
`;

const PLAY = String.raw`
var pace = 1, LONGEST_STEP = 100;
function seek(to) { var now = performance.now(); start = now - Math.max(0, Math.min(to, total)); if (pausedAt) pausedAt = now; }
function play(draw, when) {
  var page = -1, ended = false, last = 0;
  function frame() {
    var now = performance.now();
    if (!pausedAt) start -= Math.min(now - last, LONGEST_STEP) * (pace - 1);
    last = now;
    var t = Math.min((pausedAt || performance.now()) - start, total), p = current(t);
    draw(t);
    progress(t, total);
    if (p !== page) { page = p; send({ type: 'page', at: p, count: pages.length }); }
    if (t >= total && !ended) { ended = true; hold(); send({ type: 'done' }); }
    if (t < total) ended = false;
    requestAnimationFrame(frame);
  }
  function steer(event) {
    var data; try { data = JSON.parse(event.data); } catch (e) { return; }
    if (data.type === 'restart') { seek(0); go(); }
    if (data.type === 'seek' && typeof data.at === 'number') seek(data.at * 1000);
    if (data.type === 'pace' && data.rate > 0) pace = data.rate;
  }
  window.addEventListener('message', steer); document.addEventListener('message', steer);
  when(function (length) { total = length; start = last = performance.now(); send({ type: 'parts', starts: starts.map(function (s) { return s / 1000; }), total: total / 1000 }); started(); requestAnimationFrame(frame); });
}
`;

export type StudioMessage = { type: 'progress'; at: number; total: number } | { type: 'page'; at: number; count: number } | ({ type: 'parts' } & FilmParts) | { type: 'done' };

export function readStudioMessage(text: string): StudioMessage | null {
  let parsed: unknown;
  try { parsed = JSON.parse(text); } catch { return null; }
  if (!parsed || typeof parsed !== 'object') return null;
  const { type, at, total, count } = parsed as { type?: unknown; at?: unknown; total?: unknown; count?: unknown };
  if (type === 'done') return { type };
  if (type === 'parts' && isFilmParts(parsed)) return { type, starts: parsed.starts, total: parsed.total };
  if (type === 'progress' && typeof at === 'number' && typeof total === 'number' && total > 0) return { type, at: Math.min(at, total), total };
  if (type === 'page' && typeof at === 'number' && typeof count === 'number' && count > 0 && at >= 0 && at < count) return { type, at, count };
  return null;
}
