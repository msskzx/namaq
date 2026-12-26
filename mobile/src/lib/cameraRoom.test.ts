import { expect, it } from 'vitest';
import { cameraRoom } from './cameraRoom';

it('keeps the sideways mushaf page clear of the camera and gives it the other edge', () => {
  const insets = { left: 62, right: 62 };
  const cameraOnTheLeft = 90;
  const cameraOnTheRight = 270;
  expect(cameraRoom(insets, cameraOnTheLeft)).toEqual({ left: 62, right: 0 });
  expect(cameraRoom(insets, cameraOnTheRight)).toEqual({ left: 0, right: 62 });
  expect(cameraRoom(insets, 0)).toEqual(insets);
});
