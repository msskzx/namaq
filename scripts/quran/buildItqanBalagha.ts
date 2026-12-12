import { type Outputs, writeBuild } from '../build/manifest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { pinnedJson, readLock } from '../inputs/pinned';
import { skeleton } from './irabUkbari';
import { entryOf, firstWords, placeQuotes, readParagraphs, type MushafWord, type TurathPage } from './itqanBalagha';
import type { ItqanData } from '../../shared/quran/itqanBalagha';

// see docs/plans/balagha.md
const BOOK = 11728;
const OUT = join(__dirname, '../../shared/data/quran');
const FIRST = 884;
const LAST = 1095;
const STRAY = 942;

export function itqanBalaghaOutputs(): Outputs {
  const outputs: Outputs = {};
  const book = pinnedJson<{ pages: TurathPage[] }>(`turath-${BOOK}`);
  const sha = readLock()[`turath-${BOOK}`].sha256;

  const pages = book.pages.map((page, i) => ({ ...page, id: i + 1 })).filter(page => page.id >= FIRST && page.id <= LAST && page.id !== STRAY);
  const { paragraphs, kinds } = readParagraphs(pages);
  if (Object.keys(kinds).length !== 7) throw new Error(`kinds found: ${Object.keys(kinds).join(', ')}`);

  const mushaf: MushafWord[] = [];
  let surah = 0;
  let next = 1;
  let at = 0;
  for (let page = 1; page <= 604; page++) {
    for (const item of JSON.parse(readFileSync(join(OUT, 'mushaf', `${page}.json`), 'utf8')).items as { surah?: number; line?: (string | number)[] }[]) {
      if (item.surah) [surah, next, at] = [item.surah, 1, 0];
      for (const token of item.line ?? []) {
        if (typeof token === 'number') { [next, at] = [token + 1, 0]; continue; }
        if (token === '۞') continue;
        mushaf.push({ surah, ayah: next, at: at++, skeleton: skeleton(token) });
      }
    }
  }
  const first = firstWords(mushaf);

  const entries = paragraphs.map(paragraph => entryOf(paragraph, placeQuotes(paragraph.text, mushaf, first))).filter(entry => entry[7].length);
  const data: ItqanData = { source: { book: BOOK, sha }, kinds, entries };
  outputs['shared/data/quran/itqanBalagha.js'] = `export default JSON.parse(${JSON.stringify(JSON.stringify(data))});\n`;
  outputs['shared/data/quran/itqanBalagha.d.ts'] = `// Generated next to this file by \`npm run quran:itqan-balagha\`.\nimport type { ItqanData } from '../../quran/itqanBalagha';\ndeclare const data: ItqanData;\nexport default data;\n`;

  const quotes = paragraphs.flatMap(paragraph => [...paragraph.text.matchAll(/﴿/g)]).length;
  const ayat = new Set(entries.flatMap(entry => entry[7].map(([s, a]) => `${s}:${a}`)));
  const shared = entries.flatMap(entry => entry[7]).filter(place => place[4] > 1).length;
  console.log(`itqan: ${paragraphs.length} paragraphs, ${quotes} quotes; ${entries.length} paragraphs placed on ${ayat.size} ayat, ${shared} places shared by a quote that fits several; sha ${sha}`);
  return outputs;
}

if (process.argv[1]?.endsWith('buildItqanBalagha.ts')) writeBuild('quran:itqan-balagha', ['shared/data/quran/mushaf'], itqanBalaghaOutputs);
