import { describe, expect, it } from 'vitest';
import dataFile from '@shared/data/events/life.json';
import type { AppLife } from '@shared/events/life';
import { dataOf } from '@shared/appData';
import { lifePartner, lifeOf } from './life';

const LIFE = dataOf(dataFile) as AppLife;
const shared = (a: string, b: string) => new Set(lifeOf(b).map(entry => entry.slug).filter(slug => lifeOf(a).some(entry => entry.slug === slug))).size;

describe('the person a life page opens beside (owner, 2026-12-18)', () => {
  const people = Object.keys(LIFE);

  it('is someone else who shares the most dated events, for every person who shares any', () => {
    let paired = 0;
    for (const slug of people) {
      const partner = lifePartner(slug);
      const most = Math.max(0, ...people.filter(other => other !== slug).map(other => shared(slug, other)));
      if (most === 0) {
        expect(partner).toBeUndefined();
        continue;
      }
      paired++;
      expect(partner).not.toBe(slug);
      expect(shared(slug, partner!)).toBe(most);
    }
    expect(paired).toBeGreaterThan(0);
  });
});
