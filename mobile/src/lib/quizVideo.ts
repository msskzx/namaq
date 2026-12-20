import { WORDMARK } from '@shared/brand';
import { orders, recited, ticks, type ChoiceQuestion } from '@shared/quiz/choiceKinds';
import { OUTRO, PAUSE, PROGRESS, READY, VIDEO_TYPES } from '@shared/video/recorder';
import { FRAME } from './scene';

export type QuizShot = { uri: string; width: number; height: number };
export type QuizVideoLook = { paper: string; ink: string; muted: string; rule: string; ui: string; logo: string };
export type QuizVideoInput = { question: QuizShot; answer: QuizShot; look: QuizVideoLook; types?: string[] };

export const filmable = (question: ChoiceQuestion) =>
  !orders(question) && !ticks(question) && !recited(question) && !question.boxes && question.choices.some(choice => choice.value === question.correctAnswer);

const POINT = FRAME.width / 405;
export const SAFE = { left: 24 * POINT, right: FRAME.width - 72 * POINT, top: 86 * POINT, bottom: 560 * POINT };

export const QUIZ_TIMELINE = { fadeIn: 500, think: 2000, thinkEnd: 7000, reveal: 7000, revealEnd: 7600, outro: 13000, outroEnd: 13600, end: 15000 };

const BRAND = { logo: 26 * POINT, name: 19 * POINT, gap: 6 * POINT, below: 16 * POINT };
const LINE = { gap: 18 * POINT, height: 4 * POINT, width: 200 * POINT };

export type QuizLayout = { scale: number; x: number; brandY: number; shotY: number; lineY: number };

export function quizLayout(question: QuizShot, answer: QuizShot): QuizLayout {
  const width = SAFE.right - SAFE.left;
  const room = SAFE.bottom - SAFE.top - BRAND.logo - BRAND.below - LINE.gap - LINE.height;
  const tallest = Math.max(question.height / question.width, answer.height / answer.width);
  const shotWidth = Math.min(width, room / tallest);
  const shotHeight = shotWidth * tallest;
  const block = BRAND.logo + BRAND.below + shotHeight + LINE.gap + LINE.height;
  const brandY = SAFE.top + (SAFE.bottom - SAFE.top - block) / 2;
  const shotY = brandY + BRAND.logo + BRAND.below;
  return { scale: shotWidth / question.width, x: SAFE.left + (width - shotWidth) / 2, brandY, shotY, lineY: shotY + (shotWidth * question.height) / question.width + LINE.gap };
}

export function quizVideoPage(input: QuizVideoInput) {
  const data = { ...input, types: input.types ?? VIDEO_TYPES, layout: quizLayout(input.question, input.answer), timeline: QUIZ_TIMELINE, brand: { ...BRAND, word: WORDMARK }, line: LINE, frame: FRAME, safe: SAFE };
  return (fontFace = '') => `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<style>${fontFace}html,body{margin:0;height:100%;background:${input.look.paper};overflow:hidden}canvas{display:block;height:100%;width:auto;margin:0 auto;max-width:100%;object-fit:contain}</style></head>
<body><canvas width="${FRAME.width}" height="${FRAME.height}"></canvas><script>
var INPUT = ${JSON.stringify(data).replace(/</g, '\\u003c')};
${READY}
${PROGRESS}
${OUTRO}
${RECORDER}
</script></body></html>`;
}

