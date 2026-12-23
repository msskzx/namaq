import { readFileSync } from 'node:fs';
import { loadRegistry } from '../../src/lib/glossary/registry';
import { generate } from './generate';
import { validateReferences } from './references';

const {entries,values} = loadRegistry();
validateReferences(entries);
if (generate(entries,values) !== readFileSync('src/lib/glossary/generated.ts','utf8'))
  throw new Error('stale predicates, run npm run glossary:generate');
console.log(entries.length, 'validated definitions');
