import { deepStrictEqual, ok } from 'node:assert';
import { validateProjection } from '../assembly/projection';
import { readGraphFile } from '../writers/sqlite';
import { glossarySnapshot, verifySources } from './glossarySnapshot';

function compare(path: string) {
  const graph = readGraphFile(path);
  validateProjection(graph);
  verifySources(graph);
  const result = glossarySnapshot(graph);
  ok(result.facts && result.links, 'Expected a populated phone graph');
  return result;
}

const [path, ...others] = process.argv.slice(2);
ok(path, 'Pass one or more phone databases');
const first = compare(path);
for (const other of others) deepStrictEqual(compare(other), first);
console.log(JSON.stringify(first, null, 2));
