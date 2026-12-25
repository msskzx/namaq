import { OPENING, SLOGAN, WORDMARK } from '../brand';
import { UI_SCALE } from '../quran/compareCardLook';


export const VIDEO_TYPES = ['video/mp4;codecs=avc1', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm'];

export const PAUSE = String.raw`
var pausedAt = 0, hiddenPause = false;
function hold() { if (pausedAt) return; pausedAt = performance.now(); if (recorder.state === 'recording') recorder.pause(); }
function go() { if (!pausedAt) return; start += performance.now() - pausedAt; pausedAt = 0; if (recorder.state === 'paused') recorder.resume(); }
function control(event) {
  var data; try { data = JSON.parse(event.data); } catch (e) { return; }
  if (data.type === 'pause') hold();
  if (data.type === 'resume') go();
}
// Paused before the font and emblem had loaded: the recording starts paused, and the wait so far doesn't count.
function started() { if (pausedAt) { pausedAt = performance.now(); recorder.pause(); } }
window.addEventListener('message', control); document.addEventListener('message', control);
// A hidden tab stops drawing but not the clock, so the recording pauses while the page is out of sight.
document.addEventListener('visibilitychange', function () {
  if (document.hidden && !pausedAt) { hiddenPause = true; hold(); }
  else if (!document.hidden && hiddenPause) { hiddenPause = false; go(); }
});
`;

export const RECORD = String.raw`
function send(message) {
  var text = JSON.stringify(message);
  if (window.ReactNativeWebView) window.ReactNativeWebView.postMessage(text);
  else if (window.parent !== window) window.parent.postMessage(text, '*');
}
window.onerror = function (message) { send({ type: 'error', message: String(message) }); };
var recorder = { state: 'inactive', pause: function () {}, resume: function () {} }, start = 0;
function record(canvas, wanted, draw, when) {
  var types = wanted.filter(function (type) { return window.MediaRecorder && MediaRecorder.isTypeSupported(type); });
  if (!types.length || !canvas.captureStream) { send({ type: 'error', message: 'unsupported' }); return; }
  var stream = canvas.captureStream(30), chunks = [], total = 0;
  if (window.soundTrack) stream.addTrack(window.soundTrack);
  recorder = new MediaRecorder(stream, { mimeType: types[0], videoBitsPerSecond: 6000000 });
  recorder.ondataavailable = function (event) { if (event.data.size) chunks.push(event.data); };
  recorder.onstop = function () {
    var blob = new Blob(chunks, { type: types[0].split(';')[0] });
    var reader = new FileReader();
    reader.onload = function () { send({ type: 'video', mime: blob.type, data: String(reader.result).split(',')[1] }); };
    reader.readAsDataURL(blob);
  };
  function tick() {
    if (pausedAt) { requestAnimationFrame(tick); return; }
    var t = performance.now() - start;
    draw(Math.min(t, total));
    progress(t, total);
    if (t >= total) { recorder.stop(); stream.getTracks().forEach(function (track) { track.stop(); }); return; }
    requestAnimationFrame(tick);
  }
  when(function (length) { total = length; recorder.start(); start = performance.now(); started(); requestAnimationFrame(tick); });
}
`;

export const PROGRESS = String.raw`
var sentTenth = -1;
function progress(t, total) {
  var tenth = Math.floor(Math.max(0, Math.min(t, total)) / 100);
  if (tenth === sentTenth) return;
  sentTenth = tenth;
  send({ type: 'progress', at: tenth / 10, total: total / 1000 });
}
`;

export const READY = String.raw`
function ready(images, fonts, go) {
  images = [].concat(images); fonts = [].concat(fonts);
  var left = images.length + fonts.length, once = function () { if (--left === 0) go(); };
  images.forEach(function (image) { if (image.complete) once(); else { image.onload = once; image.onerror = once; } });
  fonts.forEach(function (font) { if (document.fonts && document.fonts.load) Promise.all([document.fonts.load('40px ' + font), document.fonts.load('bold 40px ' + font)]).then(once, once); else once(); });
}
`;

export const OUTRO = String.raw`
var BRAND = ${JSON.stringify({ name: WORDMARK, slogan: SLOGAN, sizes: OPENING, scale: UI_SCALE })};
function outro(ctx, logo, o, under, underColor) {
  var s = BRAND.sizes, k = o.k, ui = function (size) { return Math.round(size * BRAND.scale) * k; };
  var logoSize = s.logo * k, name = ui(s.name), slogan = ui(s.slogan);
  var total = logoSize + s.gap * k + name * 1.4 + s.nameGap * k + slogan * 1.4 + (under ? 40 * k : 0);
  var y = (o.height - total) / 2;
  ctx.save();
  ctx.globalAlpha = o.alpha; ctx.fillStyle = o.paper; ctx.fillRect(0, 0, o.width, o.height);
  if (logo && logo.complete && logo.naturalWidth) ctx.drawImage(logo, o.width / 2 - logoSize / 2, y, logoSize, logoSize);
  y += logoSize + s.gap * k;
  ctx.direction = 'rtl'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = o.ink; ctx.font = 'bold ' + name + 'px ' + o.ui; ctx.fillText(BRAND.name, o.width / 2, y + name * 0.7);
  y += name * 1.4 + s.nameGap * k;
  ctx.fillStyle = o.muted; ctx.font = slogan + 'px ' + o.ui; ctx.fillText(BRAND.slogan, o.width / 2, y + slogan * 0.7);
  y += slogan * 1.4;
  if (under) { ctx.fillStyle = underColor || o.muted; ctx.fillText(under, o.width / 2, y + 40 * k - slogan * 0.3); }
  ctx.restore();
}
`;

export const outroDrawer = (): ((ctx: CanvasRenderingContext2D, logo: HTMLImageElement | null, o: { width: number; height: number; k: number; alpha: number; paper: string; ink: string; muted: string; ui: string }) => void) =>
  new Function(`${OUTRO}; return outro;`)();
