import { writeFileSync } from 'node:fs';
import groups from '../../shared/data/quran/mutashabih.json';
import kirmani from '../../shared/data/quran/mutashabihKirmani';
import iskafi from '../../shared/data/quran/mutashabihIskafi';
import zubayr from '../../shared/data/quran/mutashabihZubayr';
import { quotePlaces } from '../../shared/quran/mutashabih/quotePlaces';

const cited = new Map((groups as { citations?: { id: string; quote: string; locator: string }[] }[]).flatMap(group => (group.citations ?? []).map(citation => [citation.id, citation] as const)));
const places = quotePlaces([...cited.values()], { K: kirmani, I: iskafi, G: zubayr });
writeFileSync('shared/data/quran/mutashabihQuotes.js', `export default JSON.parse(${JSON.stringify(JSON.stringify(places))});\n`);
writeFileSync('shared/data/quran/mutashabihQuotes.d.ts', `// Generated next to this file by \`npm run quran:mutashabih-quotes\`.\nimport type { QuotePlaces } from '../../quran/mutashabih/quotePlaces';\ndeclare const data: QuotePlaces;\nexport default data;\n`);
console.log(`${Object.keys(places.places).length} of ${places.cited.length} quotes placed in their books`);
