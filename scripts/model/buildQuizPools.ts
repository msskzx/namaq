import { writeFileSync } from 'node:fs';
import { quizPools } from '../../shared/quiz/pools';
import { feedLists } from '../../shared/feedLists';

writeFileSync('shared/quiz/pools.json', `${JSON.stringify(quizPools())}\n`);
writeFileSync('shared/feedLists.json', `${JSON.stringify(feedLists())}\n`);
