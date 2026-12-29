import { expect, it } from 'vitest';
import { resolveEvidence, keyOf } from '../../../src/lib/knowledge/evidence';
import { revision } from '../../../src/lib/knowledge/closure';
import { select } from '../../../src/lib/knowledge/publication';
import { loadModel } from '../../../src/lib/model/load';
import { unitLookup } from '../../../src/lib/model/review';
import { UnitFileSchema, type UnitFile } from '../../../src/lib/model/types';
import { checkReadings, readingSnapshot } from '../../../src/lib/model/verification';
import { validateJudgments } from '../../../src/lib/model/reportJudgment';
import { corpus } from './corpus';

const unit = 'siyar-v4-76-bilal';
const { file, folder } = unitLookup(loadModel('.'))(unit)!;
const scope = { report: 'r_bl_darda', judgment: 'st_bl_munkar', target: { kind: 'report' }, effect: 'WEAK' } as const;

function sample() {
  const source = structuredClone(file);
  source.reportJudgments = [scope];
  source.assertions = source.assertions.filter(a => a.rejectedBy?.includes(scope.judgment));
  for (const row of source.assertions) delete row.rejectedBy;
  return source;
}

const folders = (source: UnitFile) => [{ ...folder, units: [source] }];
function publication(source: UnitFile) {
  const lookup = unitLookup(folders(UnitFileSchema.parse(source)));
  const records = source.assertions.map(a => resolveEvidence({ unit, assertion: a.id, predicate: a.predicate }, lookup));
  const publications = records.map(e => ({ id: e.id, record: e.id, revision: revision(e) }));
  return select(records, { target: 'preview', publications });
}

it('holds all five dependent readings despite explicit publication, and only the affected ones for a partial judgment', () => {
  const source = sample();
  const [one, two] = source.assertions;
  source.assertions.push({ ...one, id: 'fourth' }, { ...two, id: 'fifth' });
  const all = publication(source);
  expect(all.selected).toEqual([]);
  expect(all.excluded).toEqual(source.assertions.map(a => ({
    id: keyOf('assertion', unit, a.id), reason: 'challenged support',
  })));
  source.reportJudgments = [{ ...scope, target: { kind: 'statements', ids: one.restsOn } }];
  const partial = publication(source);
  expect(partial.selected.map(s => s.evidence.assertion.id)).toEqual(
    source.assertions.filter(a => !a.restsOn.includes(one.restsOn[0])).map(a => a.id));
  source.reportJudgments = [];
  expect(publication(source).selected).toHaveLength(source.assertions.length);
});

it('retains disputed attribution and its judge while publishing only independent support', () => {
  const source = sample();
  source.reportJudgments = [{ ...scope, target: { kind: 'attribution', mention: 'm_bl_darda' } }];
  const [claim] = source.assertions;
  const [first] = claim.restsOn;
  const independent = 'st_bl_musayyab';
  claim.restsOn.push(independent);
  expect(publication(source).selected).toEqual([]);
  claim.supportRoutes = [[first, independent]];
  expect(publication(source).selected).toEqual([]);
  claim.supportRoutes = [[first], [independent]];
  const { selected } = publication(source);
  expect(selected.map(s => s.evidence.statements.map(s => s.statement.id))).toEqual([[independent]]);
  expect(selected[0].evidence.withheldStatements?.map(s => s.statement.id)).toEqual([first]);
  expect(selected[0].evidence.reportJudgments).toMatchObject([{
    target: { kind: 'attribution' }, verdict: { statement: { id: scope.judgment } }, matched: [first], reach: 'partial',
  }]);
  expect(selected[0].evidence.assertion.rejectedBy).toBeUndefined();
  claim.supportRoutes = [[independent]];
  expect(() => validateJudgments(source)).toThrow(/exactly/);
});

it('expires verification when the scope changes even if the text and asserted value are unchanged', () => {
  const source = sample();
  const [claim] = source.assertions;
  const before = readingSnapshot(folders(source), '.');
  const id = keyOf('assertion', unit, claim.id);
  claim.verification = 'CHECKED';
  claim.checkedRevision = before.get(id)!.revision;
  const checks = new Map([[id, claim.checkedRevision]]);
  const current = () => readingSnapshot(folders(UnitFileSchema.parse(source)), '.');
  expect(checkReadings(before, current(), checks).size).toBe(0);
  source.reportJudgments = [{ ...scope, target: { kind: 'statements', ids: claim.restsOn } }];
  expect(() => checkReadings(before, current(), checks)).toThrow(/expired check/);
});

it('excludes printed readings before research projection and from publication even with a matching revision', () => {
  const source = sample();
  source.reportJudgments = [];
  for (const row of source.assertions) row.verification = 'AS_PRINTED';
  const result = corpus(folders(source), [source], { target: 'preview', publications: [] });
  expect(result.excluded).toEqual(source.assertions.map(row => ({ unit, assertion: row.id, reason: 'AS_PRINTED' })));
  expect(corpus(folders(source), [source]).graph.evidence).toEqual([]);
  expect(publication(source).selected).toEqual([]);
});

it('keeps unsupported place ties out of the graph used to prepare preview even with matching publications', () => {
  const source = sample();
  const model = folders(source);
  const lookup = unitLookup(model);
  const publications = source.assertions.map(a => {
    const e = resolveEvidence({ unit, assertion: a.id, predicate: a.predicate }, lookup);
    return { id: e.id, record: e.id, revision: revision(e) };
  });
  const research = corpus(model, [source]);
  const preview = corpus(model, [source], { target: 'preview', publications });
  expect(research.excluded).toEqual(source.assertions.map(a => ({ unit, assertion: a.id, reason: 'challenged support' })));
  expect(research.graph.relations).toEqual(preview.graph.relations);
  expect(preview.graph.relations).toEqual([]);
  source.reportJudgments = [];
  expect(corpus(model, [source]).graph.relations.length).toBeGreaterThan(0);
});

it('requires quoted values to come from a surviving route', () => {
  const source = sample();
  const [claim] = source.assertions;
  const [challenged] = claim.restsOn;
  const surviving = 'st_bl_musayyab';
  claim.predicate = 'name.variant';
  claim.restsOn.push(surviving);
  claim.supportRoutes = [[challenged], [surviving]];
  const quote = (id: string) => ({ spans: source.statements.find(s => s.id === id)!.spans });
  claim.value = quote(challenged);
  expect(publication(source).selected).toEqual([]);
  claim.value = quote(surviving);
  expect(publication(source).selected.map(s => s.evidence.assertion.id)).toEqual([claim.id]);
});

it('holds a year or a fighting side supplied only by the challenged account', () => {
  const source = sample();
  const [claim] = source.assertions;
  const [challenged] = claim.restsOn;
  const surviving = 'st_bl_musayyab';
  const quotes = (id: string) => source.statements.find(s => s.id === id)!.spans;
  claim.restsOn.push(surviving);
  claim.supportRoutes = [[challenged], [surviving]];
  const value = claim.value;
  if (!('object' in value)) throw Error('Expected a place tie');
  claim.predicate = 'PARTICIPATED_IN';
  claim.value = { ...value, with: value.object };
  expect(publication(source).selected).toEqual([]);
  claim.predicate = 'died.year';
  claim.value = { parsed: 28, spans: quotes(surviving), decadeFrom: quotes(challenged)[0] };
  expect(publication(source).selected).toEqual([]);
  delete claim.value.decadeFrom;
  expect(publication(source).selected.map(s => s.evidence.assertion.id)).toEqual([claim.id]);
});
