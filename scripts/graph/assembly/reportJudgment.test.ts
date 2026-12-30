import { describe, expect, it } from 'vitest';
import { resolveEvidence, keyOf } from '../../../src/lib/knowledge/evidence';
import { revision } from '../../../src/lib/knowledge/closure';
import { select } from '../../../src/lib/knowledge/publication';
import { checkModel } from '../../../src/lib/model/check';
import { loadModel } from '../../../src/lib/model/load';
import { closureOf, unitLookup } from '../../../src/lib/model/review';
import { UnitFileSchema, type UnitFile } from '../../../src/lib/model/types';
import { checkReadings, readingSnapshot, verifyReadings } from '../../../src/lib/model/verification';
import { objections, supportedRoutes, traceJudgment, validateJudgments } from '../../../src/lib/model/reportJudgment';
import { corpus } from './corpus';

const unit = 'siyar-v4-76-bilal';
const model = loadModel('.');
const lookup = unitLookup(model);
const { file, folder } = lookup(unit)!;
const scope = { report: 'r_bl_darda', judgment: 'st_bl_munkar', target: { kind: 'report' }, effect: 'WEAK' } as const;

function unmarked() {
  const source = structuredClone(file);
  for (const row of source.assertions) {
    delete row.verification;
    delete row.checkedRevision;
  }
  return source;
}

it('limits a judgment to the intended date component or side even when numbers coincide', () => {
  for (const [predicate, first, second] of [['DEATH_DATE','year','month'],['COUNT','muslims','others']] as const) {
    const source = unmarked();
    const statement = source.statements.find(s => s.report === scope.report)!;
    const row = {subject:source.mentions[0].id, predicate, value:{parsed:12, spans:statement.spans},
      status:'PROPOSED' as const, restsOn:[statement.id]};
    source.assertions = [{...row,id:'target',role:first},{...row,id:'other',role:second},{...row,id:'copy',role:first}];
    const result = traceJudgment(source,{...scope,unit,target:{kind:'statements',ids:[statement.id],assertion:'target'}});
    expect(result.impacts.map(i=>i.assertion.id)).toEqual(['target','copy']);
  }
});

function sample() {
  const source = unmarked();
  source.reportJudgments = [scope];
  source.assertions = source.assertions.filter(a => objections(file, a).includes(scope.judgment));
  return source;
}

const folders = (source: UnitFile) => [{ ...folder, units: [source] }];
function publication(source: UnitFile, target: 'preview' | 'prod' = 'preview') {
  const unit = source.unit.id;
  if (source.assertions.some(a => a.verification === 'CHECKED')) {
    const revisions = readingSnapshot(folders(source), '.');
    for (const a of source.assertions) if (a.verification === 'CHECKED') {
      a.checkedRevision = revisions.get(keyOf('assertion', unit, a.id))!.revision;
    }
  }
  const lookup = unitLookup(folders(UnitFileSchema.parse(source)));
  const records = source.assertions.map(a => resolveEvidence({ unit, assertion: a.id, predicate: a.predicate }, lookup));
  const publications = records.map(e => ({ id: e.id, record: e.id, revision: revision(e) }));
  if (target === 'preview') return select(records, { target, publications });
  const reviews = publications.map(p => ({ ...p, id: 'review-' + p.id, reviewer: 'reader', qualification: 'test', date: '2026-12-25' }));
  return select(records, { target, publications, reviews });
}

it('holds all five dependent readings despite explicit publication, and only the affected ones for a partial judgment', () => {
  const source = sample();
  const [one, two] = source.assertions;
  source.assertions.push({ ...one, id: 'fourth' }, { ...two, id: 'fifth' });
  const all = publication(source, 'prod');
  expect(all.selected).toEqual([]);
  expect(all.excluded).toEqual(source.assertions.map(a => ({
    id: keyOf('assertion', unit, a.id), reason: 'challenged support',
  })));
  source.reportJudgments = [{ ...scope, target: { kind: 'statements', ids: one.restsOn } }];
  const partial = publication(source);
  expect(partial.selected.map(s => s.evidence.assertion.id)).toEqual(
    source.assertions.filter(a => !a.restsOn.includes(one.restsOn[0])).map(a => a.id));
  source.reportJudgments = [];
  expect(publication(source, 'prod').selected).toHaveLength(source.assertions.length);
});

