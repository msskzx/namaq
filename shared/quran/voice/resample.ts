import { SAMPLE_RATE } from './logMel';

export function createResampler(rate: number, channels: number) {
  const step = rate / SAMPLE_RATE;
  let position = 0;
  let carry = new Float32Array(0);
  return (interleaved: Float32Array): Float32Array => {
    const frames = Math.floor(interleaved.length / channels);
    const mono = new Float32Array(carry.length + frames);
    mono.set(carry);
    for (let frame = 0; frame < frames; frame++) {
      let sum = 0;
      for (let channel = 0; channel < channels; channel++) sum += interleaved[frame * channels + channel];
      mono[carry.length + frame] = sum / channels;
    }
    if (step === 1) return mono;
    const width = Math.max(1, Math.round(step));
    const out: number[] = [];
    for (; position + width <= mono.length; position += step) {
      const start = Math.floor(position);
      let sum = 0;
      for (let at = start; at < start + width; at++) sum += mono[at];
      out.push(sum / width);
    }
    const kept = Math.floor(position);
    carry = mono.slice(kept);
    position -= kept;
    return Float32Array.from(out);
  };
}
