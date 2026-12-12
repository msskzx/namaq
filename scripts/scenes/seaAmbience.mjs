import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const RATE = 22050;
const SECONDS = 30;
const SEAM = 2;
const OUT = fileURLToPath(new URL('../../mobile/assets/sea-ambience.wav', import.meta.url));

function random(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296 * 2 - 1;
  };
}

function bandPass() {
  let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
  return (x, freq, q) => {
    const w = 2 * Math.PI * freq / RATE, alpha = Math.sin(w) / (2 * q), a0 = 1 + alpha;
    const y = (alpha * x - alpha * x2 - -2 * Math.cos(w) * y1 - (1 - alpha) * y2) / a0;
    x2 = x1; x1 = x; y2 = y1; y1 = y;
    return y;
  };
}

function lowPass() {
  let y = 0;
  return (x, freq) => { y += (1 - Math.exp(-2 * Math.PI * freq / RATE)) * (x - y); return y; };
}

function pink(next) {
  let b0 = 0, b1 = 0, b2 = 0;
  return () => {
    const w = next();
    b0 = 0.99765 * b0 + w * 0.099046;
    b1 = 0.963 * b1 + w * 0.2965164;
    b2 = 0.57 * b2 + w * 1.0526913;
    return (b0 + b1 + b2 + w * 0.1848) * 0.2;
  };
}

const cycle = (t, period, phase = 0) => Math.sin(2 * Math.PI * (t / period + phase));
const swell = (t, period, phase) => {
  const s = (t / period + phase) % 1;
  return s < 0.35 ? Math.pow(s / 0.35, 2) : Math.exp(-(s - 0.35) * 5);
};

function render() {
  const total = (SECONDS + SEAM) * RATE;
  const out = new Float32Array(total);
  const windNoise = pink(random(7)), surfNoise = random(11), rumbleNoise = random(13);
  const windBand = bandPass(), windBand2 = bandPass(), surf = lowPass(), surfHigh = lowPass(), rumble = lowPass();
  let brown = 0;
  for (let i = 0; i < total; i++) {
    const t = i / RATE;
    const sweep = 520 + 240 * cycle(t, 15) + 120 * cycle(t, 6, 0.3);
    const gust = 0.55 + 0.25 * cycle(t, 10, 0.1) + 0.2 * cycle(t, 7.5, 0.6);
    const n = windNoise();
    const wind = (windBand(n, sweep, 0.9) * 0.8 + windBand2(n, sweep * 2.1, 1.6) * 0.25) * gust * gust;
    const wash = 0.65 * swell(t, 7.5, 0) + 0.45 * swell(t, 10, 0.4) + 0.3 * swell(t, 6, 0.75);
    const s = surfNoise();
    const body = surf(s, 260 + 900 * wash);
    const hiss = s - surfHigh(s, 2200);
    const waves = body * wash * 1.4 + hiss * wash * wash * 0.06;
    brown = brown * 0.995 + rumbleNoise() * 0.02;
    const low = rumble(brown, 90) * 2.2 * (0.7 + 0.3 * wash);
    out[i] = wind * 0.9 + waves + low;
  }
  const loop = out.slice(0, SECONDS * RATE);
  const fade = SEAM * RATE;
  for (let i = 0; i < fade; i++) {
    const k = i / fade;
    loop[i] = loop[i] * Math.sin(k * Math.PI / 2) + out[SECONDS * RATE + i] * Math.cos(k * Math.PI / 2);
  }
  let peak = 0;
  for (const v of loop) peak = Math.max(peak, Math.abs(v));
  return loop.map(v => v / peak * 0.9);
}

function wav(samples) {
  const data = Buffer.alloc(samples.length * 2);
  samples.forEach((v, i) => data.writeInt16LE(Math.round(Math.max(-1, Math.min(1, v)) * 32767), i * 2));
  const head = Buffer.alloc(44);
  head.write('RIFF', 0); head.writeUInt32LE(36 + data.length, 4); head.write('WAVE', 8);
  head.write('fmt ', 12); head.writeUInt32LE(16, 16); head.writeUInt16LE(1, 20); head.writeUInt16LE(1, 22);
  head.writeUInt32LE(RATE, 24); head.writeUInt32LE(RATE * 2, 28); head.writeUInt16LE(2, 32); head.writeUInt16LE(16, 34);
  head.write('data', 36); head.writeUInt32LE(data.length, 40);
  return Buffer.concat([head, data]);
}

writeFileSync(OUT, wav(render()));
console.log(`wrote ${OUT}`);