it('retains disputed attribution and its judge while publishing only independent support', () => {
  const source = structuredClone(file);
  source.assertions = source.assertions.filter(a => a.id === 'a_bl_mother2');
  source.reportJudgments = [{ ...scope, report: 'r_bl_saad', target: { kind: 'attribution', mention: 'm_bl_saad' } }];
  const [claim] = source.assertions;
  const [first] = claim.restsOn;
  claim.verification = 'CHECKED';
  const independent = 'st_bl_mother';
  claim.restsOn.push(independent);
  const reach = () => traceJudgment(source, { ...scope, unit, report: 'r_bl_saad' }).impacts[0].reach;
  expect(reach()).toBe('unresolved');
  expect(publication(source).selected).toEqual([]);
  claim.supportRoutes = [[first, independent]];
  expect(reach()).toBe('all');
  expect(publication(source).selected).toEqual([]);
  claim.supportRoutes = [[first], [independent]];
  const { selected } = publication(source);
  expect(publication(source, 'prod').selected.map(row => row.evidence)).toEqual(selected.map(row => row.evidence));
  expect(selected.map(s => s.evidence.statements.map(s => s.statement.id))).toEqual([[independent]]);
  expect(selected[0].evidence).toMatchObject({
    subject: { mention: { exact: 'وَأُمُّهُ' }, quote: { page: '347' } },
    object: { quote: { page: '347' } },
    withheldStatements: [{ statement: { id: first }, quotes: [{ page: '351' }] }],
    assertion: { subject: 'm_bl_sa' },
  });
  expect(selected[0].evidence.reportJudgments).toMatchObject([{
    target: { kind: 'attribution' }, verdict: { statement: { id: scope.judgment } }, matched: [first], reach: 'partial',
  }]);
  claim.supportRoutes = [[independent]];
  expect(() => validateJudgments(source)).toThrow(/exactly/);
});

it.each([false, true])('requires each independent account to name both parties even without a challenge (affirmed: %s)', affirmed => {
  const source = structuredClone(file);
  const claim = source.assertions.find(a => a.id === 'a_bl_mother2')!;
  source.assertions = [claim];
  if (affirmed) source.reportJudgments = [{ ...scope, report: 'r_bl_saad', effect: 'AFFIRM' }];
  const [first] = claim.restsOn;
  const readWith = (second: string) => {
    claim.restsOn = [first, second];
    claim.supportRoutes = claim.restsOn.map(id => [id]);
    return publication(source);
  };
  expect(readWith('st_bl_musayyab').excluded.map(e => e.reason)).toEqual(['challenged support']);
  expect(readWith('st_bl_mother').selected.map(s => s.evidence.statements.map(t => t.statement.id)))
    .toEqual([[first, 'st_bl_mother']]);
});

it('accepts independent mentions of the same place only with unambiguous support', () => {
  const source = structuredClone(file);
  const claim = source.assertions.find(a => a.id === 'a_bl_di_sham')!;
  source.assertions = [claim];
  source.reportJudgments = [{ ...scope, report: source.statements.find(s => s.id === claim.restsOn[0])!.report }];
  claim.verification = 'CHECKED';
  claim.restsOn.push('st_bl_musayyab');
  claim.supportRoutes = claim.restsOn.map(id => [id]);
  const result = publication(source);
  const issues = () => checkModel(folders(source), '.').filter(issue => issue.includes('assertion ' + claim.id));
  expect(issues()).toEqual([]);
  expect(result.selected.map(s => s.evidence.statements.map(t => t.statement.id))).toEqual([['st_bl_musayyab']]);
  const quoted = source.spans.find(s => s.id === 'sp_bl_musayyab')!;
  source.spans.push({ ...quoted, id: 'place_excerpt', exact: 'فَذَهَبَ إِلَى الشَّامِ', suffix: '، فَمَاتَ' });
  const mention = source.mentions.find(m => m.id === 'm_bl_sham2')!;
  mention.parent = 'place_excerpt';
  source.spans.push({ ...quoted, id: 'elsewhere', exact: 'الشَّامِ', prefix: 'أَذَانَ أَهْلِ ' });
  source.mentions.push({ ...mention, id: 'other_place', parent: 'elsewhere' });
  expect(publication(source).selected[0].evidence.mentions.some(m => m.id === 'other_place')).toBe(false);
  expect(issues()).toEqual([]);
  expect(publication(source).selected.map(s => s.evidence.assertion.id)).toEqual([claim.id]);
  const place = source.identifications.find(i => i.mention === 'm_bl_sham2')!;
  source.identifications.push({ ...place, id: 'alternative', place: 'damascus' });
  expect(issues().join()).toMatch(/st_bl_musayyab, which does not say it/);
  expect(publication(source).selected).toEqual([]);
  source.identifications.pop();
  place.status = 'REJECTED';
  expect(issues().join()).toMatch(/st_bl_musayyab, which does not say it/);
  expect(publication(source).selected).toEqual([]);
});

