import { consolidateRelations } from '../assembly/relations';
import assert from 'node:assert/strict';
import type { WorkFolder } from '../../../src/lib/model/types';
import { unitLookup } from '../../../src/lib/model/review';
import { peopleRecords } from '../../../src/lib/knowledge/domains/people';
import { keyOf, resolveEvidence } from '../../../src/lib/knowledge/evidence';
import { revision } from '../../../src/lib/knowledge/closure';
import type { Graph } from '../assembly/records';
import fixture from '../extraction/people.fixture.json';

export function peopleFixture(folders: WorkFolder[]): Graph {
  const lookup = unitLookup(folders);
  const records = [
    resolveEvidence({unit:fixture.unit,assertion:fixture.assertion,predicate:'MARRIED',
      source:keyOf('PERSON',fixture.source),target:keyOf('PERSON',fixture.target)},lookup),
    resolveEvidence({unit:fixture.unit,assertion:'a_ku_name',predicate:'NAME'},lookup),
  ].map(evidence=>({evidence,hash:revision(evidence)}));
  const people=peopleRecords(records);
  return {schema:1,target:'research',projection:'people',...people,relations:consolidateRelations(people.relations)};
}

export function checkPilot(graph: Graph) {
  const f = fixture;
  const edge = graph.relations.find(r => r.kind === f.predicate);
  assert.equal(edge?.source,keyOf('PERSON',f.source));
  assert.equal(edge?.target,keyOf('PERSON',f.target));
  const e = graph.evidence.find(r=>r.evidence.id===edge?.evidence[0])!.evidence;
  assert.equal(e.assertion.id,f.assertion);
  assert.equal(e.assertion.status,'PROPOSED');
  const {report,statement,quotes} = e.statements[0];
  assert.equal(statement.id,f.statement);
  assert.equal(report.id,f.report);
  assert.deepEqual(report.origin,{mention:f.speaker});
  assert.deepEqual(report.frame,[f.frame]);
  assert.equal(report.voice,f.voice);
  assert.equal(report.chainState,f.chain);
  assert.equal(e.object?.basis[0].selector.id,f.heading);
  assert.equal(e.object?.basis[0].page,f.headingPage);
  assert.equal(quotes[0].selector.id,f.quote);
  assert.equal(quotes[0].page,f.quotePage);
  assert.equal(quotes[0].volume,f.volume);
  assert.match(quotes[0].raw,/فَتَزَوَّجَهَا/);
}
