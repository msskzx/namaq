import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { SIYAR_PAGES } from '../../shared/siyarCites';
import { siyarPages } from '../../src/lib/model/siyarPages';
import { siyarBook } from '../../src/lib/model/siyarBook';

export function siyarData() {
  const source = JSON.parse(readFileSync(join(SIYAR_PAGES, 'source.json'), 'utf8'));
  return siyarBook({ title: source.title, author: source.author, editor: source.editor, publisher: source.publisher, url: source.url }, source.volumes, siyarPages());
}
