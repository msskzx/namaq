import { type Outputs, writeBuild } from '../build/manifest';
import source from '../../shared/quran/mutashabih/evidence.json';
import kirmani from '../../shared/data/quran/mutashabihKirmani';
import iskafi from '../../shared/data/quran/mutashabihIskafi';
import zubayr from '../../shared/data/quran/mutashabihZubayr';
import { buildAnswers } from '../../shared/quran/mutashabih/bookAnswer';

export function mutashabihAnswersOutputs(): Outputs {
  const answers = buildAnswers(source.cases, { K: kirmani, I: iskafi, G: zubayr });
  return {
    'shared/data/quran/mutashabihAnswers.js': `export default JSON.parse(${JSON.stringify(JSON.stringify(answers))});\n`,
    'shared/data/quran/mutashabihAnswers.d.ts': `// Generated next to this file by \`npm run graph:build -- --artifact=quran:mutashabih-answers\`.\nimport type { AnswersData } from '../../quran/mutashabih/bookAnswer';\ndeclare const data: AnswersData;\nexport default data;\n`,
  };
}

const BOOK_FILES = ['shared/data/quran/mutashabihIskafi.js', 'shared/data/quran/mutashabihKirmani.js', 'shared/data/quran/mutashabihZubayr.js'];

if (process.argv[1]?.endsWith('buildMutashabihAnswers.ts')) writeBuild('quran:mutashabih-answers', ['shared/quran/mutashabih/evidence.json', ...BOOK_FILES], mutashabihAnswersOutputs);
