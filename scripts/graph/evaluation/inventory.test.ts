import { describe, expect, it } from 'vitest';
import { audit, claimLabels, inventory } from './inventory';

describe('graph inventory', () => {
  it('counts both uses when one passage supports a title and a relationship', () => {
    expect(claimLabels({field:'titles',relationshipType:'HOLDS_TITLE'})).toEqual(['relation/HOLDS_TITLE','field/titles']);
    expect(()=>claimLabels({})).toThrow(/without a field/);
  });
  it('reports missing dispositions and orphan outputs with owners', () => {
    expect(audit(['UNMAPPED'], { example: { outputs: { 'missing.json': 'sha' } } })).toEqual([
      'src/lib/model/types.ts UNMAPPED', 'example missing.json',
    ]);
  });
  it('compares registered builders and manifest entries in both directions', () => {
    expect(audit([], { retired: { outputs: {} } }, ['missing'])).toEqual([
      'missing has no manifest entry', 'retired has no registered builder',
    ]);
  });
  it('keeps unused predicates, separate presentation terms and witness gaps', async () => {
    const report = await inventory();
    expect(report.issues).toEqual([]);
    expect(report.rows).toContainEqual(expect.objectContaining({ id: 'EXPLAINS_AYAH', uses: 0 }));
    expect(report.rows).toContainEqual(expect.objectContaining({ id: 'parent', kind: 'presentation' }));
    expect(report.rows).toContainEqual(expect.objectContaining({ id: 'CHILD_OF', target: 'PERSON' }));
    for (const id of ['inlaw','engagement/GHAZWAH','story/ISLAM','utterance/POETRY','kin/IBN_AMM','office/amir']) {
      expect(report.rows.some(row => row.id === id)).toBe(true);
    }
    expect(report.witnesses.some(w => w.missing.includes('retrievedAt'))).toBe(true);
    expect(report.missingAttestations).not.toContain('PERSON/awn-ibn-jaafar');
  });
});
