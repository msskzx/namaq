import type { Pen } from './pen';

export function stand(pen: Pen, name: string, x: number, y: number, alpha = 1, size = 1, turn = 0) {
  'worklet';
  if (alpha > 0) pen.turned(x, y, turn, size, () => pen.layer(name, alpha, x, y));
}
