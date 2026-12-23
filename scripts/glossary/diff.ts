import { execFileSync } from 'node:child_process';
import { loadGlossary,registry } from '../../src/lib/glossary/registry';
import type { Definition } from '../../src/lib/glossary/schema';
import { fingerprints } from './generate';

export function diff(base:Definition[],next:Definition[]) {
  const ids = [...new Set([...base,...next].map(d=>d.id))].sort();
  const result = {display:[] as string[],reading:[] as string[],removed:[] as string[]};
  for (const id of ids) {
    const before = base.filter(d=>d.id===id);
    const after = next.filter(d=>d.id===id);
    if (!after.length) result.removed.push(id);
    const a = fingerprints(before);
    const b = fingerprints(after);
    if (a.display!==b.display) result.display.push(id);
    if (a.extraction!==b.extraction || a.meaning!==b.meaning) {
      for (const d of [...before,...after]) result.reading.push(d.kind==='vocabulary'?d.predicate:d.id);
    }
  }
  return {...result,reading:[...new Set(result.reading)].sort()};
}

if (process.argv[1]?.endsWith('/diff.ts')) {
  const ref = process.argv[2]?.match(/^--base=([a-zA-Z0-9_.~^/-]+)$/)?.[1];
  if (!ref || ref.startsWith('-')) throw new Error('expected --base=<revision>');
  const git = (...args:string[])=>execFileSync('git',args,{encoding:'utf8'}).trim();
  const base = git('rev-parse','--verify',ref+'^{commit}');
  const paths = git('ls-tree','-r','--name-only',base,'data/glossary').split('\n').filter(p=>p.endsWith('.json')&&!p.includes('/proposals/'));
  console.log(JSON.stringify(diff(registry(paths.flatMap(path=>JSON.parse(git('show',base+':'+path)))),loadGlossary()),null,2));
}
