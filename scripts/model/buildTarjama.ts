import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import people from '../../shared/data/tarajim/people.json';
import { tarjamaOf, TARJAMA_FILE, type TarjamaBook } from '../../src/lib/model/tarjama';
import { SIYAR_PAGES } from '../../shared/siyarCites';
import { siyarPages } from '../../src/lib/model/siyarPages';
import { type Outputs, writeBuild } from '../build/manifest';

export function tarjamaOutputs(): Outputs {
  const source = JSON.parse(readFileSync(join(SIYAR_PAGES, 'source.json'), 'utf8')) as { title: string; author: string; editor: string; publisher: string; url: string };
  const pages = siyarPages();
  const book: TarjamaBook = {
    source: { title: source.title, author: source.author, editor: source.editor, publisher: source.publisher, url: source.url },
    entries: Object.fromEntries((people as { slug: string; entry: { volume: number; number?: string; from: string } }[])
      .flatMap(person => {
        const found = tarjamaOf(person, pages);
        return found ? [[person.slug, found] as const] : [];
      })),
  };
  return { [TARJAMA_FILE]: `${JSON.stringify(book)}\n` };
}

if (process.argv[1]?.endsWith('buildTarjama.ts')) void writeBuild('model:tarjama', [SIYAR_PAGES, 'shared/data/tarajim/people.json'], tarjamaOutputs);
