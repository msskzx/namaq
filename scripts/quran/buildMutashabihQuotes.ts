import { type Outputs, writeBuild } from '../build/manifest';
import { studyCorpus } from './studyCorpus';
import kirmani from '../../shared/data/quran/mutashabihKirmani';
import iskafi from '../../shared/data/quran/mutashabihIskafi';
import zubayr from '../../shared/data/quran/mutashabihZubayr';
import { quotePlaces } from '../../shared/quran/mutashabih/quotePlaces';

export function mutashabihQuotesOutputs(): Outputs {
  const { groups } = studyCorpus();
  const cited = new Map(groups.flatMap(group => (group.citations ?? []).map(citation => [citation.id, citation] as const)));
  const places = quotePlaces([...cited.values()], { K: kirmani, I: iskafi, G: zubayr });
  return {
    'shared/data/quran/mutashabihQuotes.js': `export default JSON.parse(${JSON.stringify(JSON.stringify(places))});\n`,
    'shared/data/quran/mutashabihQuotes.d.ts': `// Generated next to this file by \`npm run graph:build -- --artifact=quran:mutashabih-quotes\`.\nimport type { QuotePlaces } from '../../quran/mutashabih/quotePlaces';\ndeclare const data: QuotePlaces;\nexport default data;\n`,
  };
}

const BOOK_FILES = ['shared/data/quran/mutashabihIskafi.js', 'shared/data/quran/mutashabihKirmani.js', 'shared/data/quran/mutashabihZubayr.js'];

if (process.argv[1]?.endsWith('buildMutashabihQuotes.ts')) writeBuild('quran:mutashabih-quotes', [
  'data/quran/quranic-corpus-morphology-0.4.txt', 'shared/data/quran/surahs.json',
  'shared/quran/mutashabih/categories.json', 'shared/quran/mutashabih/evidence.json', ...BOOK_FILES,
], mutashabihQuotesOutputs);
