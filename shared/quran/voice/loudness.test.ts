import { describe, expect, it } from 'vitest';
import { createLoudness } from './loudness';
import { SAMPLE_RATE } from './logMel';

const sound = (level: number) => Float32Array.from({ length: SAMPLE_RATE / 10 }, (_, at) => (at % 2 ? 1 : -1) * 10 ** (level / 20));

describe('the waves of a voice', () => {
  it('stay still in a noisy room, and move with the voice and between its words', () => {
    const loudness = createLoudness(SAMPLE_RATE);
    const heard = (level: number, tenths: number) => Array.from({ length: tenths }, () => loudness(sound(level)));
    expect(heard(-38, 20)).toEqual(Array(20).fill(0));
    const voice = heard(-20, 60);
    expect(voice[0]).toBeGreaterThan(0.5);
    expect(voice.at(-1)).toBeGreaterThan(0.5);
    expect(heard(-38, 5)).toEqual(Array(5).fill(0));
  });

  it('move from the first word when the person speaks at once', () => {
    expect(createLoudness(SAMPLE_RATE)(sound(-20))).toBeGreaterThan(0.5);
  });
});
