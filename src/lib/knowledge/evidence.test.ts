import { hadithText, SAHIH_SOURCE } from '../catalog/sahihText';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { expect, it } from 'vitest';
import { loadModel } from '../model/load';
import { unitLookup } from '../model/review';
import { attestation, resolveEvidence, citation, keyOf } from './evidence';

const id = 'siyar-v6-114-umm-kulthum-bint-ali';
const lookup = unitLookup(loadModel('.'));
const { folder, file } = lookup(id)!;
const ref = { unit:id, assertion:'a_ku_m_awn', predicate:'MARRIED' as const };

it('locates the marriage, narrator and antecedent independently', () => {
  const result = resolveEvidence(ref, lookup);
  expect(result.subject.key).toBe(keyOf('PERSON','awn-ibn-jaafar'));
  expect(result.object?.key).toBe(keyOf('PERSON','umm-kulthum-bint-ali'));
  expect(result.statements[0].quotes[0]).toMatchObject({ page:'501', layer:'MAIN', volume:6 });
  expect(result.statements[0].report).toMatchObject({origin:{mention:'m_ku_ishaq_by'},chainState:'DEFERRED'});
  expect(result.object?.basis[0].page).toBe('500');
  expect(result.statements[0].quotes[0].raw).toContain('فَتَزَوَّجَهَا');
});
it('scopes IDs, resolves foreign references and rejects wrong editions', () => {
  expect(keyOf('x:y','z')).not.toBe(keyOf('x','y:z'));
  expect(citation(lookup, 'other',id+'#sp_ku_heading').page).toBe('500');
  const changed = structuredClone(file);
  changed.spans[0].edition = 'unknown';
  expect(() => citation(() => ({folder,file:changed}), id,changed.spans[0].id)).toThrow(/unknown/);
});
it('rejects missing support, mismatched endpoints and ambiguity', () => {
  for (const mode of ['empty','duplicate','rejected']) {
    const copy = structuredClone(file);
    const match = copy.identifications.find(i => i.id === 'i_ku_i')!;
    if (mode === 'empty') match.basis = [];
    if (mode === 'duplicate') copy.identifications.push({...match,id:'another',agent:'someone'});
    if (mode === 'rejected') match.status = 'REJECTED';
    expect(() => resolveEvidence(ref, () => ({folder,file:copy}))).toThrow(/m_ku_i/);
  }
  expect(() => resolveEvidence({...ref, to:'wrong'},lookup)).toThrow(/endpoint/);
});

it('requires context for duplicates and keeps the page layer', () => {
  const root = mkdtempSync(join(tmpdir(),'witness-'));
  try {
    const data = structuredClone({folder,file});
    const span = data.file.spans[0];
    const base = join(root,'data/history/sources',folder.witnesses[0].slug);
    mkdirSync(join(base,'v6'),{recursive:true});
    writeFileSync(join(base,'source.json'),JSON.stringify({slug:folder.witnesses[0].slug}));
    writeFileSync(join(base,'v6/500.md'),'أ '+span.exact+' ب '+span.exact);
    writeFileSync(join(base,'v6/500.notes.md'),span.exact);
    const read = () => citation(() => data,id,span.id,root);
    expect(read).toThrow(/2 times/);
    span.prefix = 'ب';
    expect(read().raw).toBe(span.exact);
    delete span.prefix;
    span.layer = 'NOTES';
    expect(read().source.filePath).toMatch(/500.notes.md$/);
  } finally {
    rmSync(root,{recursive:true});
  }
});

it('uses the numbered report for a witness without printed pages', () => {
  const data = structuredClone({folder,file});
  const span = data.file.spans[0];
  data.folder.witnesses[0].slug = SAHIH_SOURCE.bukhari;
  span.page = 'h1';
  span.exact = hadithText('bukhari',1);
  expect(citation(() => data,id,span.id).source.filePath).toBe('data/hadith/sahih/bukhari.json');
});

it('keeps the statement’s printed order across pages', () => {
  const copy = structuredClone(file);
  copy.statements.find(s => s.id === 'st_ku_ishaq')!.spans.unshift('sp_ku_heading');
  const result = resolveEvidence(ref, () => ({folder,file:copy}));
  expect(result.statements[0].quotes.map(q => q.page)).toEqual(['500','501']);
});

it('checks the requested predicate and naming identity, not just both endpoints', () => {
  expect(() => resolveEvidence({...ref,predicate:'CHILD_OF'},lookup)).toThrow(/predicate/);
  expect(() => attestation(lookup,id,'m_ku_awn','.',keyOf('PERSON','other'))).toThrow(/identity/);
});
it('resolves a basis in another unit despite duplicate local IDs', () => {
  const local = structuredClone(file);
  const foreign = structuredClone(file);
  foreign.unit.id = 'second';
  local.identifications.find(i => i.id === 'i_ku_i')!.basis[0].span = 'second#sp_ku_heading';
  local.spans.find(s => s.id === 'sp_ku_heading')!.page = '9999';
  const result = resolveEvidence(ref, unit => ({folder,file:unit === id ? local : foreign}));
  expect(result.object?.basis[0].unit).toBe('second');
  expect(result.object?.basis[0].metadataGaps).toContain('retrievedAt');
});
