import { expect, it } from 'vitest';
import readings from '../../../data/graph/readings/siyar-events.json';
import { loadModel } from '../../../src/lib/model/load';
import { unitLookup } from '../../../src/lib/model/review';
import { revision } from '../../../src/lib/knowledge/closure';
import { keyOf, resolveEvidence } from '../../../src/lib/knowledge/evidence';
import { canonical, digest } from '../assembly/records';
import { eventLayer } from '../extraction/eventReadings';
import { reviewedClassification, reviewedEvidence, reviewedSnapshot, reviewedWitness, verifyCandidate } from './reviewedGlossary';

it('changes only the reviewed classification IDs and keeps their source citations', () => {
  const fact = (slug: string, predicate: string) => ({
    id: keyOf('classification', keyOf('EVENT', slug), predicate, 'SARIYYAH'),
    predicate, value: 'SARIYYAH', evidence: ['bukhari:4340'] as const,
  });
  const slug = 'the-commander-and-the-fire';
  expect(reviewedClassification(fact(slug, 'event.type'))).toEqual(fact(slug, 'event.kind'));
  const other = fact('other', 'event.type');
  expect(reviewedClassification(other)).toEqual(other);
});

it('requires the frozen graph and preserves every passage when moving an expedition label', () => {
  const entry = readings.find(r => r.slug === 'ghazwah-al-abwa')!;
  const { expedition, ...rest } = entry;
  const previous = eventLayer([{ ...rest, type: expedition }]);
  expect(() => reviewedSnapshot(previous, () => undefined)).toThrow('Expected frozen');
  const source = previous.witnesses![0];
  const current = eventLayer([entry]).witnesses![0];
  expect(reviewedWitness(source)).toEqual({ id: current.id, hash: current.hash });
  if (!('paragraphs' in source.payload)) throw Error('Missing event passage');
  const payload = { ...source.payload, paragraphs: [] };
  expect(() => reviewedWitness({ ...source, payload })).toThrow();
  expect(reviewedWitness({ ...source, payload, hash: digest(canonical(payload)) }).hash).not.toBe(current.hash);
});

it('preserves the verdict, every affected passage and the exact scope of each objection', () => {
  const folders = loadModel('.');
  const lookup = unitLookup(folders);
  const units = ['siyar-khulafa-sanah-15', 'siyar-sira-sanah-5', 'siyar-sira-sanah-7', 'siyar-v4-76-bilal'];
  for (const unit of units) {
    const file = folders.flatMap(f => f.units).find(f => f.unit.id === unit)!;
    const scope = file.reportJudgments!.find(j => j.effect === 'SET_ASIDE')!;
    const ids = scope.target.kind === 'readings' ? scope.target.ids : file.assertions.filter(a =>
      a.restsOn.some(id => file.statements.some(s => s.id === id && s.report === 'r_bl_darda'))).map(a => a.id);
    if (unit === 'siyar-v4-76-bilal') {
      expect(scope).toMatchObject({ report: 'r_bl_darda', target: { kind: 'report' } });
      expect([...ids].sort()).toEqual(['a_bl_li_dar', 'a_bl_li_sham', 'a_bl_we_mad']);
    }
    for (const id of ids) {
      const { predicate } = file.assertions.find(a => a.id === id)!;
      const current = resolveEvidence({ unit, assertion: id, predicate }, lookup);
      const { reportJudgments, ...rest } = current;
      const assertion = { ...current.assertion, rejectedBy: [scope.judgment] };
      delete assertion.verification;
      delete assertion.checkedRevision;
      const previous = { ...rest, assertion, judgments: [reportJudgments![0].verdict] };
      const passage = 1;
      const quote = previous.judgments[0].quotes[0];
      const passages = new Map([[passage, quote]]);
      const resolve = (pointer: number) => passages.get(pointer);
      const stored = { ...previous, judgments: [{ ...previous.judgments[0], quotes: [passage] }] };
      const hash = revision(previous);
      const row = reviewedEvidence({ evidence: stored, hash }, resolve);
      expect(() => reviewedEvidence({ evidence: stored, hash: revision(stored) }, resolve)).toThrow();
      const renumbered = { ...stored, judgments: [{ ...stored.judgments[0], quotes: [passage + 1] }] };
      expect(() => reviewedEvidence({ evidence: renumbered, hash }, resolve)).toThrow('Wrong frozen passage');
      passages.set(passage + 1, quote);
      passages.set(passage, previous.statements[0].quotes[0]);
      expect(() => reviewedEvidence({ evidence: stored, hash }, resolve)).toThrow('Wrong frozen passage');
      expect(reviewedEvidence({ evidence: renumbered, hash }, resolve)).toEqual(row);
      expect(row.evidence).toEqual(current);
      expect(row.hash).toBe(revision(current));
      const wrong = { ...stored, assertion: { ...assertion, rejectedBy: [assertion.restsOn[0]] } };
      expect(() => reviewedEvidence({ evidence: wrong, hash: revision(wrong) }, resolve)).toThrow();
    }
  }
});

it('keeps each opposing statement separate and rejects stale evidence hashes on the candidate', () => {
  const lookup = unitLookup(loadModel('.'));
  const unit = 'siyar-v5-40-sawdah';
  const current = resolveEvidence({ unit, assertion: 'a_sw_d54', predicate: 'died.year' }, lookup);
  const { counterEvidence, ...rest } = current;
  const assertion = { ...current.assertion, restsOn: ['st_sw_d54', 'st_sw_dmad', 'st_sw_hilal'] };
  delete assertion.verification;
  delete assertion.checkedRevision;
  delete assertion.counterEvidence;
  const previous = { ...rest, assertion, statements: [...current.statements, ...counterEvidence!] };
  const row = reviewedEvidence({ evidence: previous, hash: revision(previous) }, () => undefined);
  expect(row.evidence).toEqual(current);
  expect(row.hash).toBe(revision(current));
  expect(() => verifyCandidate({ ...eventLayer([]), evidence: [{ ...row, evidence: previous }] })).toThrow();
});
