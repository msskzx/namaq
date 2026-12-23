import { type Outputs, writeBuild } from '../build/manifest';
import { mukhtarDictionary } from './dictionaries';
import words from '../../shared/data/quran/words.json';

export function mukhtarOutputs(): Outputs {
  const { data, roots, headings, several, none } = mukhtarDictionary(words.lemmas);
  console.log(`mukhtar: ${data.entries.length} entries, ${headings.size} headings; ${Object.keys(roots).length} Quran roots linked, ${several.length} with several headings (${several.join(' ')}), ${none.length} with none (${none.join(' ')})`);
  return {
    'shared/data/lexicon/mukhtar.js': `export default JSON.parse(${JSON.stringify(JSON.stringify(data))});\n`,
    'shared/data/lexicon/mukhtar.d.ts': "// Generated next to this file by `npm run lexicon:mukhtar`.\nimport type { MukhtarData } from '../../lexicon/mukhtar';\ndeclare const data: MukhtarData;\nexport default data;\n",
  };
}

if (process.argv[1]?.endsWith('buildMukhtar.ts')) writeBuild('lexicon:mukhtar', ['scripts/lexicon/aliases.json', 'shared/data/quran/words.json'], mukhtarOutputs);
