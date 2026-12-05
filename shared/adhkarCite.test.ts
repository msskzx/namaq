import { describe, expect, it } from 'vitest';
import { ADHKAR, dhikrById } from './adhkar';
import { adhkarSource, gradeNames } from './adhkarCite';

describe('the grade at the head of a dhikr\'s source line', () => {
  it('names each scholar when their judgments differ', () => {
    const item = dhikrById('waking-spirit')!;
    expect(new Set(item.grades.map(grade => grade.rank)).size).toBeGreaterThan(1);
    expect(gradeNames(item)).toBe('إسناده صحيح عند النووي، حسن عند ابن حجر');
    expect(gradeNames(dhikrById('morning-evening-wellbeing')!)).toBe('إسناده صحيح عند الحاكم، حسن عند ابن حجر');
  });

  it('gives the one judgment alone when every scholar agrees, and keeps the book as the line', () => {
    for (const item of ADHKAR) {
      const source = adhkarSource(item);
      expect(source.fit?.[0]).toBe(`${gradeNames(item)} · ${source.line}`);
      if (new Set(item.grades.map(grade => grade.rank)).size === 1) expect(gradeNames(item)).not.toContain(' عند ');
    }
  });
});
