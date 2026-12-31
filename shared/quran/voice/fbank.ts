import { SAMPLE_RATE } from './logMel';

export const FBANK_BINS = 80;
const WINDOW = 400;
const HOP = 160;
const SIZE = 512;
const PRE_EMPHASIS = 0.97;
const LOWEST = 20;
const HIGHEST = SAMPLE_RATE / 2 - 400;
const FLOOR = 2 ** -23;

const melOf = (hz: number) => 1127 * Math.log(1 + hz / 700);
const povey = Float64Array.from({ length: WINDOW }, (_, at) => (0.5 - 0.5 * Math.cos(2 * Math.PI * at / (WINDOW - 1))) ** 0.85);
const cosTable = Float64Array.from({ length: SIZE / 2 }, (_, at) => Math.cos(2 * Math.PI * at / SIZE));
const sinTable = Float64Array.from({ length: SIZE / 2 }, (_, at) => -Math.sin(2 * Math.PI * at / SIZE));
const reversed = Uint16Array.from({ length: SIZE }, (_, at) => parseInt(at.toString(2).padStart(Math.log2(SIZE), '0').split('').reverse().join(''), 2));

const filters = (() => {
  const low = melOf(LOWEST);
  const step = (melOf(HIGHEST) - low) / (FBANK_BINS + 1);
  return Array.from({ length: FBANK_BINS }, (_, band) => {
    const left = low + band * step;
    const weights = Array.from({ length: SIZE / 2 }, (_, bin) => {
      const mel = melOf(bin * SAMPLE_RATE / SIZE);
      return Math.max(0, Math.min((mel - left) / step, (left + 2 * step - mel) / step));
    });
    const from = weights.findIndex(weight => weight > 0);
    return { from, weights: Float64Array.from(weights.slice(from, weights.findLastIndex(weight => weight > 0) + 1)) };
  });
})();

function fft(re: Float64Array, im: Float64Array) {
  for (let size = 2; size <= SIZE; size *= 2) {
    const half = size / 2;
    for (let start = 0; start < SIZE; start += size) {
      for (let k = 0; k < half; k++) {
        const turn = k * SIZE / size;
        const a = start + k;
        const b = a + half;
        const xRe = re[b] * cosTable[turn] - im[b] * sinTable[turn];
        const xIm = re[b] * sinTable[turn] + im[b] * cosTable[turn];
        re[b] = re[a] - xRe;
        im[b] = im[a] - xIm;
        re[a] += xRe;
        im[a] += xIm;
      }
    }
  }
}

export function fbank(samples: Float32Array): { features: Float32Array; frames: number } {
  const frames = Math.floor((samples.length + HOP / 2) / HOP);
  const features = new Float32Array(frames * FBANK_BINS);
  const last = samples.length - 1;
  const sampleAt = (at: number) => samples[at < 0 ? Math.min(last, -at - 1) : at > last ? Math.max(0, 2 * last + 1 - at) : at];
  const frame = new Float64Array(WINDOW);
  const re = new Float64Array(SIZE);
  const im = new Float64Array(SIZE);
  for (let f = 0; f < frames; f++) {
    const start = f * HOP + HOP / 2 - WINDOW / 2;
    let sum = 0;
    for (let i = 0; i < WINDOW; i++) sum += frame[i] = sampleAt(start + i);
    const mean = sum / WINDOW;
    re.fill(0);
    im.fill(0);
    for (let i = 0; i < WINDOW; i++) re[reversed[i]] = (frame[i] - mean - PRE_EMPHASIS * (frame[Math.max(0, i - 1)] - mean)) * povey[i];
    fft(re, im);
    filters.forEach(({ from, weights }, band) => {
      let energy = 0;
      for (let i = 0; i < weights.length; i++) energy += weights[i] * (re[from + i] ** 2 + im[from + i] ** 2);
      features[f * FBANK_BINS + band] = Math.log(Math.max(energy, FLOOR));
    });
  }
  return { features, frames };
}
