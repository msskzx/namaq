import { describe, expect, it } from 'vitest';
import { loadGlossary, registry, readingChecklist } from './registry';

describe('active glossary', () => {
  it('rejects conflicts across files and references into proposals', () => {
    const active = loadGlossary();
    const person = active.find(d => d.id === 'PERSON')!;
    const child = active.find(d => d.id === 'CHILD_OF')!;
    const append = (changes: object) => registry([...active, { ...person, id: 'OTHER', ...changes }]);
    expect(() => registry(active.map(d=>d.id==='prompt.NAME.full'?{...d,role:'year'}:d))).toThrow(/invalid role/);
    expect(() => registry(active.map(d=>d.id==='NAME' && d.kind==='property'?{...d,source:[...d.source,'DRAFT']}:d))).toThrow(/DRAFT/);
    expect(() => append({ id: 'PERSON', domain: 'history' })).toThrow(/duplicate/);
    expect(() => append({ label: '١٢٣' })).toThrow();
    expect(() => append({ pendingTypes:['OTHER'] })).toThrow(/pending/);
    expect(() => append({ aliases: ['PERSON'] })).toThrow(/alias/);
    expect(() => append({ handler: 'missing' })).toThrow();
    expect(() => append({ status: 'proposed' })).toThrow();
    expect(() => registry([person, { ...child, target: ['DRAFT'] }])).toThrow(/DRAFT/);
    expect(() => registry([person, { ...child, inverse: 'MISSING' }])).toThrow(/inverse/);
  });
  it('offers reading prompts without treating vocabulary as facts', () => {
    const active = loadGlossary();
    expect(readingChecklist(active,'CHILD_OF').exclude).toContain('ابن عم');
    expect(readingChecklist(active,'PARTICIPATED_IN').exclude).toContain('لم يشهد');
    expect(active.some(d => d.id === 'NARRATOR')).toBe(false);
    expect(() => readingChecklist(active, 'EXPLAINS_AYAH')).toThrow(/unavailable/);
    expect(active.every(d => d.status === 'active')).toBe(true);
  });
});
