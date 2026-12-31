export const SAMPLE_RATE = 16_000;
export const MEL_BINS = 80;
const WINDOW = 400;
const HOP = 160;
const HALF = WINDOW / 2;
const BINS = HALF + 1;
const FLOOR = 1e-10;
const RANGE = 8;

function melScale(hz: number): number {
  const linear = 3 * hz / 200;
  return hz >= 1000 ? 15 + Math.log(hz / 1000) / (Math.log(6.4) / 27) : linear;
}

function hzScale(mel: number): number {
  return mel >= 15 ? 1000 * Math.exp((Math.log(6.4) / 27) * (mel - 15)) : 200 * mel / 3;
}

type Filter = { start: number; weights: Float32Array };
const filters: Filter[] = (() => {
  const top = melScale(SAMPLE_RATE / 2);
  const points = Array.from({ length: MEL_BINS + 2 }, (_, at) => hzScale(top * at / (MEL_BINS + 1)));
  return Array.from({ length: MEL_BINS }, (_, mel) => {
    const row = new Float32Array(BINS);
    const norm = 2 / (points[mel + 2] - points[mel]);
    for (let bin = 0; bin < BINS; bin++) {
      const hz = bin * SAMPLE_RATE / WINDOW;
      const rising = (hz - points[mel]) / (points[mel + 1] - points[mel]);
      const falling = (points[mel + 2] - hz) / (points[mel + 2] - points[mel + 1]);
      row[bin] = Math.max(0, Math.min(rising, falling)) * norm;
    }
    const start = row.findIndex(weight => weight > 0);
    return { start, weights: row.slice(start, row.findLastIndex(weight => weight > 0) + 1) };
  });
})();

const hann = Float32Array.from({ length: WINDOW }, (_, at) => 0.5 - 0.5 * Math.cos(2 * Math.PI * at / WINDOW));
const cosTable = Float64Array.from({ length: WINDOW }, (_, at) => Math.cos(2 * Math.PI * at / WINDOW));
const sinTable = Float64Array.from({ length: WINDOW }, (_, at) => -Math.sin(2 * Math.PI * at / WINDOW));
const RADICES = [5, 5, 2, 2, 2];
const sumRe = new Float64Array(5);
const sumIm = new Float64Array(5);

function fft(re: Float64Array, im: Float64Array, offset: number, stride: number, size: number, outRe: Float64Array, outIm: Float64Array, out: number, depth: number) {
  if (size === 1) {
    outRe[out] = re[offset];
    outIm[out] = im[offset];
    return;
  }
  const radix = RADICES[depth];
  const part = size / radix;
  for (let r = 0; r < radix; r++) fft(re, im, offset + r * stride, stride * radix, part, outRe, outIm, out + r * part, depth + 1);
  const step = WINDOW / size;
  for (let k = 0; k < part; k++) {
    for (let q = 0; q < radix; q++) {
      let accRe = 0;
      let accIm = 0;
      for (let r = 0; r < radix; r++) {
        const turn = (r * (k + q * part) * step) % WINDOW;
        const xRe = outRe[out + r * part + k];
        const xIm = outIm[out + r * part + k];
        accRe += xRe * cosTable[turn] - xIm * sinTable[turn];
        accIm += xRe * sinTable[turn] + xIm * cosTable[turn];
      }
      sumRe[q] = accRe;
      sumIm[q] = accIm;
    }
    for (let q = 0; q < radix; q++) {
      outRe[out + q * part + k] = sumRe[q];
      outIm[out + q * part + k] = sumIm[q];
    }
  }
}

function reflect(samples: ArrayLike<number>, at: number, length: number): number {
  const last = length - 1;
  if (at < 0) return samples[-at];
  if (at > last) return samples[2 * last - at];
  return samples[at];
}

const even = new Float64Array(HALF);
const odd = new Float64Array(HALF);
const mixedRe = new Float64Array(HALF);
const mixedIm = new Float64Array(HALF);
const power = new Float64Array(BINS);

