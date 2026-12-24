const ENDS = [12, 25, 50, 100, 150, 200];
const STEPS = [1, 5, 10, 20];
const MOST_TICKS = 14;
const EDGE_SHARE = 0.12;

export type YearLine = { from: number; to: number; ticks: number[] };

export function yearLine(years: readonly number[], room: number, apart: number): YearLine {
  const sorted = [...new Set(years)].sort((a, b) => a - b);
  const [least, most] = [sorted[0], sorted[sorted.length - 1]];
  const end = ENDS.find(each => each >= most) ?? most;
  const nearest = Math.min(...sorted.slice(1).map((year, i) => year - sorted[i]));
  const whole = nearest * (room / end) >= apart;
  const edge = Math.max(1, Math.round((most - least) * EDGE_SHARE));
  const from = whole ? 0 : Math.max(0, least - edge);
  const to = whole ? end : most + edge;
  const step = STEPS.find(each => (to - from) / each <= MOST_TICKS) ?? to - from;
  const first = Math.ceil(from / step) * step;
  return { from, to, ticks: Array.from({ length: Math.floor((to - first) / step) + 1 }, (_, i) => first + i * step) };
}

export function labelRows(places: readonly number[], apart: number): number[] {
  const last = [-Infinity, -Infinity];
  return places.map(place => {
    const row = place - last[0] >= apart || place - last[0] >= place - last[1] ? 0 : 1;
    last[row] = place;
    return row;
  });
}
