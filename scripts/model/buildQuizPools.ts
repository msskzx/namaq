import { writeFileSync } from 'node:fs';
import { quizPools } from '../../shared/quiz/pools';

writeFileSync('shared/quiz/pools.json', `${JSON.stringify(quizPools())}\n`);
