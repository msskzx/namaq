import { describe, expect, it } from 'vitest';
import { logMel, MEL_BINS, MelStream, SAMPLE_RATE } from './logMel';
import reference from './chirpMel.fixture.json';

const TOLERANCE = 1e-3;
const seconds = reference.mel[0].length / 100;
const chirp = Float32Array.from({ length: Math.round(seconds * SAMPLE_RATE) }, (_, at) => {
  const t = at / SAMPLE_RATE;
  return 0.3 * Math.sin(2 * Math.PI * (200 + 3000 * t) * t) + 0.05 * Math.sin(2 * Math.PI * 90 * t);
});

const worst = (mel: Float32Array, frames: number, from = 0, to = frames) => {
  let most = 0;
  for (let m = 0; m < MEL_BINS; m++) for (let f = from; f < to; f++) most = Math.max(most, Math.abs(mel[m * frames + f] - reference.mel[m][f]));
  return most;
};

describe('the sound front end the model was trained on', () => {
  it('matches Whisper log-mel features', () => {
    const { mel, frames } = logMel(chirp);
    expect(frames).toBe(reference.mel[0].length);
    expect(worst(mel, frames)).toBeLessThan(TOLERANCE);
  });

  it('gives the same features when the microphone sends the sound in pieces', () => {
    const stream = new MelStream();
    const piece = SAMPLE_RATE / 50;
    for (let at = 0; at < chirp.length; at += piece) stream.push(chirp.subarray(at, at + piece));
    const { mel, frames } = stream.since(0);
    expect(frames).toBeGreaterThan(0);
    expect(worst(mel, frames)).toBeLessThan(TOLERANCE);
  });
});
