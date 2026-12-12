import { describe, expect, it } from 'vitest';
import { speakerChip, type AppReport } from './story';

const report = (speaker: { name: string; who?: string }): AppReport => ({ cite: '', url: '', moments: [{ title: '', text: 'ما بي رغبة', people: [], turns: [{ text: 'ما بي رغبة', speaker }] }] });

describe("a speaker's chip", () => {
  it('keeps the word the text calls the speaker by and puts who that is beside it (owner, 2026-12-12)', () => {
    expect(speakerChip(report({ name: 'أمّنا', who: 'أم أبي ذر' }), 'أمّنا')).toBe('أمّنا · أم أبي ذر');
    expect(speakerChip(report({ name: 'هرقل' }), 'هرقل')).toBe('هرقل');
  });
});
