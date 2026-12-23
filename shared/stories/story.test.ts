import { describe, expect, it } from 'vitest';
import { drawnRoute, speakerChip, type AppReport } from './story';

const report = (speaker: { name: string; who?: string }): AppReport => ({ cite: '', url: '', moments: [{ title: '', text: 'ما بي رغبة', people: [], turns: [{ text: 'ما بي رغبة', speaker }] }] });

describe("a speaker's chip", () => {
  it('keeps the word the text calls the speaker by and puts who that is beside it (owner, 2026-12-12)', () => {
    expect(speakerChip(report({ name: 'أمّنا', who: 'أم أبي ذر' }), 'أمّنا')).toBe('أمّنا · أم أبي ذر');
    expect(speakerChip(report({ name: 'هرقل' }), 'هرقل')).toBe('هرقل');
  });
});

describe('a story told with speakers', () => {
  it('is drawn on no route whose words differ from it', () => {
    const told: AppReport = { cite: '', url: '', moments: [{ title: '', text: 'فقال: نعم', people: [], turns: [{ text: 'فقال: نعم' }] }] };
    expect(drawnRoute(told, [{ text: 'حدثنا فلان' }, { text: 'فقال:  نعم' }])).toBe(1);
    expect(drawnRoute(told, [{ text: 'فقال: لا' }])).toBe(-1);
    expect(drawnRoute({ ...told, moments: [{ ...told.moments[0], turns: [] }] }, [{ text: 'فقال: نعم' }])).toBe(-1);
  });
});
