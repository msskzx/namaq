import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { SceneSound } from './sceneSound';

const phone = { recitation: false, ambient: 0, players: 0, hush: () => {} };
const player = { volume: 0, playing: false, currentTime: 0, play() { this.playing = true; }, pause() { this.playing = false; }, async seekTo(at: number) { this.currentTime = at; }, remove() { phone.players--; } };
vi.mock('expo-audio', () => ({ createAudioPlayer: () => { phone.players++; return player; } }));
vi.mock('./listen', () => ({ reciting: () => phone.recitation, onReciting: (hush: () => void) => { phone.hush = hush; return () => {}; }, setAmbientAudioMode: () => { phone.ambient++; } }));

const parts = [{ start: 2, stop: 10 }, { start: 11, stop: 20 }];
let sound: SceneSound;
const run = async (seconds: number, each = () => {}) => {
  for (let i = 0; i < seconds * 10; i++) {
    if (player.playing) player.currentTime += 0.1;
    await vi.advanceTimersByTimeAsync(100);
    each();
  }
};
beforeEach(() => { vi.useFakeTimers(); Object.assign(player, { volume: 0, playing: false, currentTime: 0 }); Object.assign(phone, { recitation: false, ambient: 0, players: 0 }); sound = new SceneSound(1, parts); sound.hear(true); });
afterEach(() => { sound.release(); vi.useRealTimers(); });

test('a page plays its own part of the sound over and over, as long as the reader stays', async () => {
  sound.show(0);
  let heard = 0;
  await run(40, () => {
    if (player.volume > 0) { heard++; expect(player.currentTime).toBeGreaterThanOrEqual(parts[0].start); expect(player.currentTime).toBeLessThan(parts[0].stop); }
  });
  expect(heard).toBeGreaterThan(250);
});

test('turning the page fades the sound out before the next part starts', async () => {
  sound.show(0);
  await run(4);
  sound.show(1);
  let before = player.currentTime;
  await run(4, () => {
    if (Math.abs(player.currentTime - before) > 1) expect(player.volume).toBeLessThan(0.2);
    before = player.currentTime;
  });
  expect(player.currentTime).toBeGreaterThan(parts[1].start);
  expect(player.volume).toBe(1);
});

test('the sound sets the mode that follows the silent switch before it plays, and never during a recitation', async () => {
  phone.recitation = true;
  sound.show(0);
  await run(3);
  expect(phone.ambient).toBe(0);
  expect(player.playing).toBe(false);
  phone.recitation = false;
  await run(3);
  expect(phone.ambient).toBe(1);
  expect(player.playing).toBe(true);
});

test('leaving the scene stops the sound at once', async () => {
  sound.show(0);
  await run(3);
  sound.pause();
  expect(player.playing).toBe(false);
});

test('the sound is off the moment an ayah starts, with no fade under its first word', async () => {
  sound.show(0);
  await run(3);
  phone.recitation = true;
  phone.hush();
  expect(player.playing).toBe(false);
  await run(3, () => expect(player.playing).toBe(false));
});

test('leaving the scene lets its player go, and coming back plays again', async () => {
  sound.show(0);
  await run(3);
  sound.release();
  expect(phone.players).toBe(0);
  sound.show(0);
  await run(3);
  expect(phone.players).toBe(1);
  expect(player.playing).toBe(true);
});

test('a sound that cannot be moved is reported once and tried again on the next page', async () => {
  const seek = vi.spyOn(player, 'seekTo').mockRejectedValue(new Error('no sound'));
  sound.show(0);
  await run(3);
  expect(seek).toHaveBeenCalledTimes(1);
  sound.show(1);
  await run(3);
  expect(seek).toHaveBeenCalledTimes(2);
  seek.mockRestore();
});
