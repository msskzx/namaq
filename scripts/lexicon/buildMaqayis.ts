import { type Outputs, writeBuild } from '../build/manifest';
import { maqayisDictionary } from './dictionaries';
import words from '../../shared/data/quran/words.json';

export function maqayisOutputs(): Outputs {
  const { data, roots, headings, several, none } = maqayisDictionary(words.lemmas);
  console.log(`maqayis: ${data.entries.length} entries, ${headings.size} headings; ${Object.keys(roots).length} Quran roots linked, ${several.length} with several headings (${several.join(' ')}), ${none.length} with none (${none.join(' ')})`);
  return {
    'shared/data/lexicon/maqayis.js': `export default JSON.parse(${JSON.stringify(JSON.stringify(data))});\n`,
    'shared/data/lexicon/maqayis.d.ts': "// Generated next to this file by `npm run lexicon:maqayis`.\nimport type { MaqayisData } from '../../lexicon/maqayis';\ndeclare const data: MaqayisData;\nexport default data;\n",
  };
}

if (process.argv[1]?.endsWith('buildMaqayis.ts')) writeBuild('lexicon:maqayis', ['shared/data/quran/words.json'], maqayisOutputs);
