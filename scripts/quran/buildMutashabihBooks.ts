import { type Outputs, writeBuild } from '../build/manifest';
import { pinnedJson, readLock } from '../inputs/pinned';
import { chaptersOf, type TurathPage } from './mutashabihBooks';
import type { MutashabihBookData } from '../../shared/readerBooks';

const OUT = 'shared/data/quran';
const BOOKS = [
  { id: 'kirmani', turath: 3580, from: [1, 0] },
  { id: 'iskafi', turath: 1340, from: [1, 215], notes: ['1:404', '1:467'] },
  { id: 'zubayr', turath: 1419, from: [1, 0] },
] as const;

type Turath = { pages: TurathPage[]; '٘': { 'ٚ': { level: number }[] } };

export function mutashabihBooksOutputs(): Outputs {
  const outputs: Outputs = {};
  for (const { id, turath, from, ...more } of BOOKS) {
    const book = pinnedJson<Turath>(`turath-${turath}`);
    const sha = readLock()[`turath-${turath}`].sha256;
    const notes: readonly string[] = 'notes' in more ? more.notes : [];
    const pages = book.pages
      .filter(page => page.page !== null && (Number(page.vol) > from[0] || page.page >= from[1]))
      .map(page => (notes.includes(`${page.vol}:${page.page}`) ? { ...page, text: page.text.slice(Math.max(0, page.text.indexOf('<span'))).replace(/^[^<][\s\S]*$/, '') } : page));
    const { chapters, breaks } = chaptersOf(pages, book['٘']['ٚ'].map(item => item.level));
    const data: MutashabihBookData = { source: { book: turath, sha }, entries: chapters.map(({ surah, text }) => [surah, text]), breaks };
    const name = `mutashabih${id[0].toUpperCase()}${id.slice(1)}`;
    outputs[`${OUT}/${name}.js`] = `export default JSON.parse(${JSON.stringify(JSON.stringify(data))});\n`;
    outputs[`${OUT}/${name}.d.ts`] = `// Generated next to this file by \`npm run graph:build -- --artifact=quran:mutashabih-books\`.\nimport type { MutashabihBookData } from '../../readerBooks';\ndeclare const data: MutashabihBookData;\nexport default data;\n`;
  }
  return outputs;
}

if (process.argv[1]?.endsWith('buildMutashabihBooks.ts')) writeBuild('quran:mutashabih-books', ['shared/data/quran/surahs.json'], mutashabihBooksOutputs);
