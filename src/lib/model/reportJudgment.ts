import { endpointMentions } from './referents';
import type { Assertion, UnitFile } from './types';

type Scope = NonNullable<UnitFile['reportJudgments']>[number];

type Judgment = {
  effect?: Scope['effect'];
  unit: string;
  judgment: string;
  report: string;
  target: { kind: 'report' } | { kind: 'statements'; ids: readonly string[]; assertion?: string } | { kind: 'attribution'; mention: string };
};

type Support = ReadonlyMap<string, readonly (readonly string[])[]>;

type Passage = string | { key: string; start: number; end: number };
type PassageKey = (id: string) => Passage;

function covers(cited: Passage[], part: Passage) {
  if (typeof part === 'string') return cited.includes(part);
  const spans = cited.filter(span => typeof span !== 'string').sort((a, b) => a.start - b.start);
  let cursor = part.start;
  for (const span of spans) {
    if (span.key !== part.key || span.start > cursor) continue;
    cursor = Math.max(cursor, span.end);
    if (cursor >= part.end) return true;
  }
  return false;
}

function overlaps(a: Passage, b: Passage) {
  if (typeof a === 'string' || typeof b === 'string') return a === b;
  return a.key === b.key && a.start < b.end && b.start < a.end;
}

function samePassage(a: Passage, b: Passage) {
  if (typeof a === 'string' || typeof b === 'string') return a === b;
  return a.key === b.key && a.start === b.start && a.end === b.end;
}

function valuePassages(ids: string[], passageKey: PassageKey) {
  const parts: Passage[] = [];
  for (const id of ids) {
    const part = passageKey(id);
    const prior = parts.at(-1);
    if (prior && typeof prior !== 'string' && typeof part !== 'string' &&
        prior.key === part.key && prior.end === part.start) {
      parts[parts.length - 1] = { ...prior, end: part.end };
    } else parts.push(part);
  }
  return parts;
}

function sameProposition(file: UnitFile, a: Assertion, b: Assertion, passageKey: PassageKey) {
  const sameEnd = (x: string, y: string) => x === y || endpointMentions(file, x, 'identity').some(m => m.id === y);
  if (a.predicate !== b.predicate || a.role !== b.role) return false;
  const x = a.value;
  const y = b.value;
  if ('object' in x || 'object' in y) {
    if (!('object' in x && 'object' in y)) return false;
    if (x.with !== y.with && (!x.with || !y.with || !sameEnd(x.with, y.with))) return false;
    if (x.said !== y.said && (!x.said || !y.said || !samePassage(passageKey(x.said), passageKey(y.said)))) return false;
    const direct = sameEnd(a.subject, b.subject) && sameEnd(x.object, y.object);
    const reverse = ['MARRIED', 'SIBLING_OF', 'PATERNAL_COUSIN', 'NEAR'].includes(a.predicate) &&
      sameEnd(a.subject, y.object) && sameEnd(x.object, b.subject);
    if (!direct && !reverse) return false;
    if (!x.word || !y.word) return x.word === y.word;
    const sameCousin = direct ? x.word.of === y.word.of : x.word.of !== y.word.of;
    if (sameCousin) return x.word.kind === y.word.kind;
    return x.word.kind.endsWith('_AMM') && y.word.kind.endsWith('_AMM');
  }
  if (!sameEnd(a.subject, b.subject)) return false;
  if ('parsed' in x || 'parsed' in y) return 'parsed' in x && 'parsed' in y && x.parsed === y.parsed;
  if ('classified' in x || 'classified' in y) return 'classified' in x && 'classified' in y && x.classified === y.classified;
  const left = valuePassages(x.spans, passageKey);
  const right = valuePassages(y.spans, passageKey);
  return left.length === right.length && left.every((part, i) => samePassage(part, right[i]));
}

function authorJudgment(file: UnitFile, judgment: string) {
  const unit = file.unit.id;
  const reports = new Map(file.reports.map(row => [row.id, row]));
  const sources = new Map(file.statements.map(row => [row.id, row]));
  const verdict = sources.get(judgment);
  const author = verdict && reports.get(verdict.report);
  if (!verdict || !author || author.unit !== unit || !verdict.spans.length ||
      verdict.role !== 'AUTHOR_SYNTHESIS' || !('workAuthor' in author.origin)) {
    throw Error('Expected an explicit author judgment ' + judgment);
  }
  return { reports, sources, verdict, author };
}

