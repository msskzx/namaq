import { expect, it } from 'vitest';
import { loadGlossary, readingChecklist } from '../../src/lib/glossary/registry';
import { AssertionSchema } from '../../src/lib/model/types';

const rows = loadGlossary();
it('has attested endpoints for the earlier domain inputs and tribal affiliation', () => {
  const ids = rows.filter(r=>r.kind==='entity' && r.evidence==='attestation').map(r=>r.id);
  expect(ids).toEqual(expect.arrayContaining(['SURAH','WORD','READING','LEXICON_ENTRY','ROOT','GROUP']));
});
it('gives each new reading explicit endpoints, counterexamples', () => {
  const relations = rows.filter(r=>r.kind==='relation').filter(r=>r.shape==='reading');
  expect(relations.map(r=>r.id)).toEqual(expect.arrayContaining([
    'NARRATED_FROM','NARRATED','PACT_BROTHER','MILK_SIBLING_OF','MAWLA_OF','CALLED_TO_ISLAM',
    'INVOLVED_IN','SAID','ABOUT_PERSON','RECITED_IN','AFFILIATED_WITH',
  ]));
  for (const r of relations) {
    const guide = readingChecklist(rows,r.id);
    expect(guide.include.length).toBeGreaterThan(0);
    expect(guide.exclude.length).toBeGreaterThan(0);
    expect(r.evidence).toBe('statement+endpoints');
    expect(AssertionSchema.shape.predicate.safeParse(r.id).success).toBe(false);
  }
});
it('keeps narration direction, explicit negation and direct hearing distinct', () => {
  const chain = readingChecklist(rows,'NARRATED_FROM');
  expect(chain.target).toMatchObject({source:['PERSON'],target:['PERSON'],qualifiers:expect.arrayContaining(['mode','chainState'])});
  expect(chain.exclude).toContain('لم يرو عنه');
  expect(chain.contexts.join(' ')).toContain('direct hearing');
  expect(readingChecklist(rows,'NARRATED').target).toMatchObject({source:['PERSON'],target:['REPORT']});
  expect(readingChecklist(rows,'SIBLING_OF').target).toMatchObject({qualifiers:['kinship']});
});

it('requires evidence beyond an address to establish a cousin tie', () => {
  const guide = readingChecklist(rows, 'PATERNAL_COUSIN');
  expect(guide.exclude).toContain('يا ابن عمي');
  expect(guide.include).toContain('ابن عم');
});

it('keeps the location cues on the single event to place predicate', () => {
  const guide = readingChecklist(rows,'HAPPENED_AT');
  expect(guide.target).toMatchObject({source:['EVENT'],target:['PLACE'],shape:'object'});
  expect(guide.include).toContain('وقعت في');
  expect(guide.exclude.length).toBeGreaterThan(0);
  expect(rows.some(row=>row.id==='TOOK_PLACE_AT')).toBe(false);
});