it('recognizes the Prophet in both accounts of Maymunah’s marriage unless identification was rejected', () => {
  const source = structuredClone(lookup('siyar-v5-27-maymunah')!.file);
  const claim = source.assertions.find(a => a.id === 'a_my_w_prophet')!;
  source.assertions = [claim];
  const verdict = source.statements.find(s => s.id === 'st_my_name')!;
  verdict.role = 'AUTHOR_SYNTHESIS';
  source.reportJudgments = [{
    report: 'r_my0', judgment: verdict.id, effect: 'WEAK', target: { kind: 'statements', ids: ['st_my_zawj'] },
  }];
  claim.verification = 'CHECKED';
  claim.restsOn.push('st_my_h3');
  claim.supportRoutes = claim.restsOn.map(id => [id]);
  const result = publication(source);
  expect(checkModel(folders(source), '.')).toEqual([]);
  expect(result.selected.map(s => s.evidence.statements.map(t => t.statement.id))).toEqual([['st_my_h3']]);
  source.identifications.push({
    id: 'rejected', mention: 'm_my_prophet2', agent: 'prophet-muhammad', status: 'REJECTED',
    basis: source.identifications.find(i => i.mention === 'm_my_h3')!.basis,
  });
  expect(publication(source).selected).toEqual([]);
});

it('holds a relationship when a surviving route lacks either endpoint', () => {
  const source = structuredClone(file);
  source.assertions = source.assertions.filter(a => a.id === 'a_bl_mother2');
  const [claim] = source.assertions;
  source.reportJudgments = [{ ...scope, report: 'r_bl_saad' }];
  source.assertions[0].verification = 'CHECKED';
  for (const missing of ['m_bl_mo', 'm_bl_hamamah']) {
    const changed = structuredClone(source);
    changed.identifications = changed.identifications.filter(i => i.mention !== missing);
    const [row] = changed.assertions;
    row.restsOn.push('st_bl_mother');
    row.supportRoutes = row.restsOn.map(id => [id]);
    expect(publication(changed).selected).toHaveLength(0);
  }
  claim.restsOn.push('st_bl_musayyab');
  claim.supportRoutes = claim.restsOn.map(id => [id]);
  expect(publication(source).selected).toEqual([]);
});

it('expires verification when the scope changes even if the text and asserted value are unchanged', () => {
  const source = sample();
  const [claim] = source.assertions;
  const before = readingSnapshot(folders(source), '.');
  const id = keyOf('assertion', unit, claim.id);
  claim.verification = 'CHECKED';
  claim.checkedRevision = before.get(id)!.revision;
  const current = () => verifyReadings(folders(UnitFileSchema.parse(source)), '.');
  expect(() => checkReadings(before, current(), new Set([id]))).not.toThrow();
  source.reportJudgments = [{ ...scope, target: { kind: 'statements', ids: claim.restsOn } }];
  expect(current).toThrow(/expired check/);
});

it('excludes printed readings before research projection and from publication even with a matching revision', () => {
  const source = sample();
  source.reportJudgments = [];
  for (const row of source.assertions) row.verification = 'AS_PRINTED';
  const result = corpus(folders(source), [source], { target: 'preview', publications: [] });
  expect(result.excluded).toEqual(source.assertions.map(row => ({ unit, assertion: row.id, reason: 'AS_PRINTED' })));
  expect(corpus(folders(source), [source]).graph.evidence).toEqual([]);
  expect(publication(source, 'prod').selected).toEqual([]);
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
  claim.verification = 'CHECKED';
  const surviving = 'st_bl_musayyab';
  claim.predicate = 'NAME';
  claim.role = 'variant';
  claim.restsOn.push(surviving);
  claim.supportRoutes = [[challenged], [surviving]];
  const quote = (id: string) => ({ spans: source.statements.find(s => s.id === id)!.spans });
  claim.value = quote(challenged);
  expect(publication(source).selected).toEqual([]);
  claim.value = quote(surviving);
  expect(publication(source).selected.map(s => s.evidence.assertion.id)).toEqual([claim.id]);
});

