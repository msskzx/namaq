import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { SIYAR_PAGES } from '@shared/siyarCites';
import type { Pages } from './tarjama';

type Volume = { number: number; lastPrintedPage: number; skippedPrintedPages?: number[] };

export function siyarPages(root = '.'): Pages {
  const volumes = (JSON.parse(readFileSync(join(root, SIYAR_PAGES, 'source.json'), 'utf8')) as { volumes: Volume[] }).volumes;
  const volume = (n: number) => volumes.find((one) => one.number === n)!;
  return {
    page: (n, page) => {
      const path = join(root, SIYAR_PAGES, `v${n}`, `${page}.md`);
      return existsSync(path) ? readFileSync(path, 'utf8') : undefined;
    },
    skipped: (n) => volume(n).skippedPrintedPages ?? [],
    last: (n) => volume(n).lastPrintedPage,
  };
}
