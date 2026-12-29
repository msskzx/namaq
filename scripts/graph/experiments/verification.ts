import { citation, keyOf } from '../../../src/lib/knowledge/evidence';
import { loadInferences } from '../../../src/lib/model/inference';
import { closureOf, revisionOf, unitLookup } from '../../../src/lib/model/review';
import type { Assertion, WorkFolder } from '../../../src/lib/model/types';
import { canonical, digest } from '../assembly/records';

type Mark = 'AS_PRINTED' | 'CHECKED';
type Entry = { revision: string; verification?: Mark };
type Snapshot = ReadonlyMap<string, Entry>;

export function readingSnapshot(folders: WorkFolder[], root: string) {
  const lookup = unitLookup(folders);
  const inferences = loadInferences(root);
  const entries = new Map<string, Entry>();
  for (const folder of folders) for (const file of folder.units) for (const row of file.assertions) {
    const unit = file.unit.id;
    const id = keyOf('assertion', unit, row.id);
    const { verification, ...fact } = row as Assertion & { verification?: Mark };
    if (verification !== undefined && verification !== 'CHECKED' && verification !== 'AS_PRINTED') {
      throw Error('Invalid verification ' + id);
    }
    if (fact.status === 'LEGACY' || fact.status === 'REJECTED') {
      if (verification !== undefined) throw Error('Inactive assertion cannot be marked ' + id);
      continue;
    }
    if (entries.has(id)) throw Error('Duplicate assertion ' + id);
    const model = revisionOf(folder, file, fact, root, inferences, lookup);
    const closure = closureOf(file, fact, inferences, lookup);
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
      const { selector, anchor, raw, printing, witness } = citation(lookup, unit, ref, root);
      return { selector, anchor, raw, printing, witness };
    });
    entries.set(id, { revision: digest(canonical({ model, quotes })), verification });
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
