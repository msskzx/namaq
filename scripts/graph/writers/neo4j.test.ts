import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { expect, it } from 'vitest';
import { neo4jWriter } from './neo4j';

it('keeps a relationship name intact in both Cypher and CSV and rejects embedded delimiters', () => {
  const dir = mkdtempSync(join(tmpdir(), 'event-place-'));
  const build = 'a'.repeat(64);
  const write = (kind:string) => neo4jWriter.write(dir, {schema:1, projection:'corpus', target:'research'}, build, [{
    kind:'relations', records:[{id:'link', kind, source:'event', target:'place', evidence:['source'], qualifiers:[]}],
  }]);
  try {
    write('HAPPENED_AT');
    const script = readFileSync(join(dir,'import.cypher'),'utf8');
    expect(script).toContain('CONSTRAINT `edge_HAPPENED_AT`');
    expect(script).toContain('MERGE (a)-[r:`HAPPENED_AT`');
    expect(neo4jWriter.read(dir,build).relations[0].kind).toBe('HAPPENED_AT');
    expect(() => write('HAPPENED_AT`')).toThrow(/unsafe graph token/);
  } finally {
    rmSync(dir,{recursive:true,force:true});
  }
});
