import fs from 'node:fs';
import path from 'node:path';
import { pack } from './pack.mjs';

const [story, film, coverPage] = process.argv.slice(2);
const layers = JSON.parse(fs.readFileSync(path.join(film.replace(/\.json$/, ''), 'layers.json'), 'utf8'));
const phone = path.join(import.meta.dirname, '../../mobile/src/components/scenes/drawn');
fs.writeFileSync(path.join(phone, `${story}.places.json`), `[\n${Object.values(layers).map((page) => JSON.stringify(page)).join(',\n')}\n]\n`);
const work = film.replace(/\.json$/, '');
const app = path.join(import.meta.dirname, '../../mobile/assets/scenes');
const names = [...new Set(Object.values(layers).flatMap((page) => Object.values(page).map(([sheet]) => sheet)))];
if (fs.existsSync(path.join(work, 'paper.webp'))) names.push('paper');
const places = pack(Object.fromEntries(names.map((name) => [name, path.join(work, `${name}.webp`)])), path.join(app, `layers/${story}.pack`));
const asset = (file) => `require('../../../../assets/scenes/${file}') as number`;
fs.writeFileSync(
  path.join(phone, `${story}.ts`),
  `import type { SceneAssets } from './assets';
import places from './${story}.places.json';

export const ${story}: SceneAssets = {
  sound: ${asset(`${story}.m4a`)},
  cover: ${asset(`${story}.jpg`)},
  coverPage: ${Number(coverPage) - 1},
  sheets: {
    file: ${asset(`layers/${story}.pack`)},
    places: { ${Object.entries(places).map(([name, place]) => `${name}: [${place.join(', ')}]`).join(', ')} },
  },
  places: places as unknown as SceneAssets['places'],
};
`,
);
