import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import people from '../../shared/data/tarajim/people.json';
import { tarjamaOf, TARJAMA_FILE, type TarjamaBook } from '../../src/lib/model/tarjama';
import { SIYAR_PAGES } from '../../shared/siyarCites';

const source = JSON.parse(readFileSync(join(SIYAR_PAGES, 'source.json'), 'utf8')) as { title: string; author: string; editor: string; publisher: string; url: string };
const page = (volume: number, at: number) => {
  const path = join(SIYAR_PAGES, `v${volume}`, `${at}.md`);
  return existsSync(path) ? readFileSync(path, 'utf8') : undefined;
};

const book: TarjamaBook = {
  source: { title: source.title, author: source.author, editor: source.editor, publisher: source.publisher, url: source.url },
  entries: Object.fromEntries((people as { slug: string; entry: { volume: number; number?: string; from: string } }[])
    .flatMap(person => {
      const found = tarjamaOf(person, page);
      return found ? [[person.slug, found] as const] : [];
    })),
};
writeFileSync(TARJAMA_FILE, `${JSON.stringify(book)}\n`);
console.log(`${Object.keys(book.entries).length} entries written to ${TARJAMA_FILE}`);
