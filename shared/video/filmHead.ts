import { PICTURE_JOIN } from '../pictureJoin';
import { QUIZ_POINTS } from './frame';

export type FilmHead = { title: string; sub?: string };
export type FilmBand = { left: number; right: number; top: number; bottom: number; beside?: { top: number; left: number; right: number } };

export const FILM_SAFE = { left: 26, right: 379, top: 84, bottom: 592, beside: { top: 388, left: 67, right: 338 } } satisfies FilmBand;

export const FILM_HEAD = { height: 158, join: PICTURE_JOIN.height, under: 8, words: 182, title: 23, titleSmallest: 17, titleLine: 1.3, sub: 15, subLine: 1.4, shape: 760 / 1360, stops: PICTURE_JOIN.stops, source: 15, sourceSmallest: 14, icon: 16, iconGap: 6 };

export const FILM_TOP = FILM_HEAD.height + FILM_HEAD.under;
export const FILM_SLIM = Math.ceil(FILM_SAFE.top + FILM_HEAD.title * FILM_HEAD.titleLine + FILM_HEAD.join);

export const HEAD = String.raw`
var HEAD = ${JSON.stringify({ ...FILM_HEAD, width: QUIZ_POINTS.width, right: FILM_SAFE.right, top: FILM_SAFE.top })};
var picture = new Image();
if (window.PICTURE) picture.src = window.PICTURE;
function headFont(size, ui, bold) { return (bold ? 'bold ' : '') + size + 'px ' + ui; }
function headLines(ctx, text, size, ui, bold) {
  ctx.font = headFont(size, ui, bold);
  return text.split(/\s+/).filter(Boolean).reduce(function (lines, word) {
    var last = lines[lines.length - 1];
    if (last && ctx.measureText(last + ' ' + word).width <= HEAD.words) return lines.slice(0, -1).concat(last + ' ' + word);
    return lines.concat(word);
  }, []);
}
function layHead(ctx, head, ui, least) {
  var size = HEAD.title, lines = headLines(ctx, head.title, size, ui, true);
  while (lines.length > 1 && size > HEAD.titleSmallest) lines = headLines(ctx, head.title, --size, ui, true);
  var sub = head.sub ? headLines(ctx, head.sub, HEAD.sub, ui, false) : [], y = HEAD.top, rows = [];
  lines.forEach(function (text) { rows.push({ text: text, size: size, bold: true, y: y + size * HEAD.titleLine / 2 }); y += size * HEAD.titleLine; });
  sub.forEach(function (text) { rows.push({ text: text, size: HEAD.sub, y: y + HEAD.sub * HEAD.subLine / 2 }); y += HEAD.sub * HEAD.subLine; });
  var height = Math.max(least || HEAD.height, y + HEAD.join);
  return { rows: rows, lines: lines.length, height: height, bottom: height + HEAD.under };
}
function drawPicture(ctx, laid, k, look) {
  var h = Math.max(laid.height, HEAD.width * HEAD.shape), w = h / HEAD.shape;
  ctx.save(); ctx.scale(k, k);
  ctx.beginPath(); ctx.rect(0, 0, HEAD.width, laid.height); ctx.clip();
  ctx.fillStyle = look.headGround; ctx.fillRect(0, 0, HEAD.width, laid.height);
  if (picture.complete && picture.naturalWidth) ctx.drawImage(picture, 0, laid.height - h, w, h);
  var join = ctx.createLinearGradient(0, laid.height - HEAD.join, 0, laid.height);
  HEAD.stops.forEach(function (alpha, i) { join.addColorStop(i / (HEAD.stops.length - 1), look.paper + Math.round(alpha * 255).toString(16).padStart(2, '0')); });
  ctx.fillStyle = join; ctx.fillRect(0, laid.height - HEAD.join, HEAD.width, HEAD.join);
  ctx.fillStyle = look.onHead; ctx.direction = 'rtl'; ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
  laid.rows.forEach(function (row) { ctx.font = headFont(row.size, look.ui, row.bold); ctx.fillText(row.text, HEAD.right, row.y); });
  ctx.restore();
}
function drawSource(ctx, text, band, y, look) {
  var room = band.right - band.left - HEAD.icon - HEAD.iconGap, size = HEAD.source;
  ctx.font = headFont(size, look.ui);
  if (ctx.measureText(text).width > room) { size = HEAD.sourceSmallest; ctx.font = headFont(size, look.ui); }
  if (!text || ctx.measureText(text).width > room) return;
  ctx.fillStyle = look.muted; ctx.direction = 'rtl'; ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
  ctx.fillText(text, band.right - HEAD.icon - HEAD.iconGap, y);
  ctx.save(); ctx.translate(band.right - HEAD.icon, y - HEAD.icon / 2); ctx.scale(HEAD.icon / 24, HEAD.icon / 24);
  ctx.strokeStyle = look.muted; ctx.lineWidth = 2; ctx.lineCap = ctx.lineJoin = 'round';
  ['M10 2v8l3-3 3 3V2', 'M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20'].forEach(function (d) { ctx.stroke(new Path2D(d)); });
  ctx.restore();
}
`;

export type HeadLook = { headGround: string; onHead: string };

export const pictureScript = (picture: string) => `window.PICTURE = ${JSON.stringify(picture).replace(/</g, '\\u003c')};`;
