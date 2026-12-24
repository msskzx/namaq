import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { ScenePlayer } from './scenePlayer';

const video = { currentTime: 0, playing: false, muted: false, audioMixingMode: '', play() { this.playing = true; }, pause() { this.playing = false; }, release() {} };
vi.mock('expo-video', () => ({ createVideoPlayer: () => video }));
vi.mock('expo-audio', () => ({ createAudioPlayer: () => ({ volume: 0, playing: false, play() { this.playing = true; }, pause() { this.playing = false; }, seekTo: async () => {}, remove() {} }) }));
vi.mock('./listen', () => ({ reciting: () => false, setAmbientAudioMode: () => {} }));

const stops = [{ start: 2, stop: 10 }, { start: 11, stop: 20 }, { start: 21, stop: 30 }];
let scene: ScenePlayer;
const run = (seconds: number) => {
  for (let i = 0; i < seconds * 10; i++) {
    if (video.playing) video.currentTime += 0.1;
    vi.advanceTimersByTime(100);
  }
};
beforeEach(() => { vi.useFakeTimers(); Object.assign(video, { currentTime: 0, playing: false }); scene = new ScenePlayer({ clip: 1, sound: 2 }, stops); });
afterEach(() => { scene.release(); vi.useRealTimers(); });

test('a page plays its own part of the picture and holds its last frame', () => {
  scene.show(0);
  run(15);
  expect(video.playing).toBe(false);
  expect(video.currentTime).toBeCloseTo(stops[0].stop, 0);
});

test('the next page carries on through the change of picture, with no jump', () => {
  scene.show(0);
  run(15);
  const held = video.currentTime;
  scene.show(1);
  expect(video.currentTime).toBe(held);
  run(15);
  expect(video.currentTime).toBeCloseTo(stops[1].stop, 0);
});

test('going back starts that page again, even while the player still reports the later time', () => {
  scene.show(2);
  run(15);
  scene.show(1);
  const sought = video.currentTime;
  video.currentTime = stops[1].stop + 1;
  vi.advanceTimersByTime(100);
  expect(video.playing).toBe(true);
  video.currentTime = sought;
  run(15);
  expect(video.currentTime).toBeCloseTo(stops[1].stop, 0);
});
