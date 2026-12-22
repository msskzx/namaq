import { loadModel } from '../../src/lib/model/load';
import { glossaryHashes } from '../../src/lib/glossary/generated';
import { writeBuild, type Outputs } from '../build/manifest';
import { canonical, digest, ordered, verify } from './assembly/package';
import { checkPilot, peopleFixture } from './experiments/pilot';

export function fixtureOutputs(): Outputs {
  const graph = ordered(peopleFixture(loadModel('.')));
  verify(graph,graph);
  checkPilot(graph);
  const receipt = {
    target:graph.target, projection:graph.projection, schema:graph.schema, glossaryHashes,
    extractor:'people-v1', requested:2, selected:graph.evidence.length, excluded:2-graph.evidence.length,
    graphHash:digest(canonical(graph)),
  };
  return {'data/graph/people.json':JSON.stringify(receipt,null,2)+'\n'};
}

if (process.argv[1]?.endsWith('/buildFixture.ts')) void writeBuild('graph:fixture',[
  'data/graph/decisions/people-work.json','data/graph/vocabulary/title-names.json',
  'scripts/graph/extraction/people.fixture.json','data/graph/readings/event-readings.json','data/works','data/history/sources/siyar-alam-al-nubala-risalah',
  'shared/data/quran/surahs.json','data/glossary','src/lib/model/span.ts','src/lib/model/render.ts','src/lib/knowledge/domains/people.ts',
],fixtureOutputs);
