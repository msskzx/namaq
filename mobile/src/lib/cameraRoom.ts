type Sides = { left: number; right: number };

const LANDSCAPE_RIGHT = 90;
const LANDSCAPE_LEFT = 270;
const PAGE_MARGIN = { printed: 32, calm: 22, flowing: 10 } as const;

export function cameraRoom({ left, right }: Sides, turn: number, look: keyof typeof PAGE_MARGIN): Sides {
  const besideCamera = (inset: number) => Math.max(0, inset - PAGE_MARGIN[look]);
  if (turn === LANDSCAPE_RIGHT) return { left: besideCamera(left), right: 0 };
  if (turn === LANDSCAPE_LEFT) return { left: 0, right: besideCamera(right) };
  return { left, right };
}
