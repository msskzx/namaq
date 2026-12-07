import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { citesOf, heldQuotes, SIYAR_PAGES, type HeldQuotes } from '../../shared/siyarCites';

export const HELD_FILE = 'shared/data/siyarQuotes.json';

const jsonUnder = (dir: string): string[] => readdirSync(dir, { withFileTypes: true }).flatMap(entry =>
  entry.isDirectory() ? jsonUnder(join(dir, entry.name)) : entry.name.endsWith('.json') && join(dir, entry.name) !== HELD_FILE ? [join(dir, entry.name)] : []);
export const appCites = () => jsonUnder('shared/data').flatMap(path => citesOf(JSON.parse(readFileSync(path, 'utf8'))));
export const siyarPage = (volume: number, page: number) => {
  const path = join(SIYAR_PAGES, `v${volume}`, `${page}.md`);
  return existsSync(path) ? readFileSync(path, 'utf8') : undefined;
};
export const siyarHeld = (): HeldQuotes => heldQuotes(appCites(), siyarPage);

if (process.argv[1]?.endsWith('buildSiyarCites.ts')) {
  const cites = appCites();
  const held = siyarHeld();
  writeFileSync(HELD_FILE, `${JSON.stringify(held, null, 1)}\n`);
  const all = new Set(cites.map(cite => `${cite.url}\n${cite.text}`)).size;
  const found = Object.values(held).flat().length;
  console.log(`${found} Siyar quotes found on their cited pages, ${all - found} not`);
}
