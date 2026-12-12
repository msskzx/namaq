import { type Outputs, writeBuild } from '../build/manifest';
import { pinnedJson, readLock } from '../inputs/pinned';
import type { TurathPage } from '../quran/gharib';
import { headingsOf } from './mukhtar';
import { readMaqayis } from './maqayis';
import words from '../../shared/data/quran/words.json';
import type { MaqayisData } from '../../shared/lexicon/maqayis';

// see docs/plans/muajam.md
const INPUT = 'turath-21710';

export function maqayisOutputs(): Outputs {
  const entries = readMaqayis(pinnedJson<{ pages: TurathPage[] }>(INPUT).pages);
  const headings = new Map<string, number[]>();
  entries.forEach(([key], at) => { if (key) headings.set(key, [...(headings.get(key) ?? []), at]); });
  const roots: Record<string, number> = {};
  const none: string[] = [];
  const several: string[] = [];
  for (const root of [...new Set((words.lemmas as [string, number, string][]).map(lemma => lemma[2]).filter(Boolean))].sort()) {
    const fits = headingsOf(root, headings);
    if (fits.length === 1) roots[root] = fits[0];
    else (fits.length ? several : none).push(root);
  }
  const data: MaqayisData = { source: { book: 21710, sha: readLock()[INPUT].sha256 }, entries, roots };
  console.log(`maqayis: ${entries.length} entries, ${headings.size} headings; ${Object.keys(roots).length} Quran roots linked, ${several.length} with several headings (${several.join(' ')}), ${none.length} with none (${none.join(' ')})`);
  return {
    'shared/data/lexicon/maqayis.js': `export default JSON.parse(${JSON.stringify(JSON.stringify(data))});\n`,
    'shared/data/lexicon/maqayis.d.ts': "// Generated next to this file by `npm run lexicon:maqayis`.\nimport type { MaqayisData } from '../../lexicon/maqayis';\ndeclare const data: MaqayisData;\nexport default data;\n",
  };
}

if (process.argv[1]?.endsWith('buildMaqayis.ts')) writeBuild('lexicon:maqayis', ['shared/data/quran/words.json'], maqayisOutputs);
