import fs from 'node:fs';
import path from 'node:path';
import { pack } from './pack.mjs';

const [from] = process.argv.slice(2);
const app = path.join(import.meta.dirname, '../../mobile');
const places = {};
for (const caliph of fs.readdirSync(from).sort()) {
  const folder = path.join(from, caliph);
  const files = fs.readdirSync(folder).filter((file) => file.endsWith('.webp')).sort();
  if (!files.length) throw new Error(`no layers in ${folder}`);
  places[caliph] = pack(Object.fromEntries(files.map((file) => [path.basename(file, '.webp'), path.join(folder, file)])), path.join(app, `assets/caliphs/${caliph}.pack`));
}
const lines = Object.entries(places).map(([caliph, layers]) => `  "${caliph}": {\n${Object.entries(layers).map(([name, place]) => `    "${name}": ${JSON.stringify(place)}`).join(',\n')}\n  }`);
fs.writeFileSync(path.join(app, 'src/components/caliphs/places.json'), `{\n${lines.join(',\n')}\n}\n`);
