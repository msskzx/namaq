import { type Outputs, writeBuild } from '../build/manifest';
import groups from '../../shared/data/quran/mutashabih.json';
import kirmani from '../../shared/data/quran/mutashabihKirmani';
import iskafi from '../../shared/data/quran/mutashabihIskafi';
import zubayr from '../../shared/data/quran/mutashabihZubayr';
import { quotePlaces } from '../../shared/quran/mutashabih/quotePlaces';

export function mutashabihQuotesOutputs(): Outputs {
  const cited = new Map((groups as { citations?: { id: string; quote: string; locator: string }[] }[]).flatMap(group => (group.citations ?? []).map(citation => [citation.id, citation] as const)));
  const places = quotePlaces([...cited.values()], { K: kirmani, I: iskafi, G: zubayr });
  return {
    'shared/data/quran/mutashabihQuotes.js': `export default JSON.parse(${JSON.stringify(JSON.stringify(places))});\n`,
    'shared/data/quran/mutashabihQuotes.d.ts': `// Generated next to this file by \`npm run quran:mutashabih-quotes\`.\nimport type { QuotePlaces } from '../../quran/mutashabih/quotePlaces';\ndeclare const data: QuotePlaces;\nexport default data;\n`,
  };
}

const BOOK_FILES = ['shared/data/quran/mutashabihIskafi.js', 'shared/data/quran/mutashabihKirmani.js', 'shared/data/quran/mutashabihZubayr.js'];

if (process.argv[1]?.endsWith('buildMutashabihQuotes.ts')) writeBuild('quran:mutashabih-quotes', ['shared/data/quran/mutashabih.json', ...BOOK_FILES], mutashabihQuotesOutputs);