it('holds a year when only the challenged account supplies its decade', () => {
  const source = sample();
  const [claim] = source.assertions;
  const [challenged] = claim.restsOn;
  claim.verification = 'CHECKED';
  const surviving = 'st_bl_musayyab';
  const quotes = (id: string) => source.statements.find(s => s.id === id)!.spans;
  claim.restsOn.push(surviving);
  claim.supportRoutes = [[challenged], [surviving]];
  claim.predicate = 'DEATH_DATE';
  claim.role = 'year';
  claim.value = { parsed: 28, spans: quotes(surviving), decadeFrom: quotes(challenged)[0] };
  expect(publication(source).selected).toEqual([]);
  delete claim.value.decadeFrom;
  expect(publication(source).selected.map(s => s.evidence.assertion.id)).toEqual([claim.id]);
});

describe('verification of new and changed assertions', () => {
  const file = unmarked();
  const fixture = (unit = file) => model.map(folder => ({
    ...folder,
    units: folder.units.map(row => row.unit.id === unit.unit.id ? unit : { ...row, assertions: [] }),
  }));
  const snapshot = (unit = file) => readingSnapshot(fixture(unit), '.');
  const before = snapshot();
  const affected = file.assertions.filter(row => objections(file, row).includes(scope.judgment));
  const key = (id: string) => keyOf('assertion', file.unit.id, id);

  it('requires a mark even if another unmarked assertion disappears', () => {
    expect(() => checkReadings(before, snapshot(), new Set())).not.toThrow();
    const edited = structuredClone(file);
    const row = edited.assertions.find(a => a.id === affected[0].id)!;
    row.id = 'replacement';
    const next = snapshot(edited);
    expect(next.size).toBe(before.size);
    expect(() => checkReadings(before, next, new Set())).toThrow(/Verification required.*replacement/);
    Object.assign(row, { verification: 'AS_PRINTED' });
    const saved = snapshot(edited);
    expect(() => checkReadings(before, saved, new Set())).not.toThrow();
    expect(() => checkReadings(saved, next, new Set())).toThrow(/Verification required/);
  });

  it('binds checks to evidence, including the shared judgment, independently of disagreement', () => {
    const edited = structuredClone(file);
    const checks = new Set<string>();
    for (const claim of affected) {
      expect(claim.status).toBe('DISPUTED');
      const id = key(claim.id);
      checks.add(id);
      Object.assign(edited.assertions.find(row => row.id === claim.id)!, { verification: 'CHECKED' });
    }
    expect(checks.size).toBeGreaterThan(0);
    const checked = () => verifyReadings(fixture(edited), '.');
    expect(checked).toThrow(/expired check/);
    for (const row of edited.assertions) if (row.verification === 'CHECKED') {
      row.checkedRevision = before.get(key(row.id))!.revision;
    }
    const marked = checked();
    expect(() => checkReadings(before, marked, new Set())).toThrow(/Missing verified extraction/);
    expect(() => checkReadings(before, marked, checks)).not.toThrow();
    expect(() => checkReadings(marked, marked, new Set())).not.toThrow();
    expect(() => checkReadings(marked, marked, new Set(), checks)).toThrow(/Missing verified extraction/);
    const judgment = edited.statements.find(s => s.id === 'st_bl_munkar')!;
    judgment.spans = [edited.statements.find(s => s.id === 'st_bl_darda_dar')!.spans[0]];
    const changed = snapshot(edited);
    for (const id of checks) expect(changed.get(id)!.revision).not.toEqual(marked.get(id)!.revision);
    expect(checked).toThrow(/expired check/);
    for (const row of edited.assertions) if (row.verification === 'CHECKED') {
      row.checkedRevision = changed.get(key(row.id))!.revision;
    }
    expect(() => checkReadings(marked, checked(), new Set())).toThrow(/Missing verified extraction/);
  });

  it('requires verification when an unchanged ID acquires a different value or status', () => {
    const edited = structuredClone(file);
    const claim = edited.assertions.find(row => row.id === affected[0].id)!;
    claim.value = structuredClone(affected[1].value);
    expect(() => checkReadings(before, snapshot(edited), new Set())).toThrow(/Verification required/);
    claim.value = affected[0].value;
    claim.status = 'PROPOSED';
    delete edited.reportJudgments;
    expect(() => checkReadings(before, snapshot(edited), new Set())).toThrow(/Verification required/);
  });

  it('requires foreign evidence and expires a check if its printing changes', () => {
    const sample = fixture(lookup('tirmidhi-3747')!.file);
    const id = keyOf('assertion', 'tirmidhi-3747', 'a_tr_ab');
    const prior = readingSnapshot(sample, '.');
    expect(prior.has(id)).toBe(true);
    const source = unitLookup(sample)('siyar-v3-abu-bakr')!;
    const edition = source.file.spans.find(row => row.id === 'sp_ab_heading')!.edition;
    source.folder.editions = source.folder.editions.map(row =>
      row.slug === edition ? { ...row, printing: 'different printing' } : row);
    expect(readingSnapshot(sample, '.').get(id)!.revision).not.toBe(prior.get(id)!.revision);
    expect(() => readingSnapshot(sample.filter(row => row !== source.folder), '.')).toThrow(/unknown unit/);
  });

  it('tracks a decade supplied by a separate passage outside the claim statement', () => {
    const sample = structuredClone(lookup('siyar-v6-15-amr-ibn-al-as')!.file);
    const id = keyOf('assertion', sample.unit.id, 'a_am_d42');
    const prior = snapshot(sample).get(id)!.revision;
    const context = sample.spans.find(row => row.id === 'sp_am_d43')!;
    context.prefix = context.prefix!.slice(1);
    expect(snapshot(sample).get(id)!.revision).not.toBe(prior);
  });
});

