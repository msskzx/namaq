import { expect, it } from 'vitest';
import { loadGlossary, readingChecklist } from '../../src/lib/glossary/registry';
import { AssertionSchema } from '../../src/lib/model/types';
import { plan } from '../graph/discovery/plan';

const rows = loadGlossary();
it('has attested endpoints for the earlier domain inputs and tribal affiliation', () => {
  const ids = rows.filter(r=>r.kind==='entity' && r.evidence==='attestation').map(r=>r.id);
  expect(ids).toEqual(expect.arrayContaining(['SURAH','WORD','READING','LEXICON_ENTRY','ROOT','TRIBE']));
});
it('gives each new reading explicit endpoints, counterexamples and a manual plan', () => {
  const relations = rows.filter(r=>r.kind==='relation').filter(r=>r.shape==='reading');
  expect(relations.map(r=>r.id)).toEqual(expect.arrayContaining([
    'NARRATED_FROM','NARRATED','PACT_BROTHER','MILK_SIBLING_OF','MAWLA_OF','CALLED_TO_ISLAM',
    'INVOLVED_IN','TOOK_PLACE_AT','SPOKEN_BY','ABOUT_PERSON','RECITED_IN','AFFILIATED_WITH',
  ]));
  for (const r of relations) {
    const guide = readingChecklist(rows,r.id);
    expect(guide.include.length).toBeGreaterThan(0);
    expect(guide.exclude.length).toBeGreaterThan(0);
    expect(r.evidence).toBe('statement+endpoints');
    expect(plan(rows,[{unit:'test',source:'page',witness:'edition',dependencies:[]}],r.id,'v1')).toHaveLength(1);
    expect(AssertionSchema.shape.predicate.safeParse(r.id).success).toBe(false);
  }
});
it('keeps narration direction, explicit negation and direct hearing distinct', () => {
  const chain = readingChecklist(rows,'NARRATED_FROM');
  expect(chain.target).toMatchObject({from:['PERSON'],to:['PERSON'],qualifiers:expect.arrayContaining(['mode','chainState'])});
  expect(chain.exclude).toContain('لم يرو عنه');
  expect(chain.contexts.join(' ')).toContain('direct hearing');
  expect(readingChecklist(rows,'NARRATED').target).toMatchObject({from:['PERSON'],to:['HADITH']});
  expect(readingChecklist(rows,'SIBLING_OF').target).toMatchObject({qualifiers:['kinship']});
});
