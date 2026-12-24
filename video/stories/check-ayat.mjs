import fs from 'node:fs';

const AYAT = { waqiah: [56, 57, 74], qalam: [68, 17, 33], qaf: [50, 6, 11], hashr: [59, 21, 21], naba: [78, 6, 16], adiyat: [100, 1, 8],
  qamar: [54, 11, 15],
  shams: [91, 1, 10],
  abasa: [80, 17, 32],
  naziat: [79, 27, 33] };
const read = (file) => fs.readFileSync(new URL(file, import.meta.url), 'utf8');
const spaced = (texts) => texts.join(' ').replace(/\s+/g, ' ').trim();
const mushaf = JSON.parse(read('../../data/quran/hafsData_v18.json'));

for (const [story, [surah, from, to]] of Object.entries(AYAT)) {
  const [pages, meanings] = new Function(`${read(`${story}/text.js`)}; return [TEXT, MEANINGS];`)();
  const ayat = mushaf.filter((ayah) => ayah.sora === surah && ayah.aya_no >= from && ayah.aya_no <= to);
  const same = spaced(pages) === spaced(ayat.map((ayah) => ayah.aya_text));
  console.log(`${story}: ${same ? 'same words as the mushaf' : 'DIFFERENT from the mushaf'}`);
  for (const [page, list] of Object.entries(meanings))
    for (const [word] of list)
      if (!pages[page].includes(word)) {
        console.log(`${story}: «${word}» is not on its page`);
        process.exitCode = 1;
      }
  if (!same) process.exitCode = 1;
}
