import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { ScenePlayer } from './scenePlayer';

const phone = { recitation: false, ambient: 0, silentSwitchIgnored: false };
const video = { currentTime: 0, playing: false, muted: false, audioMixingMode: '', play() { this.turn(true); }, pause() { this.turn(false); }, release() {},
  changed: () => {}, addListener(_event: string, listener: () => void) { this.changed = listener; },
  turn(playing: boolean) {
    if (playing === this.playing) return;
    this.playing = playing;
    this.changed();
    setTimeout(() => { phone.silentSwitchIgnored = true; }, 150);
  } };
vi.mock('expo-video', () => ({ createVideoPlayer: () => video }));
const sound = { volume: 0, playing: false, at: 0, play() { this.playing = true; }, pause() { this.playing = false; }, async seekTo(at: number) { this.at = at; }, remove() {} };
vi.mock('expo-audio', () => ({ createAudioPlayer: () => sound }));
vi.mock('./listen', () => ({ reciting: () => phone.recitation, setAmbientAudioMode: () => { phone.ambient++; phone.silentSwitchIgnored = false; } }));

const stops = [{ start: 2, stop: 10 }, { start: 11, stop: 20 }, { start: 21, stop: 30 }];
let scene: ScenePlayer;
const run = (seconds: number) => {
  for (let i = 0; i < seconds * 10; i++) {
    if (video.playing) video.currentTime += 0.1;
    vi.advanceTimersByTime(100);
  }
};
beforeEach(() => { vi.useFakeTimers(); Object.assign(video, { currentTime: 0, playing: false }); Object.assign(sound, { volume: 0, playing: false, at: 0 }); Object.assign(phone, { recitation: false, ambient: 0, silentSwitchIgnored: false }); scene = new ScenePlayer({ clip: 1, sound: 2 }, stops); });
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

test('a page that has finished stays on its last frame when the reader comes back to the app', () => {
  scene.show(0);
  run(15);
  const held = video.currentTime;
  scene.pause();
  scene.show(0);
  run(2);
  expect(video.playing).toBe(false);
  expect(video.currentTime).toBe(held);
});

test('a page left halfway carries on from there', () => {
  scene.show(0);
  run(5);
  const left = video.currentTime;
  scene.pause();
  scene.show(0);
  expect(video.currentTime).toBe(left);
  expect(video.playing).toBe(true);
});

test('turning a page during a recitation leaves the phone\'s audio to the recitation', () => {
  scene.hear(true);
  phone.recitation = true;
  scene.show(0);
  run(3);
  scene.show(1);
  run(3);
  expect(phone.ambient).toBe(0);
  expect(sound.playing).toBe(false);
});

test('the sound starts where the picture is, and stops with it', () => {
  scene.hear(true);
  scene.show(1);
  run(2);
  expect(sound.playing).toBe(true);
  expect(sound.at).toBeCloseTo(stops[1].start + 0.4, 0);
  run(12);
  expect(sound.playing).toBe(false);
});

test('the sound is never heard while expo-video holds the audio session, which ignores the silent switch', () => {
  scene.hear(true);
  scene.show(0);
  let heard = 0;
  for (let i = 0; i < 300; i++) {
    if (i === 150) scene.show(1);
    run(0.1);
    if (sound.playing) heard++;
    expect(sound.playing && phone.silentSwitchIgnored, `tick ${i}`).toBe(false);
  }
  expect(heard).toBeGreaterThan(0);
});
