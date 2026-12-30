import { describe, expect, it } from 'vitest';
import { loadGlossary, registry, readingChecklist } from './registry';

describe('active glossary', () => {
  it('rejects conflicts across files and references into proposals', () => {
    const active = loadGlossary();
    const person = active.find(d => d.id === 'PERSON')!;
    const child = active.find(d => d.id === 'CHILD_OF')!;
    const append = (changes: object) => registry([...active, { ...person, id: 'OTHER', ...changes }]);
    expect(() => registry(active.map(d=>d.id==='title'?{...d,projectsTo:'name.full'}:d))).toThrow(/invalid projection/);
    expect(() => registry(active.map(d=>d.id==='name.full'?{...d,unitFrom:['EVENT']}:d))).toThrow(/unit endpoint/);
    expect(() => append({ id: 'PERSON', domain: 'history' })).toThrow(/duplicate/);
    expect(() => append({ label: '١٢٣' })).toThrow();
    expect(() => append({ parent: 'OTHER' })).toThrow(/cycle/);
    expect(() => append({ aliases: ['PERSON'] })).toThrow(/alias/);
    expect(() => append({ handler: 'missing' })).toThrow();
    expect(() => append({ status: 'proposed' })).toThrow();
    expect(() => registry([person, { ...child, to: ['DRAFT'] }])).toThrow(/DRAFT/);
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
