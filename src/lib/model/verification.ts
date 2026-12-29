import { citation, keyOf } from '../knowledge/evidence';
import { loadInferences } from './inference';
import { closureOf, revisionOf, stable, unitLookup } from './review';
import type { Assertion, WorkFolder } from './types';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

type Mark = Assertion['verification'];
type Entry = { revision: string; verification?: Mark };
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
    if (fact.status === 'LEGACY' || fact.status === 'REJECTED') {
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
    entries.set(id, { revision: createHash('sha256').update(reading).digest('hex'), verification });
  }
  return entries;
}

export function checkReadings(previous: Snapshot, current: Snapshot, checked: ReadonlyMap<string, string>) {
  const held = new Set<string>();
  const errors = new Map<string, string>();
  for (const [id, entry] of current) {
    const before = previous.get(id);
    if (entry.verification === 'AS_PRINTED') held.add(id);
    else if (entry.verification === 'CHECKED') {
      if (checked.get(id) !== entry.revision) errors.set(id, 'Missing or expired check');
    } else if (!before || before.verification !== undefined || before.revision !== entry.revision) {
      errors.set(id, 'Verification required');
    }
  }
  if (errors.size) throw Error([...errors].map(([id, reason]) => reason + ' ' + id).join('\n'));
  return held;
}

export function verifyReadings(folders: WorkFolder[], root: string) {
  const previous = new Map<string, Entry>();
  const baseline = join(root, 'data/graph/decisions/unmarked-readings.json');
  const rows: [string, string, string][] = JSON.parse(readFileSync(baseline, 'utf8'));
  for (const [unit, assertion, revision] of rows) {
    const id = keyOf('assertion', unit, assertion);
    if (previous.has(id)) throw Error('Duplicate unmarked reading ' + id);
    previous.set(id, { revision });
  }
  const checked = new Map<string, string>();
  for (const folder of folders) for (const file of folder.units) for (const row of file.assertions) {
    if (row.checkedRevision) checked.set(keyOf('assertion', file.unit.id, row.id), row.checkedRevision);
  }
  const current = readingSnapshot(folders, root);
  const held = checkReadings(previous, current, checked);
  for (const id of previous.keys()) {
    if (!current.has(id) || current.get(id)?.verification) throw Error('Remove retired unmarked reading ' + id);
  }
  return held;
}
