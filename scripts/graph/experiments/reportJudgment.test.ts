import { expect, it } from 'vitest';
import { loadModel } from '../../../src/lib/model/load';
import { unitLookup } from '../../../src/lib/model/review';
import { resolveEvidence } from '../../../src/lib/knowledge/evidence';
import { revision } from '../../../src/lib/knowledge/closure';
import { traceJudgment, projectRejection } from './reportJudgment';

const folders = loadModel('.');
const lookup = unitLookup(folders);
const scope = { unit: 'siyar-v4-76-bilal', report: 'r_bl_darda', judgment: 'st_bl_munkar', target: { kind: 'report' as const } };
const { file, folder } = lookup(scope.unit)!;

it('reconstructs the existing Bilal evidence without per-claim copies of the author judgment', () => {
  const input = structuredClone(file);
  const expected = input.assertions.filter(row => row.rejectedBy?.includes(scope.judgment));
  for (const row of expected) delete row.rejectedBy;
  const { impacts } = traceJudgment(input, scope);
  expect(impacts.map(row => row.assertion.id)).toEqual(expected.map(row => row.id));
  expect(impacts.length).toBeGreaterThan(0);
  const derived = projectRejection(input, scope);
  expect(derived).toEqual(file);
  expect(projectRejection(derived, scope)).toEqual(file);
  const candidate = unitLookup([{ ...folder, units: [derived] }]);
  for (const row of expected) {
    const ref = { unit: scope.unit, assertion: row.id, predicate: row.predicate };
    const original = resolveEvidence(ref, lookup);
    expect(revision(resolveEvidence(ref, candidate))).toEqual(revision(original));
    expect(revision(resolveEvidence(ref, () => ({ folder, file: input })))).not.toEqual(revision(original));
  }
});

it('limits a partial judgment to cited statements and leaves ungraded claims alone', () => {
  const [first, second] = file.statements.filter(row => row.report === scope.report);
  const input = structuredClone(file);
  for (const row of input.assertions) delete row.rejectedBy;
  const partial = { ...scope, target: { kind: 'statements' as const, ids: [first.id] } };
  const result = traceJudgment(input, partial);
  const projected = projectRejection(input, partial);
  expect(projected.assertions.find(row => row.restsOn.includes(first.id))!.rejectedBy).toEqual([scope.judgment]);
  expect(projected.assertions.find(row => row.restsOn.includes(second.id))!.rejectedBy).toBeUndefined();
  expect(result.impacts.map(row => row.assertion.id)).toEqual(
    file.assertions.filter(row => row.restsOn.includes(first.id)).map(row => row.id));
  expect(result.impacts.some(row => row.matched.includes(second.id))).toBe(false);
  expect(() => traceJudgment(file, { ...scope, target: {kind: 'statements', ids: ['st_bl_musayyab']} })).toThrow(/outside/);
  expect(() => traceJudgment(file, { ...scope, judgment: first.id })).toThrow(/author judgment/);
});

it('distinguishes a required premise from an independent route without guessing from a flat list', () => {
  const first = file.statements.find(row => row.report === scope.report)!.id;
  const other = 'st_bl_musayyab';
  const assertion = { ...file.assertions.find(row => row.restsOn.includes(first))!, id: 'fixture', restsOn: [first, other] };
  const sample = { ...file, assertions: [assertion] };
  const trace = (routes?: string[][]) => traceJudgment(sample, scope,
    routes && new Map([[assertion.id, routes]])).impacts[0];
  expect(() => projectRejection(sample, scope)).toThrow(/claim-wide/);
  expect(() => projectRejection(sample, scope, new Map([[assertion.id, [[first], [other]]]]))).toThrow(/claim-wide/);
  const invalid = { ...sample, assertions: [{ ...assertion, restsOn: [first, 'missing'] }] };
  expect(() => traceJudgment(invalid, scope, new Map([[assertion.id, [[first], ['missing']]]]))).toThrow(/supporting statement/);
  expect(trace().reach).toBe('unresolved');
  expect(trace([[first, other]]).reach).toBe('all');
  expect(trace([[first], [other]])).toMatchObject({
    reach: 'partial', routes: [{ affected: [first] }, { affected: [] }],
  });
  expect(() => trace([[first]])).toThrow(/exactly/);
  expect(() => trace([[first], [other, 'invented']])).toThrow(/exactly/);
});

it('keeps a challenge to the attributed origin separate from a rejection of the content', () => {
  const attribution = { ...scope, target: { kind: 'attribution' as const, mention: 'm_bl_darda' } };
  expect(traceJudgment(file, attribution).scope).toEqual(attribution.target);
  expect(() => projectRejection(file, attribution)).toThrow(/Attribution/);
  expect(() => traceJudgment(file, { ...scope, target: { kind: 'attribution', mention: 'another' } })).toThrow(/origin/);
});