it('shows disputed readings with the objection and holds them if the report itself is challenged', () => {
  const source = sample();
  source.reportJudgments = structuredClone(file.reportJudgments)!;
  const [claim] = source.assertions;
  const statement = source.statements.find(s => s.id === claim.restsOn[0])!;
  source.statements.push({ ...statement, id: 'later' });
  const later = { ...claim, id: 'new-reading', restsOn: ['later'] };
  source.assertions.push(later);
  const shown = publication(source, 'prod').selected;
  expect(shown.map(row => row.evidence.assertion.id)).toEqual(source.assertions.map(a => a.id));
  for (const { evidence } of shown) {
    expect(evidence.statements.map(s => s.statement.id)).toEqual(evidence.assertion.restsOn);
    expect(evidence.reportJudgments).toMatchObject([{
      effect: 'SET_ASIDE', report: scope.report, target: { kind: 'report' },
      verdict: { statement: { id: scope.judgment } }, matched: evidence.assertion.restsOn,
    }]);
  }
  later.status = 'PROPOSED';
  expect(() => validateJudgments(source)).toThrow(/Only a DISPUTED/);
  later.status = 'DISPUTED';
  source.reportJudgments.push(scope);
  expect(publication(source, 'prod').selected).toEqual([]);
});

it('rejects mismatched judgment targets', () => {
  const whole = { ...scope, unit };
  expect(() => traceJudgment(file, { ...whole, target: { kind: 'attribution', mention: 'another' } })).toThrow(/origin/);
  expect(() => traceJudgment(file, { ...whole, target: { kind: 'statements', ids: ['st_bl_musayyab'] } })).toThrow(/outside/);
});

it('keeps a marriage judgment off separate parentage claims from the same sentence', () => {
  const source = structuredClone(lookup('siyar-sira-prophet')!.file);
  source.statements.push({ id: 'verdict', role: 'AUTHOR_SYNTHESIS', report: 'r_p0', spans: ['sp_p_heading'] });
  source.reportJudgments = [{ report: 'r_p0', judgment: 'verdict', effect: 'WEAK',
    target: { kind: 'statements', ids: ['st_p_khadijah'], assertion: 'a_p_khadijah' } }];
  source.assertions = source.assertions.filter(a => a.restsOn.some(id => ['st_p_children', 'st_p_khadijah'].includes(id)));
  const { selected, excluded } = publication(source);
  const children = source.assertions.filter(a => a.predicate === 'CHILD_OF');
  expect(children.length).toBeGreaterThan(0);
  expect(selected.map(s => s.evidence.assertion.id)).toEqual(children.map(a => a.id));
  expect(excluded.map(e => e.reason)).toEqual(['challenged support']);
  const marriage = source.assertions.find(a => a.id === 'a_p_khadijah')!;
  children[0].restsOn = ['st_p_khadijah'];
  expect(traceJudgment(source, { unit: source.unit.id, report: 'r_p0', judgment: 'verdict', effect: 'WEAK',
    target: { kind: 'statements', ids: ['st_p_khadijah'] } }).impacts.map(hit => hit.assertion.id)).toContain(children[0].id);
  marriage.verification = 'AS_PRINTED';
  expect(publication(source).selected.map(s => s.evidence.assertion.id)).toEqual(children.map(a => a.id));
  source.assertions = children;
  expect(() => validateJudgments(source)).toThrow(/outside judged statements/);
});

