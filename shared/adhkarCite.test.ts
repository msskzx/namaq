import { describe, expect, it } from 'vitest';
import { ADHKAR } from './adhkar';
import { adhkarCite, adhkarSource, sahihCite } from './adhkarCite';

describe('a dhikr\'s source: books on the line, grades in the sheet', () => {
  it('names only whole books on the line, so it can end with «وغيرها» rather than cut a name', () => {
    for (const item of ADHKAR) expect(adhkarSource(item).fit).toEqual(item.sahih ? [item.sahih, ...item.sahih.also].map(sahihCite) : [adhkarCite(item.citation), ...item.collections]);
  });

  it('gives every grade in the sheet with the scholar who made it', () => {
    for (const item of ADHKAR) {
      const places = adhkarSource(item).places ?? [];
      for (const grade of item.grades) {
        const place = places.find(one => one.includes(`«${grade.quote}»`));
        expect(place, `${item.id}: «${grade.quote}»`).toBeDefined();
        expect(grade.quote.startsWith('قال ') || place!.startsWith(`${grade.scholar}: `), `${item.id}: ${grade.scholar} named`).toBe(true);
      }
    }
  });
});
