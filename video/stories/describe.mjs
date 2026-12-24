import fs from 'node:fs';
import path from 'node:path';
import { pack } from './pack.mjs';
import { AYAT, HADITH, STOPS_EARLY } from './texts.mjs';

const [story, film, coverPage] = process.argv.slice(2);
const { stops, texts, meanings, darkInk, title, isnad } = JSON.parse(fs.readFileSync(film, 'utf8'));

const digits = (text) => Number(text.replace(/[٠-٩]/g, (digit) => '٠١٢٣٤٥٦٧٨٩'.indexOf(digit)));

function placeOf(text, phrase, ayah, skip) {
  const spoken = phrase.split(/\s+/);
  const tokens = text.split(/\s+/).filter((token) => token !== '۞');
  let word = skip;
  for (let i = 0; i < tokens.length; i++) {
    if (spoken.every((each, k) => tokens[i + k] === each)) return { ayah, word };
    if (/^[٠-٩]+$/.test(tokens[i])) {
      ayah++;
      word = 0;
    } else word++;
  }
  throw new Error(`${story}: «${phrase}» is not on its page`);
}

function ayat([surah, first]) {
  let from = first;
  let skip = 0;
  const pages = texts.map((text, i) => {
    const tokens = text.split(/\s+/).filter((token) => token && token !== '۞');
    const ends = tokens.flatMap((token, at) => (/^[٠-٩]+$/.test(token) ? [at] : []));
    const left = tokens.length - 1 - (ends.at(-1) ?? -1);
    const to = left ? (ends.length ? digits(tokens[ends.at(-1)]) + 1 : from) : digits(tokens.at(-1));
    const until = ends.length ? left : skip + left;
    const page = {
      from,
      to,
      ...(skip && { skip }),
      ...(left && { until }),
      ...stops[i],
      darkInk: darkInk[i],
      meanings: meanings[i].map(([phrase, meaning]) => ({ ...placeOf(text, phrase, from, skip), phrase, meaning: meaning.replace(/^«(.*)»$/, '$1') })),
    };
    from = left ? to : to + 1;
    skip = left ? until : 0;
    return page;
  });
  if (skip) throw new Error(`${story}: the last page does not end with an ayah number`);
  return { surah, pages };
}

function hadith([book, number]) {
  const early = STOPS_EARLY.includes(story);
  let from = 0;
  const pages = texts.map((text, i) => {
    const until = from + (early && i === texts.length - 1 ? text.replace(/\s*…»$/, '') : text).split(/\s+/).filter(Boolean).length;
    const page = { words: [from, until], isnad: i < isnad, ...stops[i], darkInk: darkInk[i] };
    from = until;
    return page;
  });
  return { title, book, hadith: number, whole: !early, pages };
}

const out = path.join(import.meta.dirname, '../../shared/scenes/drawn');
fs.mkdirSync(out, { recursive: true });
fs.writeFileSync(path.join(out, `${story}.json`), `${JSON.stringify({ id: story, ...(AYAT[story] ? ayat(AYAT[story]) : hadith(HADITH[story])) }, null, 1)}\n`);

const layers = JSON.parse(fs.readFileSync(path.join(film.replace(/\.json$/, ''), 'layers.json'), 'utf8'));
const phone = path.join(import.meta.dirname, '../../mobile/src/components/scenes/drawn');
fs.writeFileSync(path.join(phone, `${story}.places.json`), `[\n${Object.values(layers).map((page) => JSON.stringify(page)).join(',\n')}\n]\n`);
const work = film.replace(/\.json$/, '');
const app = path.join(import.meta.dirname, '../../mobile/assets/scenes');
const names = [...new Set(Object.values(layers).flatMap((page) => Object.values(page).map(([sheet]) => sheet)))];
if (fs.existsSync(path.join(work, 'paper.webp'))) names.push('paper');
const places = pack(Object.fromEntries(names.map((name) => [name, path.join(work, `${name}.webp`)])), path.join(app, `${story}.pack`));
const asset = (ending) => `require('../../../../assets/scenes/${story}.${ending}') as number`;
fs.writeFileSync(
  path.join(phone, `${story}.ts`),
  `import type { SceneAssets } from './assets';
import places from './${story}.places.json';

export const ${story}: SceneAssets = {
  sound: ${asset('m4a')},
  cover: ${asset('jpg')},
  coverPage: ${Number(coverPage) - 1},
  sheets: {
    file: ${asset('pack')},
    places: { ${Object.entries(places).map(([name, place]) => `${name}: [${place.join(', ')}]`).join(', ')} },
  },
  places: places as unknown as SceneAssets['places'],
};
`,
);