it('keeps a doubt about fighting alongside Ali separate from attendance at Siffin', () => {
  const source = structuredClone(lookup('siyar-v5-122-wail-ibn-hujr')!.file);
  const original = source.assertions.find(a => a.id === 'a_wl_siffin')!;
  if (!('object' in original.value && original.value.with)) throw Error('Missing side');
  const statement = source.statements.find(s => s.id === original.restsOn[0])!;
  source.statements.push({ ...statement, id: 'copy' },
    { id: 'verdict', role: 'AUTHOR_SYNTHESIS', report: 'r_wl0', spans: ['sp_wl_head'] });
  const side = original.value.with;
  source.mentions.push({ ...source.mentions.find(m => m.id === side)!, id: 'otherAli' });
  source.identifications.push({ ...source.identifications.find(i => i.mention === side)!, id: 'alias', mention: 'otherAli' });
  const copy = { ...original, restsOn: ['copy'] };
  source.assertions = [original, { ...copy, id: 'attendance', value: { object: original.value.object } },
    { ...copy, id: 'sameSide', value: { ...original.value, with: 'otherAli' } }];
  const { impacts } = traceJudgment(source, { unit: source.unit.id, report: statement.report, judgment: 'verdict',
    effect: 'DOUBT', target: { kind: 'statements', ids: original.restsOn, assertion: original.id } });
  expect(impacts.map(hit => hit.assertion.id)).toEqual([original.id, 'sameSide']);
});

it('matches a repeated distance by its passage and distinguishes a different distance for the same places', () => {
  const source = structuredClone(file);
  const original = source.assertions.find(a => a.id === 'a_bl_or_hijaz')!;
  const statement = source.statements.find(s => s.id === original.restsOn[0])!;
  source.statements.push({ ...statement, id: 'copy' });
  const distance = { ...original, subject: 'm_bl_sarah', predicate: 'NEAR' as const, value: { object: 'm_bl_hijaz', said: 'one' } };
  const copy = { ...distance, subject: distance.value.object, restsOn: ['copy'] };
  source.assertions = [distance, { ...copy, id: 'same', value: { object: distance.subject, said: 'alias' } },
    { ...copy, id: 'other', value: { object: distance.subject, said: 'two' } }];
  const { impacts } = traceJudgment(source, { ...scope, unit, report: statement.report,
    target: { kind: 'statements', ids: original.restsOn, assertion: original.id } }, undefined, { passageKey: id => id === 'alias' ? 'one' : id });
  expect(impacts.map(hit => hit.assertion.id)).toEqual([original.id, 'same']);
});

it('keeps ابن عمة with the named cousin when endpoints are reversed', () => {
  const source = structuredClone(file);
  const original = source.assertions.find(a => a.id === 'a_bl_khalid')!;
  const statement = source.statements.find(s => s.id === original.restsOn[0])!;
  if (!('object' in original.value)) throw Error('Missing person');
  source.statements.push({ ...statement, id: 'copy' });
  const word = { span: statement.spans[0], exact: 'ابن عمة', kind: 'IBN_AMMA', of: 'subject' } as const;
  const cousin = { ...original, predicate: 'PATERNAL_COUSIN' as const, value: { object: original.value.object, word } };
  const copy = { ...cousin, subject: cousin.value.object, restsOn: ['copy'] };
  source.assertions = [cousin, { ...copy, id: 'same', value: { object: cousin.subject, word: { ...word, of: 'object' } } },
    { ...copy, id: 'other', value: { object: cousin.subject, word } }];
  const { impacts } = traceJudgment(source, { ...scope, unit, report: statement.report,
    target: { kind: 'statements', ids: original.restsOn, assertion: original.id } });
  expect(impacts.map(hit => hit.assertion.id)).toEqual([original.id, 'same']);
});

it('keeps a judgment on reversed symmetric ties while preserving direction for parentage', () => {
  const source = structuredClone(file);
  const original = source.assertions.find(a => a.id === 'a_bl_khalid')!;
  const statement = source.statements.find(s => s.id === original.restsOn[0])!;
  if (!('object' in original.value)) throw Error('Missing sibling');
  source.statements.push({ ...statement, id: 'copy' });
  source.reportJudgments = [{ ...scope, report: statement.report, target: { kind: 'statements', ids: original.restsOn, assertion: original.id } }];
  const reverse = { ...original, id: 'reverse', subject: original.value.object, value: { object: original.subject }, restsOn: ['copy'] };
  for (const mention of [original.subject, original.value.object]) {
    const row = source.mentions.find(m => m.id === mention)!;
    const identity = source.identifications.find(i => i.mention === mention)!;
    source.mentions.push({ ...row, id: 'reverse_' + mention, role: row.role === 'SUBJECT' ? 'REFERENT' : 'SUBJECT' });
    source.identifications.push({ ...identity, id: 'reverse_' + identity.id, mention: 'reverse_' + mention });
  }
  reverse.subject = 'reverse_' + original.value.object;
  reverse.value.object = 'reverse_' + original.subject;
  source.assertions = [original, reverse];
  for (const predicate of ['SIBLING_OF', 'MARRIED', 'PATERNAL_COUSIN'] as const) {
    original.predicate = reverse.predicate = predicate;
    expect(publication(source, 'prod').excluded.map(e => e.reason)).toEqual(['challenged support', 'challenged support']);
  }
  original.predicate = reverse.predicate = 'CHILD_OF';
  expect(publication(source, 'prod').selected.map(s => s.evidence.assertion.id)).toEqual(['reverse']);
});

