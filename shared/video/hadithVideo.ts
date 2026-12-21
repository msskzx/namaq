import type { HadithFilm } from './hadithFilm';
import { PAUSE, PROGRESS, READY, RECORD, VIDEO_TYPES } from './recorder';

export type HadithLook = { paper: string; ink: string; muted: string; slots: readonly string[]; ui: string };

export const HADITH_FRAME = { width: 1080, height: 1920 };

const POINT = HADITH_FRAME.width / 405;

export const HADITH_SAFE = { left: 24 * POINT, right: HADITH_FRAME.width - 72 * POINT, top: 86 * POINT, bottom: 560 * POINT };

export const HADITH_LAYOUT = {
  textTop: 0.2 * HADITH_FRAME.height,
  stripTop: 0.125 * HADITH_FRAME.height,
  smallest: 0.062 * HADITH_FRAME.width,
  largest: 0.1 * HADITH_FRAME.width,
  line: 1.75,
  gap: 0.6,
  pad: { x: 0.6, y: 0.35 },
  radius: 0.6,
  border: 4,
  title: 0.12 * HADITH_FRAME.width,
  titleSmallest: 0.08 * HADITH_FRAME.width,
  source: 0.06 * HADITH_FRAME.width,
  coverName: 0.07 * HADITH_FRAME.width,
  stripName: 0.042 * HADITH_FRAME.width,
};

export const HADITH_MOTION = {
  coverHold: 900,
  shrink: 500,
  lead: 100,
  pageWord: 150,
  word: { step: 140, fade: 120, punch: 300, from: 1.6 },
  bubble: { pop: 280, fade: 150, from: 0.6, words: 200 },
  turnPause: 350,
  pageHold: 1300,
  swipe: 450,
  chips: 450,
};

const STILL_MOTION = { ...HADITH_MOTION, shrink: 1, word: { ...HADITH_MOTION.word, fade: 1, punch: 1 }, bubble: { ...HADITH_MOTION.bubble, pop: 1, fade: 1 }, swipe: 1, chips: 1 };

export type HadithVideoInput = { film: HadithFilm; look: HadithLook; speed: number; types?: string[]; live?: boolean; still?: boolean };

