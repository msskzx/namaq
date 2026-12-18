import { describe, expect, it } from 'vitest';
import { audit, inventory } from './inventory';

describe('graph inventory', () => {
  it('reports missing dispositions and orphan outputs with owners', () => {
    expect(audit(['UNMAPPED'], { example: { outputs: { 'missing.json': 'sha' } } })).toEqual([
      'src/lib/model/types.ts UNMAPPED', 'example missing.json',
    ]);
  });
  it('keeps unused predicates, separate presentation terms and witness gaps', async () => {
    const report = await inventory();
    expect(report.issues).toEqual([]);
    expect(report.rows).toContainEqual(expect.objectContaining({ id: 'EXPLAINS_AYAH', uses: 0 }));
    expect(report.rows).toContainEqual(expect.objectContaining({ id: 'parent', kind: 'presentation' }));
    expect(report.rows).toContainEqual(expect.objectContaining({ id: 'CHILD_OF', to: 'PERSON' }));
    expect(report.witnesses.some(w => w.missing.includes('retrievedAt'))).toBe(true);
    expect(report.missingAttestations).not.toContain('PERSON/awn-ibn-jaafar');
  });
});
