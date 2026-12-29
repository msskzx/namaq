import type { UnitFile } from '../../../src/lib/model/types';

type Judgment = {
  unit: string;
  judgment: string;
  report: string;
  target: { kind: 'report' } | { kind: 'statements'; ids: readonly string[] } | { kind: 'attribution'; mention: string };
};

type Support = ReadonlyMap<string, readonly (readonly string[])[]>;

export function traceJudgment(file: UnitFile, scope: Judgment, support: Support = new Map()) {
  const { unit, judgment, report } = scope;
  if (file.unit.id !== unit) throw Error('Wrong judgment unit ' + unit);
  const reports = new Map(file.reports.map(row => [row.id, row]));
  const sources = new Map(file.statements.map(row => [row.id, row]));
  const verdict = sources.get(judgment);
  const author = verdict && reports.get(verdict.report);
  if (!verdict || !author || author.unit !== unit || !verdict.spans.length ||
      verdict.role !== 'AUTHOR_SYNTHESIS' || !('workAuthor' in author.origin)) {
    throw Error('Expected an explicit author judgment ' + judgment);
  }
  const target = reports.get(report);
  if (!target || target.unit !== unit) throw Error('Unknown report ' + report);
  if (scope.target.kind === 'attribution' &&
      (!('mention' in target.origin) || target.origin.mention !== scope.target.mention)) {
    throw Error('Attribution does not match the report origin');
  }
  const covered = new Set(scope.target.kind === 'statements' ? scope.target.ids :
    file.statements.filter(row => row.report === report).map(row => row.id));
  if (!covered.size || covered.has(judgment)) throw Error('Invalid judgment scope');
  for (const id of covered) {
    if (sources.get(id)?.report !== report) throw Error('Statement outside judged report ' + id);
  }

  const impacts = file.assertions.flatMap(assertion => {
    const matched = assertion.restsOn.filter(id => covered.has(id));
    if (!matched.length) return [];
    for (const id of assertion.restsOn) {
      const source = sources.get(id);
      if (!source?.spans.length || reports.get(source.report)?.unit !== unit) {
        throw Error('Unknown supporting statement or report ' + id);
      }
    }
    const groups = support.get(assertion.id);
    const basis = new Set(assertion.restsOn);
    if (groups && (!groups.length || groups.some(group => !group.length) ||
        groups.flat().some(id => !basis.has(id)) || new Set(groups.flat()).size !== basis.size)) {
      throw Error('Support must account for exactly the cited statements of ' + assertion.id);
    }
    const routes = groups?.map(group => ({ statements: group, affected: group.filter(id => covered.has(id)) }));
    const reach: 'all' | 'partial' | 'unresolved' = routes
      ? routes.every(route => route.affected.length) ? 'all' : 'partial'
      : matched.length === assertion.restsOn.length ? 'all' : 'unresolved';
    return [{ assertion, matched, routes, reach }];
  });
  for (const id of support.keys()) {
    if (!impacts.some(row => row.assertion.id === id)) throw Error('Unexpected support for ' + id);
  }
  return { unit, verdict, author, target, scope: scope.target, impacts };
}

export function projectRejection(file: UnitFile, scope: Judgment, support?: Support): UnitFile {
  if (scope.target.kind === 'attribution') throw Error('Attribution alone cannot reject a claim');
  const { impacts } = traceJudgment(file, scope, support);
  const affected = new Set(impacts.map(hit => {
    if (hit.reach !== 'all' || hit.assertion.status !== 'DISPUTED') {
      throw Error('Cannot project a claim-wide rejection for ' + hit.assertion.id);
    }
    return hit.assertion.id;
  }));
  const assertions = file.assertions.map(row =>
    affected.has(row.id) && !row.rejectedBy?.includes(scope.judgment)
      ? { ...row, rejectedBy: [...row.rejectedBy ?? [], scope.judgment] }
      : row);
  return { ...file, assertions };
}
