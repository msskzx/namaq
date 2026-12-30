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
  expect(() => reviewedSnapshot(previous)).toThrow('Expected frozen');
  const source = previous.witnesses![0];
  const current = eventLayer([entry]).witnesses![0];
  expect(reviewedWitness(source)).toEqual({ id: current.id, hash: current.hash });
  if (!('paragraphs' in source.payload)) throw Error('Missing event passage');
  const payload = { ...source.payload, paragraphs: [] };
  expect(() => reviewedWitness({ ...source, payload })).toThrow();
  expect(reviewedWitness({ ...source, payload, hash: digest(canonical(payload)) }).hash).not.toBe(current.hash);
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
  const row = reviewedEvidence({ evidence: previous, hash: revision(previous) });
  expect(row.evidence).toEqual(current);
  expect(row.hash).toBe(revision(current));
  expect(() => verifyCandidate({ ...eventLayer([]), evidence: [{ ...row, evidence: previous }] })).toThrow();
});
