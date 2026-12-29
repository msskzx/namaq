import fs from 'node:fs';
import path from 'node:path';
import { pack } from '../pack.mjs';

const [work] = process.argv.slice(2);
const root = path.join(import.meta.dirname, '../../..');
const phone = path.join(root, 'mobile/src/components/scenes/drawn');
const written = path.join(root, 'shared/scenes/drawn/fatiha.json');
const [WIDTH, HEIGHT] = [1080, 1920];
const LIGHTEST = 40;
const SOUND = { start: 1, stop: 44 };

const scene = JSON.parse(fs.readFileSync(written, 'utf8'));
const painted = JSON.parse(fs.readFileSync(path.join(work, 'painted.json'), 'utf8'));
const lights = Object.keys(painted);
const pagesALight = scene.pages.length / (lights.length - 1);
const roadOf = (light) => `road${light[0].toUpperCase()}${light.slice(1)}`;
const walked = lights.slice(1);
const places = pack(
  Object.fromEntries([...lights.map((light) => [light, path.join(work, `land-${light}.webp`)]), ...walked.map((light) => [roadOf(light), path.join(work, `road-${light}.webp`)])]),
  path.join(root, 'mobile/assets/scenes/layers/fatiha.pack'),
);
const layers = Object.fromEntries([
  ...lights.map((light) => [light, [light, 0, 0, WIDTH, HEIGHT, 0, 0, WIDTH, HEIGHT]]),
  ...walked.map((light) => {
    const [left, top, right, bottom] = painted[light].road, size = [right - left, bottom - top];
    return [roadOf(light), [roadOf(light), 0, 0, ...size, left, top, ...size]];
  }),
]);
fs.writeFileSync(path.join(phone, 'fatiha.places.json'), `[\n${JSON.stringify(layers)}\n]\n`);

const asset = (file) => `require('../../../../assets/scenes/${file}') as number`;
fs.writeFileSync(
  path.join(phone, 'fatiha.ts'),
  `import type { SceneAssets } from './assets';
import places from './fatiha.places.json';

export const fatiha: SceneAssets = {
  sound: ${asset('fatiha.m4a')},
  cover: ${asset('fatiha.jpg')},
  coverPage: ${scene.pages.length - 1},
  sheets: {
    file: ${asset('layers/fatiha.pack')},
    places: { ${Object.entries(places).map(([name, place]) => `${name}: [${place.join(', ')}]`).join(', ')} },
  },
  places: places as unknown as SceneAssets['places'],
};
`,
);

scene.pages = scene.pages.map((page, i) => {
  const at = (i + 1) / pagesALight, from = Math.min(Math.floor(at), lights.length - 2);
  const [a, b] = [painted[lights[from]].veil, painted[lights[from + 1]].veil];
  const sky = a.map((v, k) => v + (b[k] - v) * (at - from));
  const dimmed = Math.min(1, LIGHTEST / (0.299 * sky[0] + 0.587 * sky[1] + 0.114 * sky[2]));
  return { ...page, ...SOUND, darkInk: false, veil: sky.map((v) => Math.round(v * dimmed)) };
});
fs.writeFileSync(written, `${JSON.stringify(scene, null, 1)}\n`);
