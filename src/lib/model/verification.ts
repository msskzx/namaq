import { citation, keyOf } from '../knowledge/evidence';
import { loadInferences } from './inference';
import { closureOf, revisionOf, stable, unitLookup } from './review';
import type { Assertion, WorkFolder } from './types';
import { createHash } from 'node:crypto';

type Entry = Pick<Assertion, 'verification' | 'checkedRevision'> & { revision: string };
type Snapshot = ReadonlyMap<string, Entry>;

export function readingSnapshot(folders: WorkFolder[], root: string) {
  const lookup = unitLookup(folders);
  const inferences = loadInferences(root);
  const entries = new Map<string, Entry>();
  const citations = new Map<string, Pick<ReturnType<typeof citation>, 'selector' | 'anchor' | 'raw' | 'printing' | 'witness'>>();
  for (const folder of folders) for (const file of folder.units) for (const row of file.assertions) {
    const unit = file.unit.id;
    const id = keyOf('assertion', unit, row.id);
    const { verification, checkedRevision, ...fact } = row;
    if (checkedRevision !== undefined && verification !== 'CHECKED') throw Error('Unexpected check ' + id);
    if (verification !== undefined && verification !== 'CHECKED' && verification !== 'AS_PRINTED') {
      throw Error('Invalid verification ' + id);
    }
    if (fact.status === 'REJECTED') {
      if (verification !== undefined) throw Error('Inactive assertion cannot be marked ' + id);
      continue;
    }
    if (entries.has(id)) throw Error('Duplicate assertion ' + id);
    const model = revisionOf(folder, file, fact, root, inferences, lookup);
    const closure = closureOf(file, fact, inferences, lookup, root);
    const refs = new Set(closure.spans.map(span => span.id));
    if ('parsed' in fact.value && fact.value.decadeFrom) refs.add(fact.value.decadeFrom);
    if ('object' in fact.value && fact.value.word) refs.add(fact.value.word.span);
    for (const identification of closure.identifications) {
      for (const basis of identification.basis) refs.add(basis.span);
    }
    for (const link of closure.foreign) {
      for (const span of [link.span, ...link.linkSpans]) refs.add(link.unit + '#' + span.id);
    }
    const quotes = [...refs].map(ref => {
      const key = keyOf(unit, ref);
      const prior = citations.get(key);
      if (prior) return prior;
      const { selector, anchor, raw, printing, witness } = citation(lookup, unit, ref, root);
      const quote = { selector, anchor, raw, printing, witness };
      citations.set(key, quote);
      return quote;
    });
    const reading = stable(JSON.parse(JSON.stringify({ model, quotes })));
    entries.set(id, { revision: createHash('sha256').update(reading).digest('hex'), verification, checkedRevision });
  }
  return entries;
}

export function verifyReadings(folders: WorkFolder[], root: string) {
  const current = readingSnapshot(folders, root);
  for (const [id, entry] of current) {
    if (entry.verification === 'CHECKED' && entry.checkedRevision !== entry.revision) {
      throw Error('Missing or expired check ' + id);
    }
  }
  return current;
}

export function checkReadings(previous: Snapshot, current: Snapshot, verified: ReadonlySet<string>, previouslyVerified: ReadonlySet<string> = new Set()) {
  const errors: string[] = [];
  for (const [id, entry] of current) {
    if (entry.verification === 'AS_PRINTED') continue;
    const before = previous.get(id);
    if (before?.revision === entry.revision && before.verification === entry.verification &&
      (entry.verification !== 'CHECKED' || !previouslyVerified.has(id))) continue;
    if (entry.verification !== 'CHECKED') errors.push('Verification required ' + id);
    else if (!verified.has(id)) errors.push('Missing verified extraction ' + id);
  }
  if (errors.length) throw Error(errors.join('\n'));
}
