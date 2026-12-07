import { describe, expect, it } from 'vitest';
import { createFollower, FORGET_SECONDS, type Listen, type WordEvent } from './follower';
import { SAMPLE_RATE } from './logMel';

const SYMBOLS = ['ب'];
const hearsNothing: Listen = async (_, frames) => {
  const out = Math.floor(frames / 2);
  const logprobs = new Float32Array(out * (SYMBOLS.length + 1));
  for (let frame = 0; frame < out; frame++) logprobs[frame * (SYMBOLS.length + 1) + 1] = -Infinity;
  return { logprobs, frames: out };
};
const hum = (seconds: number) => Float32Array.from({ length: seconds * SAMPLE_RATE }, (_, at) => 0.2 * Math.sin(2 * Math.PI * 150 * at / SAMPLE_RATE));

async function play(sound: Float32Array) {
  const follower = createFollower({ listen: hearsNothing, symbols: SYMBOLS });
  follower.follow(['بِسۡمِ'], { fresh: false });
  const events: { at: number; event: WordEvent }[] = [];
  const step = SAMPLE_RATE / 4;
  for (let at = 0; at < sound.length; at += step) {
    follower.hear(sound.subarray(at, at + step));
    for (const event of await follower.step()) events.push({ at: (at + step) / SAMPLE_RATE, event });
  }
  return events;
}

describe('a word the reciter does not say', () => {
  it('is revealed as forgotten after the agreed silence', async () => {
    const events = await play(new Float32Array((FORGET_SECONDS + 1) * SAMPLE_RATE));
    expect(events.map(({ event }) => event)).toEqual([{ word: 0, heard: 'forgotten' }]);
    expect(events[0].at).toBeGreaterThanOrEqual(FORGET_SECONDS);
  });

  it('is not given away while the reciter is still making sound', async () => {
    expect(await play(hum(FORGET_SECONDS + 1))).toEqual([]);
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
