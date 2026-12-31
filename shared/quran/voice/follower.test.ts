import { describe, expect, it } from 'vitest';
import { createFollower, FORGET_SECONDS, type Listen, type WordEvent } from './follower';
import { MAX_FRAMES, SAMPLE_RATE } from './logMel';

const SYMBOLS = ['ب'];
const heardAs = (says: (frame: number) => boolean): Listen => async (_, frames) => {
  const out = Math.floor(frames / 2);
  const logprobs = new Float32Array(out * (SYMBOLS.length + 1));
  for (let frame = 0; frame < out; frame++) logprobs[frame * (SYMBOLS.length + 1) + (says(frame) ? 0 : 1)] = -Infinity;
  return { logprobs, frames: out };
};
const hearsNothing = heardAs(() => false);
const hearsTheFirstWord = () => {
  let said = false;
  const once: Listen = (mel, frames) => heardAs(frame => !said && frame === 0)(mel, frames);
  return { listen: once, over: () => { said = true; } };
};
const hum = (seconds: number) => Float32Array.from({ length: seconds * SAMPLE_RATE }, (_, at) => 0.2 * Math.sin(2 * Math.PI * 150 * at / SAMPLE_RATE));

const silence = (seconds: number) => new Float32Array(seconds * SAMPLE_RATE);

async function play(listen: Listen, sounds: Float32Array[], onEvent: () => void = () => {}) {
  const follower = createFollower({ listen, symbols: SYMBOLS });
  follower.follow(['ب\u0650', 'ب\u0650'], { fresh: false });
  const events: { at: number; event: WordEvent }[] = [];
  const sound = Float32Array.from(sounds.flatMap(part => [...part]));
  const step = SAMPLE_RATE / 4;
  for (let at = 0; at < sound.length; at += step) {
    follower.hear(sound.subarray(at, at + step));
    for (const event of await follower.step()) {
      events.push({ at: (at + step) / SAMPLE_RATE, event });
      onEvent();
    }
  }
  return events;
}

describe('a reciter who has not begun', () => {
  it('is waited for, in silence and in a noisy room, with no word given away', async () => {
    expect(await play(hearsNothing, [silence(FORGET_SECONDS * 3)])).toEqual([]);
    expect(await play(hearsNothing, [hum(MAX_FRAMES / 100 + 2)])).toEqual([]);
  });
});

describe('a word the reciter does not say', () => {
  it('is revealed as forgotten after the agreed silence, once the reciting began', async () => {
    const { listen, over } = hearsTheFirstWord();
    const events = await play(listen, [hum(1), silence(FORGET_SECONDS + 1.5)], over);
    expect(events.map(({ event }) => event)).toEqual([{ word: 0, heard: 'right' }, { word: 1, heard: 'forgotten' }]);
    expect(events[1].at - 1).toBeGreaterThanOrEqual(FORGET_SECONDS);
  });

  it('is not given away while the reciter is still making sound', async () => {
    const { listen, over } = hearsTheFirstWord();
    const events = await play(listen, [hum(1), silence(1.5), hum(FORGET_SECONDS + 1)], over);
    expect(events.map(({ event }) => event)).toEqual([{ word: 0, heard: 'right' }]);
  });
});

describe('a new place to follow from', () => {
  it('drops what the model was hearing for the old place', async () => {
    let release: () => void = () => {};
    const waiting: Listen = (mel, frames) => new Promise(resolve => { release = () => resolve(hearsNothing(mel, frames)); });
    const follower = createFollower({ listen: waiting, symbols: SYMBOLS });
    follower.follow(['بِسۡمِ'], { fresh: false });
    follower.hear(new Float32Array((FORGET_SECONDS + 1) * SAMPLE_RATE));
    const heard = follower.step();
    follower.follow(['ٱللَّهِ'], { fresh: true });
    release();
    expect(await heard).toEqual([]);
  });
});
