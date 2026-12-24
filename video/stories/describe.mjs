import fs from 'node:fs';
import path from 'node:path';
import { AYAT } from './texts.mjs';

const [story, film, coverPage] = process.argv.slice(2);
const { stops, texts, meanings, darkInk } = JSON.parse(fs.readFileSync(film, 'utf8'));
const [surah, first] = AYAT[story];
const digits = (text) => Number(text.replace(/[٠-٩]/g, (digit) => '٠١٢٣٤٥٦٧٨٩'.indexOf(digit)));

function placeOf(text, phrase, ayah) {
  const spoken = phrase.split(/\s+/);
  const tokens = text.split(/\s+/).filter((token) => token !== '۞');
  let word = 0;
  for (let i = 0; i < tokens.length; i++) {
    if (spoken.every((each, k) => tokens[i + k] === each)) return { ayah, word };
    if (/^[٠-٩]+$/.test(tokens[i])) {
      ayah++;
      word = 0;
    } else word++;
  }
  throw new Error(`${story}: «${phrase}» is not on its page`);
}

let from = first;
const pages = texts.map((text, i) => {
  const to = digits(text.match(/[٠-٩]+(?=\s*$)/)?.[0] ?? '');
  if (!to) throw new Error(`${story}: page ${i + 1} does not end with an ayah number`);
  const page = { from, to, ...stops[i], darkInk: darkInk[i], meanings: meanings[i].map(([phrase, meaning]) => ({ ...placeOf(text, phrase, from), phrase, meaning })) };
  from = to + 1;
  return page;
});
const out = path.join(import.meta.dirname, '../../shared/scenes/drawn');
fs.mkdirSync(out, { recursive: true });
fs.writeFileSync(path.join(out, `${story}.json`), `${JSON.stringify({ id: story, surah, pages }, null, 1)}\n`);

const layers = JSON.parse(fs.readFileSync(path.join(film.replace(/\.json$/, ''), 'layers.json'), 'utf8'));
const phone = path.join(import.meta.dirname, '../../mobile/src/components/scenes/drawn');
fs.writeFileSync(path.join(phone, `${story}.places.json`), `[\n${Object.values(layers).map((page) => JSON.stringify(page)).join(',\n')}\n]\n`);
const asset = (file) => `require('../../../../assets/scenes/${story}${file}') as number`;
const sheets = [...new Set(Object.values(layers).flatMap((page) => Object.values(page).map(([sheet]) => sheet))), 'paper'];
fs.writeFileSync(
  path.join(phone, `${story}.ts`),
  `import type { SceneAssets } from './assets';
import places from './${story}.places.json';

export const ${story}: SceneAssets = {
  sound: ${asset('.m4a')},
  cover: ${Number(coverPage) - 1},
  stills: [
${stops.map((_, i) => `    ${asset(`-${i + 1}.jpg`)},`).join('\n')}
  ],
  sheets: {
${sheets.map((sheet) => `    ${sheet}: ${asset(`-${sheet}.webp`)},`).join('\n')}
  },
  places: places as unknown as SceneAssets['places'],
};
`,
);
