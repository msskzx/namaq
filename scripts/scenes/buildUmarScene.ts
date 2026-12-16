import { writeFileSync } from 'node:fs';
import { OUT, buildUmarTexts } from './umarScene';

writeFileSync(OUT, `${JSON.stringify(buildUmarTexts(), null, 1)}\n`);
console.log(`wrote ${OUT}`);
