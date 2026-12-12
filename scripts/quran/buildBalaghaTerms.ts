import { type Outputs, writeBuild } from '../build/manifest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { pinnedJson, readLock } from '../inputs/pinned';
import { readParagraphs, type TurathPage } from './itqanBalagha';
import itqan from '../../shared/data/quran/itqanBalagha';
import { termOf, type BalaghaTerm, type BalaghaTermsData, type TermQuote } from '../../shared/quran/balaghaTerms';

const ITQAN = { book: 11728 };
const TALKHIS = { book: 11151 };
const FIRST = 884;
const LAST = 1095;
const STRAY = 942;

function turath({ book }: { book: number }): { pages: TurathPage[]; sha: string } {
  return { pages: pinnedJson<{ pages: TurathPage[] }>(`turath-${book}`).pages, sha: readLock()[`turath-${book}`].sha256 };
}

export function balaghaTermsOutputs(): Outputs {
  const outputs: Outputs = {};
  type Definitions = Record<string, { defines: boolean; itqan: [number, string][]; talkhis?: [number, string][] }>;
  const definitions = JSON.parse(readFileSync(join(__dirname, 'balaghaTermDefinitions.json'), 'utf8')) as Definitions;
  delete (definitions as Record<string, unknown>)._note;

  const itqanBook = turath(ITQAN);
  const { paragraphs } = readParagraphs(itqanBook.pages.map((page, i) => ({ ...page, id: i + 1 })).filter(page => page.id >= FIRST && page.id <= LAST && page.id !== STRAY));
  const talkhisBook = turath(TALKHIS);
  const matn = (id: number) => talkhisBook.pages[id - 1].text.split('ــ')[0].replace(/<[^>]+>/g, '').replace(/\s+/g, ' ');

  const kinds = new Map<string, number>();
  for (const [kind, heading] of itqan.entries) {
    const term = termOf(kind, heading);
    if (term && !kinds.has(term)) kinds.set(term, kind);
  }
  const missing = [...kinds.keys()].filter(term => !definitions[term]);
  if (missing.length) throw new Error(`no definition read for: ${missing.join('، ')}`);
  const unused = Object.keys(definitions).filter(term => !kinds.has(term));
  if (unused.length) throw new Error(`definitions for terms the cards do not use: ${unused.join('، ')}`);

  const terms: BalaghaTerm[] = [...kinds].map(([name, kind]) => {
    const definition = definitions[name];
    const lines = (definition.talkhis ?? []).map(([id, text]) => {
      if (!matn(id).includes(text)) throw new Error(`${name}: «${text}» is not on Talkhis page ${id}`);
      return { id, text, page: talkhisBook.pages[id - 1] };
    });
    const talkhis: TermQuote[] = lines.length ? [{ book: 'talkhis', part: Number(lines[0].page.vol), pages: [lines[0].page.page, lines.at(-1)!.page.page], id: lines[0].id, text: lines.map(line => line.text).join(' ') }] : [];
    const quotes: TermQuote[] = definition.itqan.map(([id, start]) => {
      const found = paragraphs.filter(paragraph => paragraph.id === id && paragraph.text.startsWith(start));
      if (found.length !== 1) throw new Error(`${name}: ${found.length} paragraphs on page ${id} start «${start}»`);
      const [{ part, first, last, text }] = found;
      return { book: 'itqan', part, pages: [first, last], id, text };
    });
    return { name, kind, defines: definition.defines, quotes: [...talkhis, ...quotes] };
  });

  const data: BalaghaTermsData = { terms };
  outputs['shared/data/quran/balaghaTerms.js'] = `export default JSON.parse(${JSON.stringify(JSON.stringify(data))});\n`;
  outputs['shared/data/quran/balaghaTerms.d.ts'] = `// Generated next to this file by \`npm run quran:balagha-terms\`.\nimport type { BalaghaTermsData } from '../../quran/balaghaTerms';\ndeclare const data: BalaghaTermsData;\nexport default data;\n`;
  console.log(`balagha terms: ${terms.length}, ${terms.filter(term => term.defines).length} defined; Talkhis sha ${talkhisBook.sha}`);
  return outputs;
}

if (process.argv[1]?.endsWith('buildBalaghaTerms.ts')) writeBuild('quran:balagha-terms', ['scripts/quran/balaghaTermDefinitions.json', 'shared/data/quran/itqanBalagha.js'], balaghaTermsOutputs);
