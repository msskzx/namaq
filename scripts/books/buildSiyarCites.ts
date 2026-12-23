import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { SIYAR_PAGES } from '../../shared/siyarCites';

export const siyarPage = (volume: number, page: number) => {
  const path = join(SIYAR_PAGES, `v${volume}`, `${page}.md`);
  return existsSync(path) ? readFileSync(path, 'utf8') : undefined;
};
