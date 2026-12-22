import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { expect, it } from 'vitest';
import { neo4jWriter } from './neo4j';

it('keeps a dotted predicate intact in both Cypher and CSV and rejects embedded delimiters', () => {
  const dir = mkdtempSync(join(tmpdir(), 'event-place-'));
  const build = 'a'.repeat(64);
  const write = (kind:string) => neo4jWriter.write(dir, {schema:1, projection:'corpus', target:'research'}, build, [{
    kind:'relations', records:[{id:'link', kind, from:'event', to:'place', evidence:['source'], qualifiers:[]}],
  }]);
  try {
    write('event.place');
    const script = readFileSync(join(dir,'import.cypher'),'utf8');
    expect(script).toContain('CONSTRAINT `edge_event.place`');
    expect(script).toContain('MERGE (a)-[r:`event.place`');
    expect(neo4jWriter.read(dir,build).relations[0].kind).toBe('event.place');
    expect(() => write('event.place`')).toThrow(/unsafe graph token/);
  } finally {
    rmSync(dir,{recursive:true,force:true});
  }
});
