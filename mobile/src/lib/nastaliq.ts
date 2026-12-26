const EM = 1000;
const JOINING = 0.72;
const joins = (line: string) => /^(في|عن|لكل) /.test(line);

type Drawn = { outline: string; box: number[] };
export type LineRoom = { top: number; width: number; height: number; largest: number; gap: number };

export function placeLines(art: Readonly<Record<string, Drawn>>, lines: readonly string[], room: LineRoom, middle: number) {
  const drawn = lines.map(line => ({ ...art[line], share: joins(line) ? JOINING : 1 }));
  const tall = (room.height - room.gap * (lines.length - 1)) / drawn.reduce((sum, { box, share }) => sum + box[3] * share, 0);
  const size = Math.min(room.largest / EM, tall, ...drawn.map(({ box, share }) => room.width / (box[2] * share)));
  const height = drawn.reduce((sum, { box, share }) => sum + box[3] * share * size, room.gap * (lines.length - 1));
  let y = room.top + (room.height - height) / 2;
  return drawn.map(({ outline, box: [left, top, across, down], share }) => {
    const scale = size * share;
    const place = `translate(${middle - (left + across / 2) * scale} ${y - top * scale}) scale(${scale})`;
    y += down * scale + room.gap;
    return { outline, place };
  });
}

const SHRINK = 0.97;

export function placeInRing(art: Readonly<Record<string, Drawn>>, lines: readonly string[], ring: { middle: number; radius: number; largest: number; gap: number }) {
  const boxes = lines.map(line => art[line].box);
  const fits = (size: number) => {
    const height = boxes.reduce((sum, box) => sum + box[3] * size, ring.gap * (lines.length - 1));
    let y = -height / 2;
    return boxes.every(([, , across, down]) => {
      const far = Math.max(Math.abs(y), Math.abs(y + down * size));
      y += down * size + ring.gap;
      return Math.hypot(across * size / 2, far) <= ring.radius;
    });
  };
  let largest = ring.largest;
  while (lines.length > 0 && !fits(largest / EM)) largest *= SHRINK;
  return placeLines(art, lines, { top: ring.middle - ring.radius, width: 2 * ring.radius, height: 2 * ring.radius, largest, gap: ring.gap }, ring.middle);
}
