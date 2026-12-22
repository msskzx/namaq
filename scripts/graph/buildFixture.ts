import { loadModel } from '../../src/lib/model/load';
import { glossaryHashes } from '../../src/lib/glossary/generated';
import { mkdirSync, writeFileSync } from 'node:fs';
import { canonical, digest, ordered, verify } from './assembly/package';
import { checkPilot, peopleFixture } from './experiments/pilot';

export const fixturePath = '.cache/graph/fixtures/people.json';

if (process.argv[1]?.endsWith('/buildFixture.ts')) {
  const graph = ordered(peopleFixture(loadModel('.')));
  verify(graph,graph);
  checkPilot(graph);
  const receipt = {
    target:graph.target, projection:graph.projection, schema:graph.schema, glossaryHashes,
    extractor:'people-v1', requested:2, selected:graph.evidence.length, excluded:2-graph.evidence.length,
    graphHash:digest(canonical(graph)),
  };
  mkdirSync('.cache/graph/fixtures', { recursive: true });
  writeFileSync(fixturePath, JSON.stringify(receipt, null, 2) + '\n');
}
