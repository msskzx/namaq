import { describe, expect, it } from 'vitest';
import { ADHKAR, dhikrById } from './adhkar';
import { adhkarSource, gradeNames } from './adhkarCite';

describe('the grade at the head of a dhikr\'s source line', () => {
  it('names each scholar when their judgments differ', () => {
    const item = dhikrById('waking-spirit')!;
    expect(new Set(item.grades.map(grade => grade.rank)).size).toBeGreaterThan(1);
    expect(gradeNames(item)).toBe(item.grades.map(grade => `${gradeNames({ ...item, grades: [grade] })} عند ${grade.scholar}`).join('، '));
  });

  it('gives the one judgment alone when every scholar agrees, and keeps the book as the line', () => {
    for (const item of ADHKAR) {
      const source = adhkarSource(item);
      expect(source.fit?.[0]).toBe(`${gradeNames(item)} · ${source.line}`);
      if (new Set(item.grades.map(grade => grade.rank)).size === 1) expect(gradeNames(item)).not.toContain(' عند ');
    }
  });
});