it('checks a repeated passage across joint statements without pooling independent routes or reports', () => {
  const source = structuredClone(file);
  const original = source.assertions.find(a => a.id === 'a_bl_v_tortured')!;
  const statement = source.statements.find(s => s.id === 'st_bl_life')!;
  const span = source.spans.find(s => s.id === 'sp_bl_life')!;
  source.spans.push({ ...span, id: 'rest', exact: span.exact.slice(span.exact.indexOf('شَهِدَ بَدْراً')) });
  const last = { ...statement, id: 'last', spans: ['rest'] };
  source.statements.push({ ...statement, id: 'first', spans: ['sp_bl_v_tortured'] }, last);
  source.reportJudgments = [{ ...scope, report: statement.report, target: { kind: 'statements', ids: [statement.id], assertion: original.id } }];
  original.verification = 'CHECKED';
  const copy = { ...original, id: 'copy', restsOn: ['first', 'last'] };
  source.assertions = [original, copy];
  const impact = () => closureOf(source, copy, [], lookup).reportJudgments?.[0];
  expect(publication(source, 'prod').selected).toEqual([]);
  expect(impact()?.matched).toEqual(copy.restsOn);
  copy.supportRoutes = [['first', 'last']];
  expect(impact()?.reach).toBe('all');
  copy.supportRoutes = [['first'], ['last']];
  expect(impact()).toBeUndefined();
  copy.supportRoutes = [['first', 'last'], ['first']];
  expect(impact()?.reach).toBe('partial');
  expect(supportedRoutes(copy, [impact()!])).toEqual([['first']]);
  delete copy.supportRoutes;
  last.report = 'r_bl_musayyab';
  expect(impact()).toBeUndefined();
});

it('keeps a judgment on a quoted value split across adjacent spans without matching reordered or incomplete text', () => {
  const source = structuredClone(file);
  const original = source.assertions.find(a => a.id === 'a_bl_v_tortured')!;
  const statement = source.statements.find(s => s.id === original.restsOn[0])!;
  const span = source.spans.find(s => s.id === 'sp_bl_v_tortured')!;
  const split = span.exact.indexOf('الَّذِيْنَ');
  source.spans.push({ ...span, id: 'first', exact: span.exact.slice(0, split).trim() },
    { ...span, id: 'last', exact: span.exact.slice(split) },
    { ...span, id: 'after_gap', exact: 'عُذِّبُوا فِي اللهِ', prefix: 'الَّذِيْنَ ' });
  source.statements.push({ ...statement, id: 'duplicate' });
  source.reportJudgments = [{ ...scope, report: statement.report, target: { kind: 'statements', ids: [statement.id], assertion: original.id } }];
  original.verification = 'CHECKED';
  const copy = { ...original, id: 'copy', restsOn: ['duplicate'], value: { spans: ['first', 'last'] } };
  source.assertions = [original, copy];
  expect(publication(source, 'prod').excluded.map(row => row.reason)).toEqual(['challenged support', 'challenged support']);
  for (const parts of [['last', 'first'], ['first'], ['first', 'after_gap'], ['first', 'last', 'last']]) {
    copy.value.spans = parts;
    expect(closureOf(source, copy, [], lookup).reportJudgments).toBeUndefined();
  }
});

