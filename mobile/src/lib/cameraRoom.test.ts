import { expect, it } from 'vitest';
import { cameraRoom } from './cameraRoom';

it('brings the sideways mushaf page close to the camera without covering a word, and gives it the other edge (owner, 2026-12-26)', () => {
  const insets = { left: 62, right: 62 };
  const cameraOnTheLeft = 90;
  const cameraOnTheRight = 270;
  const cameraEnds = 51;
  const wordsFrom = { printed: 33, calm: 33, flowing: 12 };
  for (const look of ['printed', 'calm', 'flowing'] as const) {
    const onLeft = cameraRoom(insets, cameraOnTheLeft, look);
    const onRight = cameraRoom(insets, cameraOnTheRight, look);
    expect(onLeft.left + wordsFrom[look]).toBeGreaterThan(cameraEnds + 8);
    expect(onLeft.left).toBeLessThan(insets.left);
    expect(onLeft.right).toBe(0);
    expect(onRight).toEqual({ left: 0, right: onLeft.left });
  }
  expect(cameraRoom(insets, 0, 'printed')).toEqual(insets);
});
