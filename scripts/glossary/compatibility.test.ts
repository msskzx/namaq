import { expect, it } from 'vitest';
import { loadGlossary } from '../../src/lib/glossary/registry';
import type { Definition } from '../../src/lib/glossary/schema';

const original = [
  'name.full','name.kunya','name.laqab','name.variant','appearance','virtue','born.year','born.month','born.day',
  'died.year','died.month','died.day','died.place','died.age','islam.age','CHILD_OF','MARRIED','PARTICIPATED_IN',
  'ABSENT_FROM','title','EXPLAINS_AYAH','is-sahabi','sex','PATERNAL_COUSIN','SIBLING_OF','COMPANION_OF',
  'ABOUT_AYAH','REVEALED_ABOUT','office',
];
const entities = ['PERSON','TITLE','BATTLE','EVENT','PLACE','UTTERANCE','HADITH','COMMENTARY','AYAH',
  'WORD','SURAH','READING','ROOT','LEXICON_ENTRY','TRIBE'];

function checkBaseline(entries: Definition[]) {
  for (const id of original) {
    const row = entries.find(d=>d.id===id);
    if (!row || !('shape' in row) || row.shape==='reading' || (row.shape==='reserved')!==(id==='EXPLAINS_AYAH'))
      throw new Error('lost original predicate '+id);
  }
  for (const id of entities) if (!entries.some(d=>d.id===id && d.kind==='entity')) throw new Error('missing entity '+id);
}

it('protects the earlier model including unused predicates and domain endpoints',()=>{
  const entries = loadGlossary();
  expect(() => checkBaseline(entries)).not.toThrow();
  for (const id of ['born.day','CHILD_OF','EXPLAINS_AYAH','WORD','HADITH','UTTERANCE'])
    expect(()=>checkBaseline(entries.filter(e=>e.id!==id))).toThrow(id);
});
