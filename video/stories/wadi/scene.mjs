import fs from 'node:fs';
import path from 'node:path';
import { pack } from '../pack.mjs';

const [work] = process.argv.slice(2);
const root = path.join(import.meta.dirname, '../../..');
const phone = path.join(root, 'mobile/src/components/scenes/drawn');
const written = path.join(root, 'shared/scenes/drawn/wadi.json');
const PICTURES = [['dry'], ['dry', 'storm'], ['day', 'foam'], ['dusk', 'fire'], ['day', 'part'], ['day', 'part', 'shore'], ['day', 'green'], ['storm'], ['green']];
const LIGHT_OF_PAGE = ['dry', 'dry', 'storm', 'day', 'dusk', 'day', 'day', 'green', 'storm', 'day', 'green'];
const PART_OF_PAGE = [0, 0, 1, 2, 3, 4, 5, 6, 1, 2, 6];
const SECONDS = 8;
const LIGHTEST = 40;

const painted = JSON.parse(fs.readFileSync(path.join(work, 'painted.json'), 'utf8'));
const places = pack(Object.fromEntries(Object.keys(painted).map((name) => [name, path.join(work, `${name}.webp`)])), path.join(root, 'mobile/assets/scenes/layers/wadi.pack'));
const placed = (name) => {
  const [left, top, right, bottom] = painted[name].box, size = [right - left, bottom - top];
  return [name, [name, 0, 0, ...size, left, top, ...size]];
};
fs.writeFileSync(path.join(phone, 'wadi.places.json'), `[\n${PICTURES.map((names) => JSON.stringify(Object.fromEntries(names.map(placed)))).join(',\n')}\n]\n`);

const asset = (file) => `require('../../../../assets/scenes/${file}') as number`;
fs.writeFileSync(
  path.join(phone, 'wadi.ts'),
  `import type { SceneAssets } from './assets';
import places from './wadi.places.json';

export const wadi: SceneAssets = {
  sound: ${asset('wadi.m4a')},
  cover: ${asset('wadi.jpg')},
  coverPage: 3,
  sheets: {
    file: ${asset('layers/wadi.pack')},
    places: { ${Object.entries(places).map(([name, place]) => `${name}: [${place.join(', ')}]`).join(', ')} },
  },
  places: places as unknown as SceneAssets['places'],
};
`,
);

const scene = JSON.parse(fs.readFileSync(written, 'utf8'));
scene.pages = scene.pages.map((page, i) => {
  const { veil } = painted[LIGHT_OF_PAGE[i]], start = PART_OF_PAGE[i] * SECONDS;
  const dimmed = Math.min(1, LIGHTEST / (0.299 * veil[0] + 0.587 * veil[1] + 0.114 * veil[2]));
  return { ...page, start: start + 0.5, stop: start + SECONDS - 0.5, darkInk: false, veil: veil.map((v) => Math.round(v * dimmed)) };
});
fs.writeFileSync(written, `${JSON.stringify(scene, null, 1)}\n`);
