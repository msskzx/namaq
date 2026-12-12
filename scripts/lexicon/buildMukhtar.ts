import { type Outputs, writeBuild } from '../build/manifest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { pinnedJson, readLock } from '../inputs/pinned';
import type { TurathPage } from '../quran/gharib';
import { headingsOf, pointsAt, readMukhtar } from './mukhtar';
import words from '../../shared/data/quran/words.json';
import type { MukhtarData } from '../../shared/lexicon/mukhtar';

// see docs/plans/muajam.md
const INPUT = 'turath-23193';
const ALIASES = JSON.parse(readFileSync(join(__dirname, 'aliases.json'), 'utf8')) as Record<string, { id: number; word: string }>;

export function mukhtarOutputs(): Outputs {
  const entries = readMukhtar(pinnedJson<{ pages: TurathPage[] }>(INPUT).pages);
  const headings = new Map<string, number[]>();
  entries.forEach(([key], at) => { if (key) headings.set(key, [...(headings.get(key) ?? []), at]); });
  const roots: Record<string, number> = {};
  const none: string[] = [];
  const several: string[] = [];
  for (const root of [...new Set((words.lemmas as [string, number, string][]).map(lemma => lemma[2]).filter(Boolean))].sort()) {
    const alias = ALIASES[root];
    const fits = alias ? entries.flatMap(([, , , id, text], at) => (id === alias.id && text.includes(alias.word) ? [at] : [])) : headingsOf(root, headings);
    if (alias && fits.length !== 1) throw new Error(`aliases.json ${root}: page ${alias.id} has no entry with ${alias.word}`);
    if (fits.length === 1) roots[root] = fits[0];
    else (fits.length ? several : none).push(root);
  }
  const points: Record<number, number[]> = {};
  entries.forEach(([key, , , , text], at) => { const to = key ? [] : pointsAt(text, headings); if (to.length) points[at] = to; });
  const data: MukhtarData = { source: { book: 23193, sha: readLock()[INPUT].sha256 }, entries, roots, points };
  console.log(`mukhtar: ${entries.length} entries, ${headings.size} headings; ${Object.keys(roots).length} Quran roots linked, ${several.length} with several headings (${several.join(' ')}), ${none.length} with none (${none.join(' ')})`);
  return {
    'shared/data/lexicon/mukhtar.js': `export default JSON.parse(${JSON.stringify(JSON.stringify(data))});\n`,
    'shared/data/lexicon/mukhtar.d.ts': "// Generated next to this file by `npm run lexicon:mukhtar`.\nimport type { MukhtarData } from '../../lexicon/mukhtar';\ndeclare const data: MukhtarData;\nexport default data;\n",
  };
}

if (process.argv[1]?.endsWith('buildMukhtar.ts')) writeBuild('lexicon:mukhtar', ['scripts/lexicon/aliases.json', 'shared/data/quran/words.json'], mukhtarOutputs);
