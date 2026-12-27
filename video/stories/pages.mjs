import fs from 'node:fs';
import path from 'node:path';
import { AYAT, HADITH, SIYAR, STOPS_EARLY } from './texts.mjs';

const [story, film] = process.argv.slice(2);
const { stops, texts, meanings, darkInk, veils, title, isnad } = JSON.parse(fs.readFileSync(film, 'utf8'));

const out = path.join(import.meta.dirname, '../../shared/scenes/drawn', `${story}.json`);
const sound = path.join(import.meta.dirname, '../../mobile/assets/scenes', `${story}.m4a`);
const timed = fs.existsSync(sound) && fs.existsSync(out) ? JSON.parse(fs.readFileSync(out, 'utf8')).pages.map(({ start, stop }) => ({ start, stop })) : stops;
if (timed.length !== texts.length) throw new Error(`${story}: its sound was made for ${timed.length} pages. Delete ${sound} to make it again.`);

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
      ...timed[i],
      darkInk: darkInk[i],
      veil: veils[i],
      meanings: meanings[i].map(([phrase, meaning]) => ({ ...placeOf(text, phrase, from, skip), phrase, meaning: meaning.replace(/^«(.*)»$/, '$1') })),
    };
    from = left ? to : to + 1;
    skip = left ? until : 0;
    return page;
  });
  if (skip) throw new Error(`${story}: the last page does not end with an ayah number`);
  return { surah, pages };
}

const explained = (list) => {
  const placed = list.filter(([, , source]) => source).map(([phrase, meaning, source]) => ({ phrase, meaning, ...source }));
  return placed.length ? { meanings: placed } : {};
};

function told({ first = 0, skip, ...source }) {
  const early = STOPS_EARLY.includes(story);
  let from = first;
  const pages = texts.map((text, i) => {
    const until = from + (early && i === texts.length - 1 ? text.replace(/\s*…»$/, '') : text).split(/\s+/).filter(Boolean).length;
    const page = { words: [from, until], isnad: isnad[i], ...timed[i], darkInk: darkInk[i], veil: veils[i], ...explained(meanings[i]) };
    from = until === skip?.after ? skip.from : until;
    return page;
  });
  return { title, ...source, whole: !early, pages };
}

const report = () => (SIYAR[story] ? { book: 'siyar', ...SIYAR[story] } : { book: HADITH[story][0], hadith: HADITH[story][1], skip: HADITH[story][2] });

fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, `${JSON.stringify({ id: story, ...(AYAT[story] ? ayat(AYAT[story]) : told(report())) }, null, 1)}\n`);
