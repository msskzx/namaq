import { FLOW_LINE, flowFontSize } from '@shared/quran/quranText/flow';

export const MAX_ZOOM = 2.2;

export function settleZoom(zoom: number) {
  'worklet';
  return zoom < 1.1 ? 1 : Math.min(MAX_ZOOM, Math.round(zoom * 20) / 20);
}

export const flowSize = (bodyWidth: number, zoom: number) => flowFontSize(bodyWidth, zoom);

export { FLOW_LINE };

const TALL_PAGE = 1.85;

export const fitsWidth = (width: number, height: number) => width > height;

const OPENING_SHARE = 0.7;

export const pageHeight = (width: number, height: number, opening = false) =>
  (fitsWidth(width, height) ? Math.max(height, Math.round(width * TALL_PAGE * (opening ? OPENING_SHARE : 1))) : height);

export function breakLines(widths: number[], width: number, gap: number) {
  const starts: number[] = [];
  let used = Infinity;
  widths.forEach((w, at) => {
    if (used + gap + w > width) {
      starts.push(at);
      used = w;
    } else used += gap + w;
  });
  return starts;
}

type Rows = readonly [number, number];

export function linesAround([[from, to], ...later]: readonly Rows[], lines: number, shown: number): { top: number; count: number } {
  const above = Math.max(0, from - 1);
  const needed = Math.min(lines - 1, Math.min(to, from + shown - 1) + 1) - above + 1;
  const least = Math.min(lines, Math.max(shown, needed));
  const top = Math.max(0, Math.min(above - Math.floor((least - needed) / 2), lines - least));
  const isMarked = (line: number) => later.some(([start, end]) => start <= line && line <= end);
  let end = top + least;
  while (end < lines && isMarked(end - 1)) end += 1;
  return { top, count: end - top };
}

export function landingPage(at: number, moved: number, velocity: number, width: number, count: number) {
  'worklet';
  const flick = Math.abs(velocity) > 500;
  const far = flick || Math.abs(moved) > width * 0.2;
  const forward = flick ? velocity > 0 : moved > 0;
  return far && (forward ? at + 1 < count : at > 0) ? at + (forward ? 1 : -1) : at;
}
