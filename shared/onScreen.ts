export type Box = { key: string; top: number; height: number };

export const SEEN_SHARE = 0.5;
export const SEEN_AFTER = 1000;

export const inView = (boxes: readonly Box[], from: number, to: number) => boxes.filter(({ top, height }) => {
  if (!height) return top >= from && top <= to;
  const visible = Math.min(top + height, to) - Math.max(top, from);
  return visible > 0 && visible >= Math.min(height, to - from) * SEEN_SHARE;
}).map(box => box.key);

export function look(since: ReadonlyMap<string, number>, visible: readonly string[], now: number) {
  const next = new Map(visible.map(key => [key, since.get(key) ?? now]));
  return { since: next, seen: visible.filter(key => now - next.get(key)! >= SEEN_AFTER) };
}
