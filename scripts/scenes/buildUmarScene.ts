import { writeFileSync } from 'node:fs';
import { OUT, buildUmarHadith } from './umarScene';

writeFileSync(OUT, `${JSON.stringify(buildUmarHadith(), null, 1)}\n`);
console.log(`wrote ${OUT}`);
