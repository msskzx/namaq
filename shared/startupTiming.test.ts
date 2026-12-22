import { describe, expect, it } from 'vitest';
import { markStartup, startupMarks, startupReport, timeStartup } from './startupTiming';

describe('the start-up timing log', () => {
  it('lists every step by when it began, with how long a timed step took, so the owner can copy one report', async () => {
    markStartup('first screen', 900);
    await timeStartup('read people', async () => undefined);
    markStartup('js started', 0);
    const marks = startupMarks();
    expect(marks.map(mark => mark.at)).toEqual([...marks.map(mark => mark.at)].sort((a, b) => a - b));
    expect(marks.find(mark => mark.name.startsWith('read people'))?.name).toMatch(/^read people \(\d+ ms\)$/);
    const report = startupReport(marks, 'ios 18');
    expect(report.split('\n')[0]).toBe('ios 18');
    expect(report).toContain('900 ms  first screen');
  });
});