export function hadithVideoPage(input: HadithVideoInput) {
  const data = { film: input.film, look: input.look, speed: input.speed, types: input.types ?? VIDEO_TYPES, frame: HADITH_FRAME, safe: HADITH_SAFE, layout: HADITH_LAYOUT, motion: input.still ? STILL_MOTION : HADITH_MOTION, live: !!input.live, still: !!input.still };
  return (fontFace = '') => `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<style>${fontFace}html,body{margin:0;height:100%;background:${input.look.paper};overflow:hidden}canvas{display:block;height:100%;width:auto;margin:0 auto;max-width:100%;object-fit:contain}</style></head>
<body><canvas width="${HADITH_FRAME.width}" height="${HADITH_FRAME.height}"></canvas><script>
var INPUT = ${JSON.stringify(data).replace(/</g, '\\u003c')};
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
var W = S.right - S.left, region = S.bottom - L.textTop;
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

function blockBox(block, size) {
  var lh = size * L.line;
  if (block.kind === 'narration') { var lines = wrap(block.words, size, W, block.opened); return { block: block, lines: lines, height: lines.length * lh }; }
  var lead = block.lead.length ? wrap(block.lead, size, W) : [];
  var padX = size * L.pad.x, padY = size * L.pad.y;
  var inner = wrap(block.words, size, W - 2 * padX, block.opened);
  var wide = Math.max.apply(null, inner.map(function (l) { return l.width; }));
  var bubble = { width: wide + 2 * padX, height: inner.length * lh + 2 * padY };
  return { block: block, lead: lead, lines: inner, bubble: bubble, height: lead.length * lh + (lead.length ? size * L.gap * 0.4 : 0) + bubble.height };
}

function pageHeight(blocks, size) {
  return blocks.reduce(function (sum, block, i) { return sum + blockBox(block, size).height + (i ? size * L.gap : 0); }, 0);
}

function piece(block, words, i, opened) {
  var one = Object.assign({}, block, { words: words, opened: opened });
  if (i) { delete one.tail; if (one.kind === 'turn') one.lead = []; }
  return one;
}

function piecesOf(block) {
  var size = L.smallest;
  if (blockBox(block, size).height <= region) return [block];
  var width = block.kind === 'narration' ? W : W - 2 * size * L.pad.x;
  var lines = wrap(block.words, size, width).map(function (line) { return line.words.map(function (w) { return w.text; }); });
  var before = function (at) { return [].concat.apply([], lines.slice(0, at)).reduce(function (sum, word) { return sum + quotes(word); }, 0); };
  for (var n = 2; n <= lines.length; n++) {
    var per = Math.ceil(lines.length / n), pieces = [];
    for (var at = 0; at < lines.length; at += per) pieces.push(piece(block, [].concat.apply([], lines.slice(at, at + per)), pieces.length, before(at)));
    if (pieces.every(function (one) { return blockBox(one, size).height <= region; })) return pieces;
  }
  return lines.map(function (words, i) { return piece(block, words, i, before(i)); });
}

function pack() {
  var pages = [], current = [];
  [].concat.apply([], film.blocks.map(piecesOf)).forEach(function (block) {
    if (current.length && (block.tail || pageHeight(current.concat([block]), L.smallest) > region)) { pages.push(current); current = []; }
    current.push(block);
  });
  if (current.length) pages.push(current);
  return pages.map(function (blocks) {
    var size = L.largest;
    while (size > 12 && pageHeight(blocks, size) > region) size -= 1;
    return place(blocks, size);
  });
}

function place(blocks, size) {
  var lh = size * L.line, y = L.textTop + (region - pageHeight(blocks, size)) / 2, words = [], bubbles = [];
  function setLine(line, right, top, colour) {
    var x = right, space = measure(' ', size);
    line.words.forEach(function (word) { words.push({ text: word.text, x: x, width: word.width, y: top + lh / 2, size: size, colour: colour }); x -= word.width + space; });
  }
  var firsts = [];
  blocks.forEach(function (block, i) {
    if (i) y += size * L.gap;
    firsts.push(words.length);
    var box = blockBox(block, size);
    if (block.kind === 'narration') { box.lines.forEach(function (line) { setLine(line, S.right, y, look.muted); y += lh; }); return; }
    box.lead.forEach(function (line) { setLine(line, block.start ? S.right : S.left + line.width, y, look.muted); y += lh; });
    if (box.lead.length) y += size * L.gap * 0.4;
    var padX = size * L.pad.x, padY = size * L.pad.y;
    var right = block.start ? S.right : S.left + box.bubble.width;
    var bubble = { x: right - box.bubble.width, y: y, width: box.bubble.width, height: box.bubble.height, who: block.who, colour: colourOf(block.who), start: block.start, first: words.length, size: size };
    var top = y + padY;
    box.lines.forEach(function (line) { setLine(line, right - padX, top, look.ink); top += lh; });
    bubble.last = words.length;
    bubbles.push(bubble);
    y += box.bubble.height;
  });
  var speakers = blocks.filter(function (b) { return b.kind === 'turn'; }).map(function (b) { return b.who; });
  return { words: words, bubbles: bubbles, firsts: firsts, speakers: film.cast.map(function (c) { return c.who; }).filter(function (s) { return speakers.indexOf(s) >= 0; }) };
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
  var room = S.bottom - top, best = { size: 0, columns: 1 };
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

var pages, starts = [], wordAt = [], bubbleAt = [], total = 0, cover = { title: { size: 0, lines: [] }, chips: {} }, strips = [];
var coverHold = M.coverHold / speed;

function schedule() {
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

function titleLines(text, size, width) {
  font(size, true);
  var space = ctx.measureText(' ').width, lines = [], line = '', used = 0;
  text.split(/\s+/).forEach(function (word) {
    var w = ctx.measureText(word).width;
    if (line && used + space + w > width) { lines.push(line); line = ''; used = 0; }
    line = line ? line + ' ' + word : word; used += (used ? space : 0) + w;
  });
  if (line) lines.push(line);
  return lines;
}

function fitTitle() {
  var size = L.title;
  while (size > L.titleSmallest && titleLines(film.title, size, W).length > 1) size -= 1;
  if (titleLines(film.title, size, W).length > 1) size = L.title;
  var lines = titleLines(film.title, size, W), width = W;
  while (lines.length > 1 && titleLines(film.title, size, width - 8).length === lines.length) { width -= 8; lines = titleLines(film.title, size, width); }
  return { size: size, lines: lines };
}

function layCover() {
  var title = fitTitle(), y = S.top;
  cover.title = { size: title.size, lines: title.lines.map(function (text) { var top = y; y += title.size * 1.25; return { text: text, y: top }; }) };
  cover.source = y + L.source * 0.2; y += L.source * 1.5;
  cover.rule = y + L.coverName * 0.5; y += L.coverName * 1.2;
  var cast = chipRow(film.cast.map(function (c) { return c.who; }), L.coverName, y, true);
  var shift = Math.max(0, (S.bottom - cast.bottom) / 2);
  cover.title.lines.forEach(function (l) { l.y += shift; });
  cover.source += shift; cover.rule += shift;
  Object.keys(cast.chips).forEach(function (who) { cast.chips[who].y += shift; });
  cover.chips = cast.chips;
}

function drawWords(page, p, t, dx) {
  page.bubbles.forEach(function (b, i) {
    var at = t - bubbleAt[p][i];
    if (at < 0) return;
    var grow = back(at / M.bubble.pop, 2.2), scale = lerp(M.bubble.from, 1, grow);
    ctx.save(); ctx.globalAlpha = clamp(at / M.bubble.fade);
    var ox = (b.start ? b.x + b.width : b.x) + dx, oy = b.y;
    ctx.translate(ox, oy); ctx.scale(scale, scale); ctx.translate(-ox, -oy);
    var r = b.size * L.radius, small = b.size * 0.15;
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
    var scale = lerp(M.word.from, 1, back(at / M.word.punch, 1.7)), cx = w.x - w.width / 2 + dx;
    ctx.save(); ctx.globalAlpha = clamp(at / M.word.fade);
    ctx.translate(cx, w.y); ctx.scale(scale, scale);
    font(w.size); ctx.fillStyle = w.colour; ctx.fillText(w.text, w.width / 2, 0);
    ctx.restore();
  });
}

function drawHead(t) {
  var shrink = ease((t - coverHold) / M.shrink), fade = 1 - shrink;
  if (fade > 0) {
    ctx.save(); ctx.globalAlpha = fade; ctx.direction = 'rtl'; ctx.textAlign = 'right'; ctx.textBaseline = 'top';
    font(cover.title.size, true); ctx.fillStyle = look.ink;
    cover.title.lines.forEach(function (l) { ctx.fillText(l.text, S.right, l.y); });
    font(L.source); ctx.fillStyle = look.muted; ctx.fillText(film.source, S.right, cover.source);
    ctx.fillRect(S.right - W * 0.18, cover.rule, W * 0.18, L.border / 2);
    ctx.restore();
  }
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
  drawHead(t);
}

`;

const START = String.raw`
var holder = { complete: true };
(INPUT.live ? play : function (draw, when) { record(canvas, INPUT.types, draw, when); })(draw, function (go) { ready(holder, [look.ui], function () { schedule(); draw(0); go(total); }); });
`;

const PLAY = String.raw`
function stops() {
  var all = [];
  pages.forEach(function (page, p) {
    all.push(starts[p]);
    page.firsts.forEach(function (i) { if (wordAt[p][i] !== undefined) all.push(wordAt[p][i]); });
    bubbleAt[p].forEach(function (t) { all.push(t); });
  });
  return all.sort(function (a, b) { return a - b; });
}
function seek(to) { var now = performance.now(); start = now - Math.max(0, Math.min(to, total)); if (pausedAt) pausedAt = now; }
function play(draw, when) {
  var page = -1, ended = false;
  function frame() {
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
    var t = Math.min((pausedAt || performance.now()) - start, total);
    if (data.type === 'restart') { seek(0); go(); }
    if (data.type === 'page' && typeof data.at === 'number' && starts[data.at] !== undefined) seek(starts[data.at] + (data.at ? M.swipe : 0));
    if (data.type === 'next') { var later = stops().filter(function (s) { return s > t + 60; })[0]; seek(later === undefined ? total : later); }
  }
  window.addEventListener('message', steer); document.addEventListener('message', steer);
  when(function (length) { total = length; start = performance.now(); started(); requestAnimationFrame(frame); });
}
`;

export type StudioMessage = { type: 'progress'; at: number; total: number } | { type: 'page'; at: number; count: number } | { type: 'done' };

export function readStudioMessage(text: string): StudioMessage | null {
  let parsed: unknown;
  try { parsed = JSON.parse(text); } catch { return null; }
  if (!parsed || typeof parsed !== 'object') return null;
  const { type, at, total, count } = parsed as { type?: unknown; at?: unknown; total?: unknown; count?: unknown };
  if (type === 'done') return { type };
  if (type === 'progress' && typeof at === 'number' && typeof total === 'number' && total > 0) return { type, at: Math.min(at, total), total };
  if (type === 'page' && typeof at === 'number' && typeof count === 'number' && count > 0 && at >= 0 && at < count) return { type, at, count };
  return null;
}
