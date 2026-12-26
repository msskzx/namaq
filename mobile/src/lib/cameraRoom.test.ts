import { expect, it } from 'vitest';
import { cameraRoom } from './cameraRoom';

it('brings the sideways mushaf page close to the camera without touching it, and gives it the other edge (owner, 2026-12-26)', () => {
  const insets = { left: 62, right: 62 };
  const cameraOnTheLeft = 90;
  const cameraOnTheRight = 270;
  const cameraEnds = 51;
  const drawnFrom = { bordered: 1, plain: 18 };
  for (const [border, from] of [[true, drawnFrom.bordered], [false, drawnFrom.plain]] as const) {
    const onLeft = cameraRoom(insets, cameraOnTheLeft, border);
    const onRight = cameraRoom(insets, cameraOnTheRight, border);
    expect(onLeft.left + from).toBeGreaterThan(cameraEnds);
    expect(onLeft.left).toBeLessThan(insets.left);
    expect(onLeft.right).toBe(0);
    expect(onRight).toEqual({ left: 0, right: onLeft.left });
  }
  expect(cameraRoom(insets, 0, true)).toEqual(insets);
});
