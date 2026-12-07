import { describe, expect, it } from 'vitest';
import { createResampler } from './resample';
import { SAMPLE_RATE } from './logMel';

const tone = (rate: number, hz: number, seconds: number, channels = 1) =>
  Float32Array.from({ length: rate * seconds * channels }, (_, at) => Math.sin(2 * Math.PI * hz * Math.floor(at / channels) / rate));
const crossings = (samples: Float32Array) => samples.reduce((count, sample, at) => count + (at > 0 && Math.sign(sample) !== Math.sign(samples[at - 1]) ? 1 : 0), 0);

describe('microphone sound brought to the rate the model hears', () => {
  it('keeps the pitch and the length whatever rate and channels the phone gives, sent in pieces', () => {
    const HZ = 440;
    for (const [rate, channels] of [[48_000, 1], [44_100, 2], [SAMPLE_RATE, 1]]) {
      const resample = createResampler(rate, channels);
      const sound = tone(rate, HZ, 1, channels);
      const piece = 1024 * channels;
      const parts: Float32Array[] = [];
      for (let at = 0; at < sound.length; at += piece) parts.push(resample(sound.subarray(at, at + piece)));
      const out = Float32Array.from(parts.flatMap(part => [...part]));
      expect(Math.abs(out.length - SAMPLE_RATE), `${rate} Hz`).toBeLessThanOrEqual(2);
      expect(Math.abs(crossings(out) - 2 * HZ), `${rate} Hz`).toBeLessThanOrEqual(2);
    }
  });
});
