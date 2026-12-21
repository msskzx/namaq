import { pairs, QUIZ_SAFE, QUIZ_SIZES, type QuizFilm } from './quizFilm';
import { BAND_RUNS } from '../quran/quranText/bands';
import { OUTRO, PAUSE, PROGRESS, READY, RECORD } from './recorder';

export type QuizLook = { paper: string; card: string; ink: string; muted: string; rule: string; quote: string; accent: string; right: string; onRight: string; band: string; ui: string; quran: string; logo: string };

export const QUIZ_FRAME = { width: 1080, height: 1920 };

export const QUIZ_POINTS = { width: 405, height: 720 };

export const QUIZ_PHASES = [
  { id: 'lead', ms: 300 },
  { id: 'card', ms: 450 },
  { id: 'study', ms: 1500, paced: true },
  { id: 'choices', ms: 800 },
  { id: 'think', ms: 2800, paced: true },
  { id: 'reveal', ms: 600 },
  { id: 'hold', ms: 600, paced: true },
  { id: 'expand', ms: 1300 },
  { id: 'band', ms: 600 },
  { id: 'read', ms: 3600, paced: true },
  { id: 'outro', ms: 1500 },
] as const;

export const QUIZ_READ = { least: 1500, perWord: 250, most: 3600 };
export const QUIZ_STUDY = { least: 800, perWord: 120, most: 5000 };
export const QUIZ_FADE = 400;
export const QUIZ_TYPES = ['video/mp4;codecs=avc1,mp4a.40.2', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm'];
export const QUIZ_SOUND = { notes: [660, 880], apart: 0.12, decay: 5, gain: 0.22, after: 200, bed: { gain: 0.32, pitch: 380, width: 0.6, swell: 2.4, fade: 0.6, sand: { gain: 0.045, pitch: 2700, width: 1 } } };

export function readWords(film: QuizFilm) {
  return film.choices[film.right].filter(word => !word.br).length * (film.order ? film.choices.length : 1);
}

export function studyWords(film: QuizFilm) {
  return film.body.filter(word => !word.br).length;
}

export function quizTimeline(speed = 1, words?: number, study?: number) {
  let at = 0;
  const phases = {} as Record<(typeof QUIZ_PHASES)[number]['id'], { start: number; end: number; ms: number }>;
  for (const phase of QUIZ_PHASES) {
    const base = phase.id === 'read' && words !== undefined ? Math.min(QUIZ_READ.most, QUIZ_READ.least + QUIZ_READ.perWord * words)
      : (phase.id === 'study' || phase.id === 'card') && study === 0 ? 0
        : phase.id === 'study' && study !== undefined ? Math.min(QUIZ_STUDY.most, QUIZ_STUDY.least + QUIZ_STUDY.perWord * study) : phase.ms;
    const ms = 'paced' in phase ? base / speed : base;
    phases[phase.id] = { start: at, end: at + ms, ms };
    at += ms;
  }
  return { phases, total: at };
}

export type QuizVideoInput = { film: QuizFilm; look: QuizLook; speed: number; types?: string[] };

export function quizVideoPage(input: QuizVideoInput) {
  const data = { film: input.film, pairs: pairs(input.film), look: input.look, types: input.types ?? QUIZ_TYPES, sound: QUIZ_SOUND, frame: QUIZ_FRAME, points: QUIZ_POINTS, safe: QUIZ_SAFE, sizes: QUIZ_SIZES, timeline: quizTimeline(input.speed, readWords(input.film), studyWords(input.film)), fade: QUIZ_FADE, speed: input.speed };
  return (fontFace = '') => `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<style>${fontFace}html,body{margin:0;height:100%;background:${input.look.paper};overflow:hidden}canvas{display:block;height:100%;width:auto;margin:0 auto;max-width:100%;object-fit:contain}</style></head>
<body><canvas width="${QUIZ_FRAME.width}" height="${QUIZ_FRAME.height}"></canvas><script>
var INPUT = ${JSON.stringify(data).replace(/</g, '\\u003c')};
${READY}
${PROGRESS}
${RECORD}
${OUTRO}
${BAND_RUNS}
${FILM}
${PAUSE}
</script></body></html>`;
}

const FILM = String.raw`
var film = INPUT.film, look = INPUT.look, F = INPUT.frame, P = INPUT.points, SAFE = INPUT.safe, Z = INPUT.sizes, T = INPUT.timeline.phases;
var K = F.width / P.width, UI = look.ui, HAFS = look.quran;
var CX = (SAFE.left + SAFE.right) / 2, W = SAFE.right - SAFE.left, PAD = Z.pad, CHIP = Z.chip, LIST = Z.row, GAP = Z.gap;
var canvas = document.querySelector('canvas');
var ctx = canvas.getContext('2d');

var clamp = function (v) { return v < 0 ? 0 : v > 1 ? 1 : v; };
var lerp = function (a, b, p) { return a + (b - a) * p; };
var ease = {
  out: function (p) { return 1 - Math.pow(1 - p, 3); },
  inn: function (p) { return p * p * p; },
  inOut: function (p) { return p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2; }
};
function part(t, from, ms) { return ms <= 0 ? (t >= from ? 1 : 0) : clamp((t - from) / ms); }
function hex(c) { return [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)]; }
function toHex(v) { return '#' + v.map(function (n) { return ('0' + Math.round(n).toString(16)).slice(-2); }).join(''); }
function mix(a, b, p) { if (a === b || p <= 0) return a; if (p >= 1) return b; var x = hex(a), y = hex(b); return toHex(x.map(function (v, i) { return lerp(v, y[i], p); })); }

function fontOf(size, font, bold) { return (bold ? 'bold ' : '') + size + 'px ' + font; }
function measure(text, size, font, bold) { ctx.font = fontOf(size, font, bold); return ctx.measureText(text).width; }

function flow(tokens, size, width, lineHeight) {
  var lines = [], line = [], used = 0;
  tokens.forEach(function (tok) {
    if (tok.br) { if (line.length) lines.push({ items: line, width: used }); line = []; used = 0; return; }
    var font = tok.quran ? HAFS : UI, space = tok.tight || !line.length ? 0 : measure(' ', size, font);
    var w = tok.w != null ? tok.w : measure(tok.text, size, font, tok.bold);
    if (line.length && !tok.tight && used + space + w > width) { lines.push({ items: line, width: used }); line = []; used = 0; space = 0; }
    used += space + w; line.push({ tok: tok, w: w, space: space });
  });
  if (line.length) lines.push({ items: line, width: used });
  var out = {};
  lines.forEach(function (ln, row) {
    var x = CX + ln.width / 2, y = lineHeight * (row + 0.5);
    ln.items.forEach(function (it) {
      x -= it.space;
      out[it.tok.id] = { kind: 'text', text: it.tok.text, x: x - it.w / 2, y: y, w: it.w, size: size, font: it.tok.quran ? HAFS : UI, colour: it.tok.colour || look.ink, bold: it.tok.bold, row: row };
      x -= it.w;
    });
  });
  return { pieces: out, height: Math.max(1, lines.length) * lineHeight };
}

function stack(blocks) {
  var total = blocks.reduce(function (s, b) { return s + b; }, 0);
  var y = SAFE.top + (SAFE.bottom - SAFE.top - total) / 2;
  return { at: blocks.map(function (b) { var at = y; y += b; return at; }), total: total };
}

function textPiece(text, x, y, size, font, colour, bold) { return { kind: 'text', text: text, x: x, y: y, size: size, font: font || UI, colour: colour || look.ink, bold: bold, w: measure(text, size, font || UI, bold) }; }
function rect(x, y, w, h, r, fill, edge) { return { kind: 'rect', x: x + w / 2, y: y + h / 2, w: w, h: h, r: r, fill: fill || null, edge: edge || null }; }
function shiftInto(target, pieces, dy) { for (var k in pieces) { var p = Object.assign({}, pieces[k]); p.y += dy; target[k] = p; } }
function spanOf(S, ids, pad) {
  var b = { left: 1e9, right: -1e9, top: 1e9, bottom: -1e9 };
  ids.forEach(function (id) { var p = S[id]; b.left = Math.min(b.left, p.x - p.w / 2 - pad); b.right = Math.max(b.right, p.x + p.w / 2 + pad); b.top = Math.min(b.top, p.y - p.size * 0.78); b.bottom = Math.max(b.bottom, p.y + p.size * 0.78); });
  return b;
}
function rowsOf(S, ids) {
  var rows = {};
  ids.forEach(function (id) { var k = Math.round(S[id].y); (rows[k] = rows[k] || []).push(id); });
  return Object.keys(rows).sort(function (a, b) { return a - b; }).map(function (k) { return rows[k]; });
}
function markBands(S) {
  var n = 0;
  bandRuns(film.body.map(function (w) { return w.marked ? 'mark' : undefined; })).forEach(function (run) {
    if (!run.tone) return;
    var ids = [];
    for (var i = run.from; i < run.to; i++) if (!film.body[i].br) ids.push('w' + i);
    rowsOf(S, ids).forEach(function (row) {
      var b = spanOf(S, row, 3);
      S['mark' + n++] = Object.assign(rect(b.left, b.top, b.right - b.left, b.bottom - b.top, 6, look.band, null), { under: true });
    });
  });
}

var allQuran = film.body.length > 0 && film.body.every(function (w) { return w.quran || w.br; });
function tone(word) { return word.muted ? look.muted : word.quran && !allQuran ? look.quote : look.ink; }
function joined(words) { return words.map(function (w) { return w.text; }).join(' '); }
function labelFont(words) { return words.every(function (w) { return w.quran; }) ? HAFS : UI; }

function bodyTokens(withAnswer, boxW) {
  var out = [];
  film.body.forEach(function (word, i) {
    var tok = { id: 'w' + i, text: word.text, quran: word.quran, colour: tone(word), br: word.br };
    if (film.gap && i === film.gap.at) {
      if (!withAnswer) {
        if (film.gap.box) out.push({ id: 'gap', text: '', w: boxW });
        else out.push({ id: 'gap', text: word.text, colour: look.muted });
        return;
      }
      if (film.gap.before) out.push({ id: 'glueB', text: film.gap.before, colour: look.ink });
      film.choices[film.right].forEach(function (a, k) {
        var t = { id: 'r' + k, text: a.text, quran: a.quran, colour: look.onRight, bold: !a.quran };
        if (k === 0 && film.gap.before) t.tight = true;
        if (film.gap.box) t.w = k === 0 && film.choices[film.right].length === 1 ? Math.max(boxW, measure(a.text, sizes.body, UI, true)) : undefined;
        out.push(t);
      });
      if (film.gap.after) out.push({ id: 'glueA', text: film.gap.after, colour: look.ink, tight: true });
      return;
    }
    out.push(tok);
  });
  return out;
}

function chipLayout(top) {
  var n = film.choices.length, chips = [];
  if (INPUT.pairs) {
    var w = (W - GAP) / 2, rows = Math.ceil(n / 2);
    film.choices.forEach(function (c, i) {
      var row = Math.floor(i / 2), alone = row === rows - 1 && n % 2 === 1;
      var x = alone ? CX - w / 2 : SAFE.right - w - (i % 2) * (w + GAP);
      chips.push({ x: x, y: top + row * (CHIP + GAP), w: w, h: CHIP });
    });
    return { chips: chips, height: rows * CHIP + (rows - 1) * GAP };
  }
  film.choices.forEach(function (c, i) { chips.push({ x: SAFE.left, y: top + i * (LIST + GAP), w: W, h: LIST }); });
  return { chips: chips, height: n * LIST + (n - 1) * GAP };
}

function fitSize(text, size, font, room, smallest) { var s = size; while (s > smallest && measure(text, s, font) > room) s -= 1; return s; }

function labelInChip(words, c, ids, bold) {
  var font = labelFont(words), size = fitSize(joined(words), Z.label, font, c.w - 24, Z.labelSmallest), out = {};
  var widths = words.map(function (w) { return measure(w.text, size, w.quran ? HAFS : UI, bold && !w.quran); }), space = measure(' ', size, font);
  var total = widths.reduce(function (s, w) { return s + w; }, 0) + space * (words.length - 1), x = c.x + c.w / 2 + total / 2;
  words.forEach(function (w, i) { out[ids ? ids + i : i] = { kind: 'text', text: w.text, x: x - widths[i] / 2, y: c.y + c.h / 2, w: widths[i], size: size, font: w.quran ? HAFS : UI, colour: look.ink, bold: bold && !w.quran }; x -= widths[i] + space; });
  return out;
}

function addChips(A, grid) {
  grid.chips.forEach(function (c, i) {
    var role = i === film.right ? 'right' : 'wrong';
    A['chip' + i] = Object.assign(rect(c.x, c.y, c.w, c.h, c.h / 2, null, look.rule), { role: role, enter: i });
    if (role === 'right') {
      var words = labelInChip(film.choices[i], c, 'r');
      for (var k in words) A[k] = Object.assign(words[k], { role: 'right', enter: i });
    } else {
      var font = labelFont(film.choices[i]), text = joined(film.choices[i]);
      A['label' + i] = Object.assign(textPiece(text, c.x + c.w / 2, c.y + c.h / 2, fitSize(text, Z.label, font, c.w - 24, Z.labelSmallest), font), { role: role, enter: i });
    }
  });
}

var GLASS = { w: 22, h: 30 };
function thinkLine(A, y) { A.think = Object.assign(rect(CX - GLASS.w / 2, y, GLASS.w, GLASS.h, 0, null, null), { kind: 'think' }); }

function fitted(names, room) {
  var all = names.join('، ');
  if (names.length < 2 || measure(all, Z.ref, UI) <= room) return all;
  var shown = 1;
  while (shown < names.length - 1 && measure(names.slice(0, shown + 1).join('، ') + '، ' + Z.rest, Z.ref, UI) <= room) shown++;
  return names.slice(0, shown).join('، ') + '، ' + Z.rest;
}

var sizes = {};

function build() {
  if (film.order) return buildOrder();
  var A = {}, B = {}, hasBody = film.body.length > 0;
  var askSize = hasBody ? Z.ask : Z.lone;
  var ask = flow(film.ask.map(function (w, i) { return { id: 'q' + i, text: w.text, quran: w.quran, colour: w.quran ? look.quote : look.ink }; }), askSize, W, askSize * Z.askLine);
  var grid = chipLayout(0), boxW = 0;
  if (film.gap && film.gap.box) boxW = Math.max.apply(null, film.choices.map(function (c) { return measure(joined(c), allQuran ? Z.quran : Z.text, UI, true); })) + 24;
  var heading = !!film.heading && hasBody && !film.gap, size = allQuran ? Z.quran : Z.text, lh = allQuran ? Z.quranLine : Z.textLine, bodyA, bodyB, planA, planB, ref = fitted(film.source, W), answer = !film.gap;
  for (;;) {
    sizes.body = size;
    bodyA = hasBody ? flow(bodyTokens(false, boxW), size, W - PAD * 2, size * lh) : null;
    bodyB = hasBody ? flow(bodyTokens(true, boxW), size, W - PAD * 2, size * lh) : null;
    planA = stack(hasBody ? [ask.height, 12, bodyA.height + PAD * 2, 18, grid.height, 14, GLASS.h] : [ask.height, 22, grid.height, 14, GLASS.h]);
    planB = stack(hasBody && heading ? [ask.height, 12, 40, 10, bodyB.height + PAD * 2, 16].concat(ref ? [24] : []) : hasBody ? [ask.height, 12, bodyB.height + PAD * 2, 16].concat(answer ? [40, 14] : []).concat(ref ? [24] : []) : [ask.height, 22, 40, 14].concat(ref ? [24] : []));
    if (Math.max(planA.total, planB.total) <= SAFE.bottom - SAFE.top || size <= Z.smallest) break;
    size -= 1;
  }
  var y = planA.at, z = planB.at, cardAt = heading ? z[4] : z[2];
  shiftInto(A, ask.pieces, y[0]); shiftInto(B, ask.pieces, z[0]);
  for (var q in A) if (/^q/.test(q)) A[q].ask = B[q].ask = true;
  if (hasBody) {
    A.card = rect(SAFE.left, y[2], W, bodyA.height + PAD * 2, 14, look.card, look.rule);
    shiftInto(A, bodyA.pieces, y[2] + PAD);
    B.card = rect(SAFE.left, cardAt, W, bodyB.height + PAD * 2, 14, look.card, look.rule);
    shiftInto(B, bodyB.pieces, cardAt + PAD);
    markBands(A); markBands(B);
    if (film.gap && film.gap.box) {
      var g = A.gap; delete A.gap;
      A.slot = Object.assign(rect(g.x - boxW / 2, g.y - size * 0.85, boxW, size * 1.7, 10, null, look.rule), { under: true });
      A.slotMark = textPiece('؟', g.x, g.y, size, UI, look.muted);
    }
    for (var key in A) if (!A[key].ask) A[key].body = true;
  }
  addChips(A, chipLayout(hasBody ? y[4] : y[2]));
  thinkLine(A, hasBody ? y[6] : y[4]);
  var rightIds = film.choices[film.right].map(function (w, i) { return 'r' + i; });
  if (film.gap) {
    var rows = rowsOf(B, rightIds);
    rows.forEach(function (row, i) {
      var b = spanOf(B, row, 6);
      B[i ? 'rrow' + i : 'chip' + film.right] = Object.assign(rect(b.left, b.top, b.right - b.left, b.bottom - b.top, 8, look.right, null), { under: true, band: i > 0, row: i });
    });
  } else {
    var at = hasBody && !heading ? z[4] : z[2], words = film.choices[film.right], font = labelFont(words);
    var lsize = fitSize(joined(words), Z.label, font, W - 36, Z.labelSmallest), cw = Math.min(W, measure(joined(words), lsize, font, font === UI) + 36);
    var chip = { x: CX - cw / 2, y: at, w: cw, h: 40 };
    B['chip' + film.right] = rect(chip.x, chip.y, chip.w, chip.h, 20, look.right, null);
    var inner = labelInChip(words, chip, 'r', true);
    for (var k in inner) { inner[k].colour = look.onRight; B[k] = inner[k]; }
  }
  if (ref) B.ref = textPiece(ref, CX, z[z.length - 1] + 12, Z.ref, UI, look.muted);
  return { A: A, B: B, arcs: true, long: Math.max(planA.total, planB.total) > SAFE.bottom - SAFE.top };
}

function buildOrder() {
  var A = {}, B = {}, n = film.choices.length, h = 46, gap = 10, listH = n * h + (n - 1) * gap;
  var ask = flow(film.ask.map(function (w, i) { return { id: 'q' + i, text: w.text }; }), Z.ask, W, Z.ask * Z.askLine);
  var ref = fitted(film.source, W);
  var y = stack([ask.height, 22, listH, 14, GLASS.h]).at;
  shiftInto(A, ask.pieces, y[0]); shiftInto(B, ask.pieces, y[0]);
  film.choices.forEach(function (words, i) {
    var at = film.order[i], ay = y[2] + i * (h + gap), by = y[2] + at * (h + gap), lane = at === i ? 0 : at < i ? 1 : -1;
    var text = joined(words), font = labelFont(words), size = fitSize(text, 21, font, W - 120, Z.labelSmallest);
    A['chip' + i] = Object.assign(rect(SAFE.left + 28, ay, W - 56, h, h / 2, null, look.rule), { enter: i, base: look.paper });
    A['label' + i] = Object.assign(textPiece(text, CX, ay + h / 2, size, font), { enter: i });
    B['chip' + i] = Object.assign(rect(SAFE.left + 14, by, W - 62, h, h / 2, look.right, look.rule), { fillAt: at, lane: lane, base: look.paper });
    B['label' + i] = Object.assign(textPiece(text, SAFE.left + 14 + (W - 62) / 2, by + h / 2, size, font, look.onRight, true), { fillAt: at, lane: lane });
    if (film.tags) B['num' + i] = Object.assign(textPiece(film.tags[i], SAFE.right - 22, by + h / 2, 18, UI, look.muted), { lateAt: at });
  });
  thinkLine(A, y[4]);
  if (ref) B.ref = Object.assign(textPiece(ref, CX, y[4] + 13, Z.ref, UI, look.muted), { lateAt: n });
  var list = film.choices.map(function (w, i) { return i; }), moves = [];
  for (var k = 0; k < n; k++) {
    var c = film.order.indexOf(k), from = list.indexOf(c);
    if (from === k) continue;
    moves.push({ chip: c, from: from, to: k, before: list.slice() });
    list.splice(from, 1); list.splice(k, 0, c);
  }
  return { A: A, B: B, revealIsMove: true, moves: moves, step: h + gap, top: y[2], rowH: h };
}

function pairOrder(S, ids) {
  var lane = function (k) { var m = k.match(/\d+$/); var c = m && S.B['chip' + m[0]]; return c && c.lane ? 1 : 0; };
  var rank = function (k) { return /^(chip|label|num)\d/.test(k) ? 1 + lane(k) : 0; };
  return ids.slice().sort(function (x, y) { var d = rank(x) - rank(y); if (d) return d; var nx = +(x.match(/\d+$/) || [0])[0], ny = +(y.match(/\d+$/) || [0])[0]; if (nx !== ny) return nx - ny; return /^chip/.test(x) ? -1 : /^chip/.test(y) ? 1 : 0; });
}

function roundRect(x, y, w, h, r) {
  r = Math.max(0, Math.min(r, h / 2, w / 2));
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}

function paint(p, alpha, sweep) {
  if (alpha <= 0.002) return;
  ctx.save(); ctx.globalAlpha = alpha;
  if (p.kind === 'rect') {
    var x = p.x - p.w / 2, y = p.y - p.h / 2;
    if (p.base) { roundRect(x, y, p.w, p.h, p.r); ctx.fillStyle = p.base; ctx.fill(); }
    if (p.fill && p.fillA > 0) {
      ctx.save(); roundRect(x, y, p.w, p.h, p.r); ctx.clip();
      var s = sweep == null ? 1 : sweep;
      ctx.globalAlpha = alpha * p.fillA; ctx.fillStyle = p.fill; ctx.fillRect(x + p.w * (1 - s), y, p.w * s, p.h);
      ctx.restore();
    }
    if (p.edge && p.edgeA > 0) { roundRect(x + 0.5, y + 0.5, p.w - 1, p.h - 1, p.r); ctx.globalAlpha = alpha * p.edgeA * 0.8; ctx.strokeStyle = p.edge; ctx.lineWidth = 1; ctx.stroke(); }
  } else if (p.text) {
    ctx.fillStyle = p.colour; ctx.font = fontOf(p.size, p.font, p.bold);
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.direction = 'rtl';
    ctx.fillText(p.text, p.x, p.y);
  }
  ctx.restore();
}

function prep(p) { return Object.assign({ fillA: p.fill ? 1 : 0, edgeA: p.edge ? 1 : 0 }, p); }

function between(a, b, px, py, ps) {
  var out = Object.assign({}, b);
  out.x = lerp(a.x, b.x, px); out.y = lerp(a.y, b.y, py);
  ['w', 'h', 'r', 'size'].forEach(function (k) { if (a[k] != null && b[k] != null) out[k] = lerp(a[k], b[k], ps); });
  out.fill = a.fill && b.fill ? mix(a.fill, b.fill, ps) : (b.fill || a.fill);
  out.fillA = lerp(a.fillA || 0, b.fillA || 0, ps);
  out.edge = b.edge || a.edge; out.edgeA = lerp(a.edgeA || 0, b.edgeA || 0, ps);
  if (a.colour && b.colour) out.colour = mix(a.colour, b.colour, ps);
  if (a.text !== b.text) out.text = ps < 0.5 ? a.text : b.text;
  out.bold = ps < 0.5 ? a.bold : b.bold;
  out.font = ps < 0.5 ? a.font : b.font;
  return out;
}

var scene, logo = new Image();
logo.src = look.logo;

var MOVE = { most: 900, lift: 0.18, open: [0.18, 0.5], fly: [0.3, 0.75], land: 0.75, aside: 18, grow: 0.04, settle: 0.015, glide: 300 };
function moveTimes(S) {
  var start = T.reveal.start, room = T.reveal.ms + T.hold.ms + T.expand.ms - MOVE.glide;
  return { start: start, each: Math.min(MOVE.most, room / Math.max(1, S.moves.length)), room: room };
}
function movesAt(S, t) {
  var m = moveTimes(S), places = {}, active = null;
  S.moves.forEach(function (mv, j) {
    var pj = part(t, m.start + j * m.each, m.each);
    if (pj <= 0) return;
    if (pj < 1) active = { move: mv, p: pj };
    var list = mv.before, opened = ease.inOut(clamp((pj - MOVE.open[0]) / (MOVE.open[1] - MOVE.open[0]))), flown = ease.inOut(clamp((pj - MOVE.fly[0]) / (MOVE.fly[1] - MOVE.fly[0])));
    list.forEach(function (c, at) {
      if (c === mv.chip) return;
      var shift = mv.from < mv.to && at > mv.from && at <= mv.to ? -1 : mv.to < mv.from && at >= mv.to && at < mv.from ? 1 : 0;
      places[c] = at + shift * opened;
    });
    places[mv.chip] = lerp(mv.from, mv.to, flown);
  });
  return { places: places, active: active, glide: ease.inOut(part(t, m.start + m.room, MOVE.glide)) };
}
function movedPiece(S, id, a, b, now) {
  var i = +id.match(/\d+$/)[0], at = i in now.places ? now.places[i] : i;
  var lift = 0, settle = 0, act = now.active;
  if (act && act.move.chip === i) {
    var snap = clamp((act.p - MOVE.land) / (1 - MOVE.land));
    lift = ease.out(clamp(act.p / MOVE.lift)) * (1 - ease.out(snap));
    settle = Math.sin(Math.PI * snap);
  }
  var chipA = S.A['chip' + i], chipB = S.B['chip' + i], g = now.glide;
  var cy = S.top + at * S.step + S.rowH / 2, scale = 1 + MOVE.grow * lift - MOVE.settle * settle;
  var p = Object.assign({}, a);
  p.y = cy; p.x = lerp(a.x, b.x, g) - MOVE.aside * lift;
  if (p.kind === 'rect') { p.w = lerp(chipA.w, chipB.w, g) * scale; p.h = chipA.h * scale; p.base = mix(look.paper, look.card, lift); p.edge = look.rule; p.edgeA = 1; }
  else { p.size = a.size * scale; }
  return p;
}
function drawHole(S, now) {
  var act = now.active;
  if (!act) return;
  var c = S.A['chip' + act.move.chip], seen = ease.out(clamp((act.p - MOVE.fly[0]) / 0.15)) * (1 - clamp((act.p - MOVE.land) / (1 - MOVE.land)));
  if (seen <= 0) return;
  var y = S.top + act.move.to * S.step;
  ctx.save(); ctx.globalAlpha = seen; ctx.setLineDash([5, 4]); ctx.lineWidth = 1.5; ctx.strokeStyle = look.accent;
  roundRect(c.x - c.w / 2 + 0.75, y + 0.75, c.w - 1.5, S.rowH - 1.5, S.rowH / 2); ctx.stroke(); ctx.restore();
}

function drawChain(S, t) {
  if (!film.gap || !film.gap.box) return;
  var start = T.band.end;
  if (t <= start) return;
  var ids = Object.keys(S.B).filter(function (k) { return /^(w|r)\d+$/.test(k) && S.B[k].text && S.B[k].colour !== look.muted; });
  ids.sort(function (a, b) { var p = S.B[a], q = S.B[b]; return Math.abs(p.y - q.y) > 4 ? p.y - q.y : q.x - p.x; });
  ctx.save(); ctx.fillStyle = look.right;
  ids.forEach(function (k, i) {
    var w = S.B[k], g = ease.out(part(t, start + i * 110, 240));
    if (g <= 0) return;
    ctx.globalAlpha = g; ctx.fillRect(w.x + w.w / 2 - w.w * g, w.y + w.size * 0.8, w.w * g, 2);
  });
  ctx.restore();
}

function drawGlass(p, alpha) {
  var x0 = p.x - p.w / 2, x1 = p.x + p.w / 2, y0 = p.y - p.h / 2, y1 = p.y + p.h / 2, mid = p.y, half = p.h / 2 - 2, left = clamp(p.left);
  ctx.save(); ctx.globalAlpha = alpha; ctx.lineWidth = 1.5; ctx.strokeStyle = look.rule; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x0 - 2, y0); ctx.lineTo(x1 + 2, y0); ctx.moveTo(x0 - 2, y1); ctx.lineTo(x1 + 2, y1); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x0 + 1, y0 + 2); ctx.lineTo(p.x, mid); ctx.lineTo(x1 - 1, y0 + 2); ctx.moveTo(x0 + 1, y1 - 2); ctx.lineTo(p.x, mid); ctx.lineTo(x1 - 1, y1 - 2); ctx.stroke();
  ctx.fillStyle = look.muted;
  var top = half * left * 0.8, k = (p.w / 2 - 2) / half;
  if (top > 0.3) { ctx.beginPath(); ctx.moveTo(p.x - top * k, mid - top); ctx.lineTo(p.x + top * k, mid - top); ctx.lineTo(p.x, mid); ctx.closePath(); ctx.fill(); }
  var pile = half * 0.8 * (1 - left);
  if (pile > 0.3) { ctx.beginPath(); ctx.moveTo(x0 + 3, y1 - 2); ctx.lineTo(x1 - 3, y1 - 2); ctx.lineTo(p.x, y1 - 2 - pile); ctx.closePath(); ctx.fill(); }
  if (left > 0 && left < 1) { ctx.fillRect(p.x - 0.5, mid, 1, half - pile * 0.5); }
  ctx.restore();
}

function drawScene(t) {
  var S = scene;
  var reveal = part(t, T.reveal.start, T.reveal.ms), dim = ease.out(clamp(reveal * 1.6));
  var exStart = S.revealIsMove ? T.reveal.start : T.expand.start;
  var exMs = S.revealIsMove ? T.reveal.ms + T.hold.ms + T.expand.ms : T.expand.ms;
  var ex = part(t, exStart, exMs);
  var ids = Object.keys(S.A).concat(Object.keys(S.B).filter(function (k) { return !(k in S.A); }));
  var under = function (k) { var p = S.B[k] || S.A[k]; return p.kind === 'rect' && (p.under || /^chip|^slot|^mark|^rrow/.test(k)); };
  var order = S.revealIsMove ? pairOrder(S, ids) : ['card'].concat(ids.filter(function (k) { return k !== 'card' && under(k); }), ids.filter(function (k) { return k !== 'card' && !under(k); }));
  var now = S.moves ? movesAt(S, t) : null;
  var linked = !S.moves && !film.gap && film.body.some(function (w) { return w.marked; }) ? ease.inOut(part(t, T.reveal.start + 250, 500)) : 0;
  if (now) {
    drawHole(S, now);
    if (now.active) { var lifted = ['chip' + now.active.move.chip, 'label' + now.active.move.chip]; order = order.filter(function (k) { return lifted.indexOf(k) < 0; }).concat(lifted); }
  }

  order.forEach(function (id, n) {
    var a = S.A[id] && prep(S.A[id]), b = S.B[id] && prep(S.B[id]);
    if (!a && !b) return;
    var p, alpha = 1, sweep = null;

    if (a) {
      var q = Object.assign({}, a);
      if (a.body) {
        var cb = ease.out(part(t, T.card.start, T.card.ms));
        alpha *= cb; q.y += (1 - cb) * 10;
        if (/^mark\d/.test(id)) { var mk = ease.inOut(part(t, T.card.end + 150 + (+id.slice(4)) * 180, 450)); q.fillA = mk > 0 ? 1 : 0; sweep = mk; }
      }
      if (a.enter != null) {
        var e = ease.out(part(t, T.choices.start + a.enter * 120, Math.max(1, T.choices.ms - 360)));
        alpha *= e; q.y += (1 - e) * 14;
      }
      if (!S.revealIsMove) {
        var rp = ease.inOut(clamp(reveal / 0.75));
        if (a.role === 'right' && a.kind === 'rect') { q.fill = look.right; q.fillA = rp > 0 ? 1 : 0; sweep = rp; var bump = reveal > 0.6 ? 0.04 * Math.sin(Math.PI * clamp((reveal - 0.6) / 0.4)) : 0; q.w *= 1 + bump; q.h *= 1 + bump; }
        if (a.role === 'right' && a.kind === 'text') { q.colour = mix(look.ink, look.onRight, rp); q.bold = q.font === UI && reveal > 0.4; }
        if (a.role === 'wrong') {
          var wi = +(id.match(/\d+$/) || [0])[0], fold = ease.inOut(part(t, T.hold.start + (wi - (wi > film.right ? 1 : 0)) * 140, 360));
          alpha *= lerp(1, 0.4, dim) * (1 - fold);
          if (q.kind === 'rect') { q.w *= 1 - 0.08 * fold; q.h *= 1 - 0.08 * fold; } else q.size *= 1 - 0.08 * fold;
        }
      }
      if (id === 'think') { alpha *= ease.out(part(t, T.choices.start, T.choices.ms)) * (1 - ease.out(part(t, T.reveal.start, 250))); q.left = 1 - part(t, T.think.start, T.think.ms); }
      p = q;
    }

    if (a && b && now && /^(chip|label)\d+$/.test(id)) {
      p = movedPiece(S, id, a, b, now);
      if (b.fillAt != null && ex >= 1) {
        var fo = ease.inOut(part(t, T.band.start + b.fillAt * 150, 340));
        if (b.kind === 'rect') { p.fill = b.fill; p.fillA = fo > 0 ? 1 : 0; sweep = fo; p.edgeA = 1 - fo; }
        else { p.colour = mix(look.ink, look.onRight, fo); p.bold = fo > 0.5; }
      }
    } else if (a && b) {
      var exP = ex;
      if (b.lane) { var d0 = b.lane > 0 ? 0 : 0.25; exP = clamp((ex - d0) / 0.75); }
      if (exP > 0) {
        var cardA = S.A.card, cardB = S.B.card;
        var shifts = cardA && cardB ? Math.abs((b.y - cardB.y) - (a.y - cardA.y)) > 2 || Math.abs(b.x - a.x) > 2 : true;
        var arcs = S.arcs && (a.role === 'right' || (a.kind === 'text' && shifts && !a.ask));
        var lane = b.lane ? Math.sin(Math.PI * ease.inOut(exP)) * b.lane * 40 : 0;
        var px = arcs ? ease.inOut(clamp((exP / 0.75 - 0.25) / 0.75)) : ease.inOut(exP);
        var py = arcs ? ease.inOut(clamp(exP / 0.75 / 0.6)) : ease.inOut(exP);
        var bb = Object.assign({}, b);
        if (b.fillAt != null) { bb.fillA = 0; bb.colour = look.ink; bb.bold = false; bb.edgeA = 1; }
        if (a.role === 'right' && sweep != null) sweep = 1;
        p = between(p, bb, px, py, ease.inOut(arcs ? clamp(exP / 0.75) : exP));
        p.x += lane;
        if (b.lane) { var sw = Math.sin(Math.PI * ease.inOut(exP)); if (p.kind === 'rect') { p.w *= 1 - 0.3 * sw; p.h *= 1 + 0.04 * sw; } else p.size *= 1 + 0.04 * sw; }
      }
      if (b.fillAt != null && ex >= 1) {
        var f = ease.inOut(part(t, T.band.start + b.fillAt * 150, 340));
        if (b.kind === 'rect') { p.fillA = f > 0 ? 1 : 0; sweep = f; p.edgeA = 1 - f; }
        else { p.colour = mix(look.ink, look.onRight, f); p.bold = f > 0.5; }
      }
    } else if (a && !b) {
      if (ex > 0) alpha *= 1 - ease.inn(clamp(ex * 4));
    } else if (b) {
      p = Object.assign({}, b);
      if (b.band) { var s2 = ease.inOut(part(t, T.band.start + (b.row || 0) * 200, T.band.ms)); alpha = s2 > 0 ? 1 : 0; sweep = s2; }
      else if (b.lateAt != null) { var la = ease.out(part(t, T.band.start + b.lateAt * 150, 380)); alpha = la; p.x -= (1 - la) * 10; }
      else if (id === 'ref' && S.B['chip' + film.right] && !film.heading) { var rf = ease.out(part(t, T.band.start, 500)); alpha = clamp((rf - 0.3) / 0.7); p.y = lerp(S.B['chip' + film.right].y, p.y, rf); }
      else { var fi = ease.out(part(t, exStart + exMs * 0.62 + n * 16, 460)); alpha = fi; p.y += (1 - fi) * 10; }
    }

    if (p.kind === 'think') {
      if (alpha <= 0) return;
      drawGlass(p, alpha);
      return;
    }
    if (linked && /^mark\d/.test(id)) p = Object.assign({}, p, { fill: mix(look.band, look.right, linked) });
    if (linked && /^w\d+$/.test(id) && film.body[+id.slice(1)] && film.body[+id.slice(1)].marked) p = Object.assign({}, p, { colour: mix(p.colour, look.onRight, linked) });
    paint(p, alpha, sweep);
  });
  drawChain(S, t);
}

var audio = null, rang = false;
try {
  audio = new (window.AudioContext || window.webkitAudioContext)();
  var out = audio.createMediaStreamDestination();
  window.soundTrack = out.stream.getAudioTracks()[0];
  audio.out = out;
} catch (e) { audio = null; }
function ding() {
  if (!audio) return;
  var S = INPUT.sound, now = audio.currentTime;
  S.notes.forEach(function (f, i) {
    var o = audio.createOscillator(), g = audio.createGain(), at = now + i * S.apart;
    o.frequency.value = f; g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(S.gain, at + 0.005); g.gain.exponentialRampToValueAtTime(0.0001, at + 1.2);
    o.connect(g); g.connect(audio.out); o.start(at); o.stop(at + 1.3);
  });
}

var sand = null;
function sandOn() {
  if (!audio || sand) return;
  var S = INPUT.sound.bed, rate = audio.sampleRate, n = Math.round(rate * S.swell * 2), buffer = audio.createBuffer(1, n, rate), d = buffer.getChannelData(0);
  for (var i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (0.55 + 0.45 * Math.sin(2 * Math.PI * i / rate / S.swell - 1.2));
  var src = audio.createBufferSource(), band = audio.createBiquadFilter(), g = audio.createGain();
  src.buffer = buffer; src.loop = true; band.type = 'bandpass'; band.frequency.value = S.pitch; band.Q.value = S.width;
  g.gain.setValueAtTime(0, audio.currentTime); g.gain.linearRampToValueAtTime(S.gain, audio.currentTime + S.fade);
  src.connect(band); band.connect(g);
  var grain = audio.createBiquadFilter(), low = audio.createGain();
  grain.type = 'bandpass'; grain.frequency.value = S.sand.pitch; grain.Q.value = S.sand.width; low.gain.value = S.sand.gain / S.gain;
  src.connect(grain); grain.connect(low); low.connect(g); g.connect(audio.out); src.start();
  sand = { src: src, gain: g };
}
function sandOff() {
  if (!sand) return;
  var now = audio.currentTime, fade = INPUT.sound.bed.fade;
  sand.gain.gain.cancelScheduledValues(now); sand.gain.gain.setValueAtTime(sand.gain.gain.value, now); sand.gain.gain.linearRampToValueAtTime(0, now + fade);
  sand.src.stop(now + fade + 0.05); sand = 'done';
}
function hush(event) {
  if (!audio) return;
  var data; try { data = JSON.parse(event.data); } catch (e) { return; }
  if (data.type === 'pause') audio.suspend();
  if (data.type === 'resume') audio.resume();
}
window.addEventListener('message', hush); document.addEventListener('message', hush);

function draw(t) {
  if (audio && audio.state === 'suspended' && !pausedAt) audio.resume();
  if (INPUT.sound.bed && !sand && t >= T.think.start && t < T.reveal.start) sandOn();
  if (sand && sand !== 'done' && t >= T.reveal.start) sandOff();
  if (!rang && t >= (scene && scene.moves ? T.band.start : T.reveal.start) + INPUT.sound.after) { rang = true; ding(); }
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = 1; ctx.fillStyle = look.paper; ctx.fillRect(0, 0, F.width, F.height);
  var leaving = ease.inOut(part(t, T.outro.start, INPUT.fade * 0.6)), closing = ease.inOut(part(t, T.outro.start + INPUT.fade * 0.4, INPUT.fade * 0.6));
  if (leaving < 1) {
    var sc = K * (1 - 0.06 * leaving), cy = (SAFE.top + SAFE.bottom) / 2;
    ctx.setTransform(sc, 0, 0, sc, (K - sc) * CX, (K - sc) * cy); drawScene(t); ctx.setTransform(1, 0, 0, 1, 0, 0);
    if (leaving > 0) { ctx.globalAlpha = leaving; ctx.fillStyle = look.paper; ctx.fillRect(0, 0, F.width, F.height); ctx.globalAlpha = 1; }
  }
  if (closing > 0) outro(ctx, logo, { width: F.width, height: F.height, k: F.width / 390, alpha: closing, paper: look.paper, ink: look.ink, muted: look.muted, ui: UI });
}

record(canvas, INPUT.types, draw, function (go) { ready(logo, [UI, HAFS], function () { scene = build(); window.scene = scene; if (scene.long) { send({ type: 'long' }); return; } draw(0); go(INPUT.timeline.total); }); });
`;
