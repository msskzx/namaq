import { expect, it } from 'vitest';
import { loadModel } from '../model/load';
import { unitLookup } from '../model/review';
import { resolveEvidence } from './evidence';
import { revision } from './closure';

const unit = 'siyar-v6-114-umm-kulthum-bint-ali';
const lookup = unitLookup(loadModel('.'));
const ref = {unit,assertion:'a_ku_m_awn',predicate:'MARRIED' as const};
const original = resolveEvidence(ref,lookup);

it('invalidates speaker, basis, witness and rendering edits even with unchanged wording', () => {
  const before = revision(original);
  for (const mutate of [
    (e: typeof original) => {e.statements[0].report.origin = {workAuthor:true};},
    (e: typeof original) => {e.object!.identification!.basis[0].role = 'NASAB';},
    (e: typeof original) => {e.citations[0].pageHash = 'different';},
    (e: typeof original) => {e.citations[0].witness.checkedAgainstPrint = true;},
  ]) {
    const copy = structuredClone(original);
    mutate(copy);
    expect(revision(copy)).not.toBe(before);
  }
  expect(revision(original,'another renderer')).not.toBe(before);
  expect(revision(JSON.parse(JSON.stringify(original)))).toBe(before);
});
it('ignores unrelated records and retains competing source IDs', () => {
  const {folder,file} = structuredClone(lookup(unit)!);
  file.assertions.push({...original.assertion,id:'alternative',status:'DISPUTED'});
  const resolve = (assertion:string) => resolveEvidence({...ref,assertion},()=>({folder,file}));
  expect(revision(resolve(ref.assertion))).toBe(revision(original));
  expect(resolve('alternative').id).not.toBe(original.id);
  for (const a of file.assertions.filter(a => a.id === ref.assertion)) {
    a.status='REJECTED';
    expect(()=>resolve(ref.assertion)).toThrow();
    a.status='PROPOSED';
    a.restsOn=[];
    expect(()=>resolve(ref.assertion)).toThrow();
    a.restsOn=['missing'];
    expect(()=>resolve(ref.assertion)).toThrow();
  }
});
