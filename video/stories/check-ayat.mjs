import fs from 'node:fs';

const AYAT = { waqiah: [56, 57, 74], qalam: [68, 17, 33], qaf: [50, 6, 11] };
const read = (file) => fs.readFileSync(new URL(file, import.meta.url), 'utf8');
const spaced = (texts) => texts.join(' ').replace(/\s+/g, ' ').trim();
const mushaf = JSON.parse(read('../../data/quran/hafsData_v18.json'));

for (const [story, [surah, from, to]] of Object.entries(AYAT)) {
  const pages = new Function(`${read(`${story}/text.js`)}; return TEXT;`)();
  const ayat = mushaf.filter((ayah) => ayah.sora === surah && ayah.aya_no >= from && ayah.aya_no <= to);
  const same = spaced(pages) === spaced(ayat.map((ayah) => ayah.aya_text));
  console.log(`${story}: ${same ? 'same words as the mushaf' : 'DIFFERENT from the mushaf'}`);
  if (!same) process.exitCode = 1;
}
