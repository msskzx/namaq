type Sides = { left: number; right: number };

const LANDSCAPE_RIGHT = 90;
const LANDSCAPE_LEFT = 270;
const BORDERED_MARGIN = 10;
const PLAIN_MARGIN = 22;

export function cameraRoom({ left, right }: Sides, turn: number, bordered: boolean): Sides {
  const besideCamera = (inset: number) => Math.max(0, inset - (bordered ? BORDERED_MARGIN : PLAIN_MARGIN));
  if (turn === LANDSCAPE_RIGHT) return { left: besideCamera(left), right: 0 };
  if (turn === LANDSCAPE_LEFT) return { left: 0, right: besideCamera(right) };
  return { left, right };
}
