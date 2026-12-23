import { mkdtempSync,rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { expect,it } from 'vitest';
import { bookFixture } from './books';
import { writers } from '../writers';
import { openPackage,packageGraph,verify } from './package';

it('retains complete typed witnesses without suggesting unsupported links',async()=>{
  const root = mkdtempSync(join(tmpdir(),'books-'));
  try {
    const graph = bookFixture();
    expect(graph.entities.map(e=>e.id)).toEqual(graph.witnesses.map(w=>w.payload.id));
    expect(graph.relations).toHaveLength(0);
    await packageGraph(root,graph,writers);
    for (const writer of writers) {
      const result = openPackage(root,writer,'research').graph;
      expect(result.witnesses).toHaveLength(graph.witnesses.length);
      verify(graph,result);
    }
    const changed = structuredClone(graph);
    changed.witnesses.shift();
    expect(()=>verify(changed,changed)).toThrow();
    for (const target of ['prod','preview'] as const) {
      const restricted = {...graph,target};
      expect(()=>verify(restricted,restricted)).toThrow(/invalid witness/);
    }
  } finally { rmSync(root,{recursive:true,force:true}); }
});
