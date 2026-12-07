import { writeFileSync } from 'node:fs';
import { LINKED_FILE, linkedSahih } from './linkedSahih';

writeFileSync(LINKED_FILE, `${JSON.stringify(linkedSahih())}\n`);