export function traceJudgment(file: UnitFile, scope: Judgment, support: Support = new Map(), { passageKey = id => id, assertion: only }: { passageKey?: PassageKey; assertion?: Assertion } = {}) {
  const { unit, judgment, report } = scope;
  if (file.unit.id !== unit) throw Error('Wrong judgment unit ' + unit);
  const { reports, sources, verdict, author } = authorJudgment(file, judgment);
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

  const id = scope.target.kind === 'statements' ? scope.target.assertion : undefined;
  const claim = id === undefined ? undefined : file.assertions.find(row => row.id === id);
  if (id !== undefined && (!claim || [...covered].some(statement => !claim.restsOn.includes(statement)))) {
    throw Error('Assertion outside judged statements ' + id);
  }
  const passages = scope.target.kind === 'statements' && scope.effect !== 'AFFIRM'
    ? scope.target.ids.map(statement => sources.get(statement)!.spans.map(passageKey)).filter(parts => parts.length)
    : [];

  const impacts = (only ? [only] : file.assertions).flatMap(assertion => {
    if (claim && claim.id !== assertion.id && !sameProposition(file, assertion, claim, passageKey)) return [];
    const groups = support.get(assertion.id) ?? assertion.supportRoutes;
    function affected(group: readonly string[]) {
      const hits = new Set(group.filter(id => covered.has(id)));
      if (passages.length) {
        const citations = group.flatMap(id => {
          const source = sources.get(id);
          return source?.report === report && id !== judgment ? [{ id, spans: source.spans.map(passageKey) }] : [];
        });
        const cited = citations.flatMap(c => c.spans);
        for (const parts of passages) {
          if (!parts.every(part => covers(cited, part))) continue;
          for (const { id, spans } of citations) {
            if (spans.some(span => parts.some(part => overlaps(span, part)))) hits.add(id);
          }
        }
      }
      return group.filter(id => hits.has(id));
    }
    const routes = groups?.map(group => ({ statements: group, affected: affected(group) }));
    const matched = routes ? assertion.restsOn.filter(id => routes.some(r => r.affected.includes(id))) : affected(assertion.restsOn);
    if (!matched.length) return [];
    for (const id of assertion.restsOn) {
      const source = sources.get(id);
      if (!source?.spans.length || reports.get(source.report)?.unit !== unit) {
        throw Error('Unknown supporting statement or report ' + id);
      }
    }
    validateRoutes(assertion, groups);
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

function validateRoutes(assertion: Assertion, groups: readonly (readonly string[])[] | undefined) {
  if (!groups) return;
  const basis = new Set(assertion.restsOn);
  const cited = new Set(groups.flat());
  if (!groups.length || groups.some(group => !group.length) ||
      cited.size !== basis.size || assertion.restsOn.some(id => !cited.has(id))) {
    throw Error('Support must account for exactly the cited statements of ' + assertion.id);
  }
}

function validateObjection(file: UnitFile, judgment: string, id: string) {
  authorJudgment(file, judgment);
  const reading = file.assertions.find(row => row.id === id);
  if (!reading || reading.status !== 'DISPUTED') throw Error('Only a DISPUTED reading can be set aside ' + id);
  if (reading.restsOn.includes(judgment)) throw Error('A reading cannot rest on its own objection ' + id);
  if (reading.counterEvidence?.includes(judgment)) throw Error('repeated counterEvidence statement ' + judgment);
}

export function validateJudgments(file: UnitFile) {
  const seen = new Set<string>();
  for (const assertion of file.assertions) validateRoutes(assertion, assertion.supportRoutes);
  for (const scope of file.reportJudgments ?? []) {
    const ids = 'report' in scope
      ? traceJudgment(file, { ...scope, unit: file.unit.id }).impacts.map(hit => hit.assertion.id)
      : scope.target.ids;
    if (scope.effect !== 'SET_ASIDE') continue;
    for (const id of ids) {
      const key = JSON.stringify([scope.judgment, id]);
      if (seen.has(key)) throw Error('Repeated objection ' + key);
      seen.add(key);
      validateObjection(file, scope.judgment, id);
    }
  }
}

export function judgmentsFor(file: UnitFile, assertion: Assertion, passageKey?: PassageKey) {
  return (file.reportJudgments ?? []).flatMap<Scope & { matched: string[]; blockedRoutes?: number[]; reach: 'all' | 'partial' | 'unresolved' }>(scope => {
    if (!('report' in scope)) {
      if (!scope.target.ids.includes(assertion.id)) return [];
      validateObjection(file, scope.judgment, assertion.id);
      return [{ ...scope, matched: assertion.restsOn, reach: 'all' }];
    }
    const [impact] = traceJudgment(file, { ...scope, unit: file.unit.id }, undefined, { passageKey, assertion }).impacts;
    if (impact && scope.effect === 'SET_ASIDE') validateObjection(file, scope.judgment, assertion.id);
    if (!impact) return [];
    const { matched, routes, reach } = impact;
    if (routes && challengesSupport(scope)) {
      const surviving = new Set(routes.filter(r => !r.affected.length).flatMap(r => r.statements));
      if (matched.some(id => surviving.has(id))) {
        const blockedRoutes = routes.flatMap((r, i) => r.affected.length ? [i] : []);
        return [{ ...scope, matched: matched.filter(id => !surviving.has(id)), blockedRoutes, reach }];
      }
    }
    return [{ ...scope, matched, reach }];
  });
}

export function objections(file: UnitFile, assertion: Assertion) {
  return judgmentsFor(file, assertion).filter(j => j.effect === 'SET_ASIDE').map(j => j.judgment);
}

export function challengesSupport(scope: Scope) {
  return scope.effect !== 'AFFIRM' && scope.effect !== 'SET_ASIDE';
}

export function supportedRoutes(assertion: Assertion, judgments: ReturnType<typeof judgmentsFor>) {
  const challenges = judgments.filter(challengesSupport);
  const routes = assertion.supportRoutes ?? [assertion.restsOn];
  return routes.filter((route, i) => !challenges.some(j =>
    j.blockedRoutes ? j.blockedRoutes.includes(i) : route.some(id => j.matched.includes(id))));
}

export function readingSetAside({ assertion, reportJudgments = [] }: {
  assertion: Assertion;
  reportJudgments?: ReturnType<typeof judgmentsFor>;
}) {
  const affected = new Set(reportJudgments.filter(j => j.effect === 'SET_ASIDE').flatMap(j => j.matched));
  if (!affected.size) return false;
  if (!assertion.supportRoutes) return assertion.restsOn.every(id => affected.has(id));
  const routes = supportedRoutes(assertion, reportJudgments);
  return routes.length > 0 && routes.every(route => route.some(id => affected.has(id)));
}

export function supportedStatements(assertion: Assertion, judgments: ReturnType<typeof judgmentsFor>) {
  const independent = new Set(supportedRoutes(assertion, judgments).flat());
  return assertion.restsOn.filter(id => independent.has(id));
}
