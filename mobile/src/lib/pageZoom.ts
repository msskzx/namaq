import { FLOW_LINE, flowFontSize } from '@shared/quran/quranText/flow';

export const MAX_ZOOM = 2.2;

export function settleZoom(zoom: number) {
  'worklet';
  return zoom < 1.1 ? 1 : Math.min(MAX_ZOOM, Math.round(zoom * 20) / 20);
}

export const flowSize = (bodyWidth: number, zoom: number) => flowFontSize(bodyWidth, zoom);

export { FLOW_LINE };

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
  const count = Math.min(lines, Math.max(shown, needed));
  const top = Math.max(0, Math.min(above - Math.floor((count - needed) / 2), lines - count));
  const faded = top + count < lines ? top + count - 1 : lines;
  const next = later.find(([start, end]) => end > to && start <= faded && end >= faded);
  return next ? linesAround([[from, next[1]], ...later], lines, shown) : { top, count };
}

export function landingPage(at: number, moved: number, velocity: number, width: number, count: number) {
  'worklet';
  const flick = Math.abs(velocity) > 500;
  const far = flick || Math.abs(moved) > width * 0.2;
  const forward = flick ? velocity > 0 : moved > 0;
  return far && (forward ? at + 1 < count : at > 0) ? at + (forward ? 1 : -1) : at;
}