function frameLogs(samples: ArrayLike<number>, length: number, at: number, into: Float32Array, offset: number) {
  const start = at * HOP - HALF;
  for (let i = 0; i < HALF; i++) {
    even[i] = reflect(samples, start + 2 * i, length) * hann[2 * i];
    odd[i] = reflect(samples, start + 2 * i + 1, length) * hann[2 * i + 1];
  }
  fft(even, odd, 0, 1, HALF, mixedRe, mixedIm, 0, 0);
  for (let bin = 0; bin < BINS; bin++) {
    const here = bin % HALF;
    const mirror = (HALF - bin) % HALF;
    const evenRe = (mixedRe[here] + mixedRe[mirror]) / 2;
    const evenIm = (mixedIm[here] - mixedIm[mirror]) / 2;
    const oddRe = (mixedIm[here] + mixedIm[mirror]) / 2;
    const oddIm = (mixedRe[mirror] - mixedRe[here]) / 2;
    const re = evenRe + oddRe * cosTable[bin] - oddIm * sinTable[bin];
    const im = evenIm + oddRe * sinTable[bin] + oddIm * cosTable[bin];
    power[bin] = re * re + im * im;
  }
  for (let m = 0; m < MEL_BINS; m++) {
    let sum = 0;
    const { start, weights } = filters[m];
    for (let at = 0; at < weights.length; at++) sum += weights[at] * power[start + at];
    into[offset + m] = Math.log10(Math.max(sum, FLOOR));
  }
}

export const MAX_FRAMES = 3000;

function window(logs: Float32Array, from: number, to: number): { mel: Float32Array; frames: number } {
  const frames = Math.min(MAX_FRAMES, to - from - ((to - from) % 2));
  let peak = -Infinity;
  for (let at = from * MEL_BINS; at < (from + frames) * MEL_BINS; at++) peak = Math.max(peak, logs[at]);
  const mel = new Float32Array(MEL_BINS * frames);
  for (let f = 0; f < frames; f++) {
    for (let m = 0; m < MEL_BINS; m++) mel[m * frames + f] = (Math.max(logs[(from + f) * MEL_BINS + m], peak - RANGE) + 4) / 4;
  }
  return { mel, frames };
}

export function logMel(samples: Float32Array): { mel: Float32Array; frames: number } {
  const frames = Math.floor(samples.length / HOP);
  const logs = new Float32Array(frames * MEL_BINS);
  for (let f = 0; f < frames; f++) frameLogs(samples, samples.length, f, logs, f * MEL_BINS);
  return window(logs, 0, frames);
}

export class MelStream {
  private samples: Float32Array<ArrayBuffer> = new Float32Array(SAMPLE_RATE * 30);
  private length = 0;
  private logs: Float32Array<ArrayBuffer> = new Float32Array(MEL_BINS * MAX_FRAMES);
  private frames = 0;
  private dropped = 0;

  push(chunk: Float32Array) {
    this.samples = fit(this.samples, this.length, this.length + chunk.length);
    this.samples.set(chunk, this.length);
    this.length += chunk.length;
    const ready = Math.max(0, Math.floor((this.length - HALF) / HOP));
    this.logs = fit(this.logs, this.frames * MEL_BINS, ready * MEL_BINS);
    for (; this.frames < ready; this.frames++) frameLogs(this.samples, this.length, this.frames, this.logs, this.frames * MEL_BINS);
  }

  get seconds() {
    return (this.dropped * HOP + this.length) / SAMPLE_RATE;
  }

  since(seconds: number): { mel: Float32Array; frames: number; start: number } {
    const from = Math.min(this.frames, Math.max(0, Math.round(seconds * SAMPLE_RATE / HOP) - this.dropped));
    return { ...window(this.logs, from, this.frames), start: (this.dropped + from) * HOP / SAMPLE_RATE };
  }

  samplesSince(seconds: number): Float32Array {
    const from = Math.min(this.length, Math.max(0, Math.round(seconds * SAMPLE_RATE) - this.dropped * HOP));
    return this.samples.slice(from, this.length);
  }

  forget(seconds: number) {
    const drop = Math.min(this.frames - 1, Math.round(seconds * SAMPLE_RATE / HOP) - this.dropped - Math.ceil(WINDOW / HOP));
    if (drop <= 0) return;
    this.samples.copyWithin(0, drop * HOP, this.length);
    this.length -= drop * HOP;
    this.logs.copyWithin(0, drop * MEL_BINS, this.frames * MEL_BINS);
    this.frames -= drop;
    this.dropped += drop;
  }
}

function fit(buffer: Float32Array<ArrayBuffer>, used: number, needed: number): Float32Array<ArrayBuffer> {
  if (needed <= buffer.length) return buffer;
  const grown = new Float32Array(Math.max(buffer.length * 2, needed));
  grown.set(buffer.subarray(0, used));
  return grown;
}
