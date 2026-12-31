import { expect, it } from 'vitest';
import { fbank, FBANK_BINS } from './fbank';
import { SAMPLE_RATE } from './logMel';
import reference from './chirpFbank.fixture.json';

const TOLERANCE = 0.02;
const seconds = reference.frames.length / 100;
const chirp = Float32Array.from({ length: Math.round(seconds * SAMPLE_RATE) }, (_, at) => {
  const t = at / SAMPLE_RATE;
  return 0.3 * Math.sin(2 * Math.PI * (200 + 3000 * t) * t) + 0.05 * Math.sin(2 * Math.PI * 90 * t);
});

it('gives the second model the features it was trained on', () => {
  const { features, frames } = fbank(chirp);
  expect(frames).toBe(reference.frames.length);
  const off = reference.frames.flatMap((bins, frame) => bins.map((value, bin) => Math.abs(value - features[frame * FBANK_BINS + bin])));
  expect(Math.max(...off)).toBeLessThan(TOLERANCE);
});
