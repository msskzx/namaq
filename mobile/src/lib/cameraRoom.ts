type Sides = { left: number; right: number };

const LANDSCAPE_RIGHT = 90;
const LANDSCAPE_LEFT = 270;

export function cameraRoom({ left, right }: Sides, turn: number): Sides {
  if (turn === LANDSCAPE_RIGHT) return { left, right: 0 };
  if (turn === LANDSCAPE_LEFT) return { left: 0, right };
  return { left, right };
}