it('does not count the same passage in the same report twice to escape a judgment', () => {
  const source = sample();
  const claim = source.assertions.find(a => a.id === 'a_bl_li_sham')!;
  source.assertions = [claim];
  const [first] = claim.restsOn;
  const original = source.statements.find(s => s.id === first)!;
  const passage = source.spans.find(s => s.id === original.spans[0])!;
  source.spans.push({ ...passage, id: 'same_passage' });
  const duplicate = { ...original, id: 'duplicate', spans: ['same_passage'] };
  source.statements.push(duplicate);
  claim.verification = 'CHECKED';
  claim.restsOn.push(duplicate.id);
  claim.supportRoutes = claim.restsOn.map(id => [id]);
  const challenge = { ...scope, target: { kind: 'statements' as const, ids: [first] } };
  source.reportJudgments = [challenge];
  expect(publication(source, 'prod').excluded.map(e => e.reason)).toEqual(['challenged support']);
  const copy = source.spans.find(s => s.id === 'same_passage')!;
  copy.exact = passage.exact + '.';
  expect(publication(source, 'prod').excluded.map(e => e.reason)).toEqual(['challenged support']);
  copy.exact = 'قَالَ: ' + passage.exact + '.';
  expect(publication(source, 'prod').excluded.map(e => e.reason)).toEqual(['challenged support']);
  duplicate.spans = ['sp_bl_darda_shw', copy.id];
  copy.exact = passage.exact.slice(passage.exact.indexOf('الشَّامَ'));
  expect(closureOf(source, claim, [], lookup).reportJudgments?.[0].matched).toEqual([first, duplicate.id]);
  expect(publication(source, 'prod').excluded.map(e => e.reason)).toEqual(['challenged support']);
  copy.exact = passage.exact.slice(passage.exact.indexOf('سَأَلَ'));
  expect(closureOf(source, claim, [], lookup).reportJudgments?.[0].matched).toEqual([first]);
  duplicate.spans = [copy.id];
  copy.exact = source.spans.find(s => s.id === 'sp_bl_darda_dar')!.exact;
  expect(closureOf(source, claim, [], lookup).reportJudgments?.[0].matched).toEqual([first]);
  copy.exact = passage.exact;
  duplicate.spans.push('sp_bl_darda_mad');
  expect(publication(source, 'prod').excluded.map(e => e.reason)).toEqual(['challenged support']);
  source.reportJudgments = [{ ...challenge, effect: 'AFFIRM' }];
  expect(publication(source, 'prod').selected[0].evidence.reportJudgments?.[0].matched).toEqual([first]);
  source.reportJudgments = [challenge];
  duplicate.spans.pop();
  claim.restsOn = [duplicate.id];
  delete claim.supportRoutes;
  copy.exact = 'قَالَ: ' + passage.exact + '.';
  expect(publication(source, 'prod').excluded.map(e => e.reason)).toEqual(['challenged support']);
  copy.exact = passage.exact;
  expect(publication(source, 'prod').excluded.map(e => e.reason)).toEqual(['challenged support']);
  const originalClaim: typeof claim = { ...claim, id: 'original', restsOn: [first], verification: 'AS_PRINTED' };
  delete originalClaim.checkedRevision;
  originalClaim.predicate = 'WENT_TO';
  source.assertions.push(originalClaim);
  expect(publication(source, 'prod').excluded.map(e => e.reason)).toEqual(['challenged support', 'as printed']);
  originalClaim.verification = 'CHECKED';
  expect(publication(source, 'prod').excluded.map(e => e.reason)).toEqual(['challenged support', 'challenged support']);
  source.assertions.pop();
  duplicate.report = 'r_bl_musayyab';
  expect(publication(source, 'prod').selected.map(s => s.evidence.assertion.id)).toEqual([claim.id]);
});

it('holds a name when the surviving passage names someone else', () => {
  const source = structuredClone(file);
  source.reportJudgments = [{ ...scope, report: 'r_bl_saad' }];
  source.assertions = source.assertions.filter(a => a.id === 'a_bl_mother2');
  const [claim] = source.assertions;
  claim.verification = 'CHECKED';
  claim.subject = 'm_bl_hamamah2';
  claim.predicate = 'NAME';
  claim.role = 'variant';
  claim.restsOn.push('st_bl_musayyab');
  claim.supportRoutes = claim.restsOn.map(id => [id]);
  claim.value = { spans: ['sp_bl_musayyab'] };
  expect(publication(source).excluded.map(e => e.reason)).toEqual(['challenged support']);
});

it('requires a checked reading when a surviving route names both parties but the original report is weak', () => {
  const source = sample();
  source.assertions = source.assertions.filter(a => a.id === 'a_bl_li_sham');
  const [claim] = source.assertions;
  claim.restsOn.push('st_bl_musayyab');
  claim.supportRoutes = claim.restsOn.map(id => [id]);
  expect(publication(source).excluded.map(e => e.reason)).toEqual(['challenged support']);
});