const RECORDER = String.raw`
function send(message) {
  var text = JSON.stringify(message);
  if (window.ReactNativeWebView) window.ReactNativeWebView.postMessage(text);
  else if (window.parent !== window) window.parent.postMessage(text, '*');
}
window.onerror = function (message) { send({ type: 'error', message: String(message) }); };
var look = INPUT.look, FRAME = INPUT.frame, L = INPUT.layout, T = INPUT.timeline, B = INPUT.brand;
var canvas = document.querySelector('canvas');
var ctx = canvas.getContext('2d');
function picture(src) { var image = new Image(); image.src = src; return image; }
var logo = picture(look.logo), asked = picture(INPUT.question.uri), answered = picture(INPUT.answer.uri);
var clamp = function (value) { return Math.max(0, Math.min(1, value)); };

function drawBrand() {
  ctx.font = 'bold ' + B.name + 'px ' + look.ui;
  var word = ctx.measureText(B.word).width, row = B.logo + B.gap + word, x = L.x + (asked.width * L.scale) / 2 + row / 2;
  if (logo.complete && logo.naturalWidth) ctx.drawImage(logo, x - B.logo, L.brandY, B.logo, B.logo);
  ctx.direction = 'rtl'; ctx.textAlign = 'right'; ctx.textBaseline = 'middle'; ctx.fillStyle = look.ink;
  ctx.fillText(B.word, x - B.logo - B.gap, L.brandY + B.logo / 2);
}

function drawShot(image, alpha) {
  if (!alpha || !image.complete || !image.naturalWidth) return;
  ctx.globalAlpha = alpha;
  ctx.drawImage(image, L.x, L.shotY, image.width * L.scale, image.height * L.scale);
  ctx.globalAlpha = 1;
}

function drawLine(left, alpha) {
  var line = INPUT.line, centre = L.x + (asked.width * L.scale) / 2, from = centre - line.width / 2;
  ctx.fillStyle = look.rule; ctx.globalAlpha = 0.4 * alpha; ctx.fillRect(from, L.lineY, line.width, line.height);
  ctx.fillStyle = look.muted; ctx.globalAlpha = alpha; ctx.fillRect(from, L.lineY, line.width * left, line.height);
  ctx.globalAlpha = 1;
}

function draw(t) {
  ctx.globalAlpha = 1; ctx.fillStyle = look.paper; ctx.fillRect(0, 0, FRAME.width, FRAME.height);
  var fadeIn = clamp(t / T.fadeIn), shown = clamp((t - T.reveal) / (T.revealEnd - T.reveal)), closing = clamp((t - T.outro) / (T.outroEnd - T.outro));
  var stay = 1 - closing;
  if (stay > 0) {
    ctx.globalAlpha = fadeIn * stay; drawBrand(); ctx.globalAlpha = 1;
    drawShot(asked, fadeIn * (1 - shown) * stay);
    drawShot(answered, shown * stay);
    if (t < T.reveal) drawLine(t < T.think ? 1 : 1 - clamp((t - T.think) / (T.thinkEnd - T.think)), fadeIn);
  }
  if (closing > 0) outro(ctx, logo, { width: FRAME.width, height: FRAME.height, k: FRAME.width / 390, alpha: closing, paper: look.paper, ink: look.ink, muted: look.muted, ui: look.ui });
  ctx.globalAlpha = 1;
}

var types = INPUT.types.filter(function (type) { return window.MediaRecorder && MediaRecorder.isTypeSupported(type); });
if (!types.length || !canvas.captureStream) { send({ type: 'error', message: 'unsupported' }); }
else {
  var stream = canvas.captureStream(30);
  var recorder = new MediaRecorder(stream, { mimeType: types[0], videoBitsPerSecond: 6000000 });
  var chunks = [];
  recorder.ondataavailable = function (event) { if (event.data.size) chunks.push(event.data); };
  recorder.onstop = function () {
    var blob = new Blob(chunks, { type: types[0].split(';')[0] });
    var reader = new FileReader();
    reader.onload = function () { send({ type: 'video', mime: blob.type, data: String(reader.result).split(',')[1] }); };
    reader.readAsDataURL(blob);
  };
  var start = 0;
  function tick() {
    if (pausedAt) { requestAnimationFrame(tick); return; }
    var t = performance.now() - start;
    draw(Math.min(t, T.end));
    progress(t, T.end);
    if (t >= T.end) { recorder.stop(); stream.getTracks().forEach(function (track) { track.stop(); }); return; }
    requestAnimationFrame(tick);
  }
  ${PAUSE}
  var pictures = [asked, answered].map(function (image) { return new Promise(function (done) { if (image.complete) done(); else { image.onload = done; image.onerror = function () { send({ type: 'error', message: 'a question picture did not load' }); done(); }; } }); });
  Promise.all(pictures).then(function () { ready(logo, [look.ui], function () { recorder.start(); start = performance.now(); started(); requestAnimationFrame(tick); }); });
}
`;
