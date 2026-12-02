// see docs/quality/contrast.md
type Rgba = { r: number; g: number; b: number; a: number };
export type Lab = [number, number, number];

export function parseHex(colour: string): Rgba {
  const body = colour.replace(/^#/, '');
  if (!/^([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test(body)) throw new Error(`Not a hex colour: ${colour}`);
  const full = body.length <= 4 ? [...body].map(digit => digit + digit).join('') : body;
  const [r, g, b, a = 255] = (full.match(/../g) ?? []).map(pair => parseInt(pair, 16));
  return { r, g, b, a: a / 255 };
}

const toHex = (value: number) => Math.round(value).toString(16).padStart(2, '0');

export function over(top: string, under: string): string {
  const front = parseHex(top);
  const back = parseHex(under);
  if (back.a < 1) throw new Error(`Cannot lay a colour over a see-through one: ${under}`);
  const mix = (key: 'r' | 'g' | 'b') => front[key] * front.a + back[key] * (1 - front.a);
  return `#${toHex(mix('r'))}${toHex(mix('g'))}${toHex(mix('b'))}`;
}

const linear = (channel: number) => {
  const c = channel / 255;
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
};

const SRGB_TO_XYZ = [
  [0.4124, 0.3576, 0.1805],
  [0.2126, 0.7152, 0.0722],
  [0.0193, 0.1192, 0.9505],
];
const toXyz = (rgb: number[]) => SRGB_TO_XYZ.map(row => row.reduce((sum, weight, i) => sum + weight * rgb[i], 0));
const WHITE = toXyz([1, 1, 1]);

export function luminance(colour: string): number {
  const { r, g, b, a } = parseHex(colour);
  if (a < 1) throw new Error(`Lay ${colour} over its background first`);
  return toXyz([r, g, b].map(linear))[1];
}

export function contrastRatio(one: string, two: string): number {
  const [light, dark] = [luminance(one), luminance(two)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
}

export function toLab(colour: string): Lab {
  const { r, g, b, a } = parseHex(colour);
  if (a < 1) throw new Error(`Lay ${colour} over its background first`);
  const [lr, lg, lb] = [r, g, b].map(linear);
  const xyz = toXyz([lr, lg, lb]).map((value, i) => value / WHITE[i]);
  const f = (t: number) => (t > 216 / 24389 ? Math.cbrt(t) : (24389 / 27 * t + 16) / 116);
  const [fx, fy, fz] = xyz.map(f);
  return [116 * fy - 16, 500 * (fx - fy), 200 * (fy - fz)];
}

const degrees = (radians: number) => (radians * 180) / Math.PI;
const radians = (deg: number) => (deg * Math.PI) / 180;
const hueOf = (b: number, a: number) => (a === 0 && b === 0 ? 0 : (degrees(Math.atan2(b, a)) + 360) % 360);

export function deltaE2000([L1, a1, b1]: Lab, [L2, a2, b2]: Lab): number {
  const meanC = (Math.hypot(a1, b1) + Math.hypot(a2, b2)) / 2;
  const G = 0.5 * (1 - Math.sqrt(meanC ** 7 / (meanC ** 7 + 25 ** 7)));
  const [ap1, ap2] = [(1 + G) * a1, (1 + G) * a2];
  const [C1, C2] = [Math.hypot(ap1, b1), Math.hypot(ap2, b2)];
  const [h1, h2] = [hueOf(b1, ap1), hueOf(b2, ap2)];
  const dL = L2 - L1;
  const dC = C2 - C1;
  const turn = h2 - h1;
  const dh = C1 * C2 === 0 ? 0 : turn > 180 ? turn - 360 : turn < -180 ? turn + 360 : turn;
  const dH = 2 * Math.sqrt(C1 * C2) * Math.sin(radians(dh / 2));
  const meanL = (L1 + L2) / 2;
  const meanCp = (C1 + C2) / 2;
  const meanH = C1 * C2 === 0 ? h1 + h2 : Math.abs(h1 - h2) <= 180 ? (h1 + h2) / 2 : h1 + h2 < 360 ? (h1 + h2 + 360) / 2 : (h1 + h2 - 360) / 2;
  const T = 1 - 0.17 * Math.cos(radians(meanH - 30)) + 0.24 * Math.cos(radians(2 * meanH))
    + 0.32 * Math.cos(radians(3 * meanH + 6)) - 0.2 * Math.cos(radians(4 * meanH - 63));
  const SL = 1 + (0.015 * (meanL - 50) ** 2) / Math.sqrt(20 + (meanL - 50) ** 2);
  const SC = 1 + 0.045 * meanCp;
  const SH = 1 + 0.015 * meanCp * T;
  const RT = -2 * Math.sqrt(meanCp ** 7 / (meanCp ** 7 + 25 ** 7)) * Math.sin(radians(60 * Math.exp(-(((meanH - 275) / 25) ** 2))));
  return Math.sqrt((dL / SL) ** 2 + (dC / SC) ** 2 + (dH / SH) ** 2 + RT * (dC / SC) * (dH / SH));
}

export const colourDistance = (one: string, two: string) => deltaE2000(toLab(one), toLab(two));
