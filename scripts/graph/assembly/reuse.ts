import { publishGraph } from './build';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { openPackage } from './package';
import { jsonWriter } from '../writers/json';

const root='.cache/graph/research';
export function recovered() {
  const {build,reviewHash}=JSON.parse(readFileSync(join(root,'recovered/current.json'),'utf8'));
  if(!/^[a-f0-9]{64}$/.test(reviewHash)) throw Error('invalid review');
  const dir=join(root,'recovered',reviewHash);
  const base=openPackage(join(dir,'history'),jsonWriter,'research');
  if(base.build!==build) throw Error('wrong recovery build');
  return {...base,dir};
}

if(process.argv[1]?.endsWith('/reuse.ts')) void publishGraph(recovered().graph,process.argv.includes('--pages'));
