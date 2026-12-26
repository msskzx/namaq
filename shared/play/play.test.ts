import { describe, expect, it } from 'vitest';
import { hearRound, THINGS, toldApart } from './hear';
import { LETTERS, letterRound, shapeOf, traced } from './letters';
import { afterHand, afterWait, LAST_STAGE, STAGES, stageAt } from './plant';

const seeded = (seed: number) => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };

describe('«المس واسمع»', () => {
  it('asks only about a thing already named, and never beside a picture that shows it too', () => {
    for (let seed = 1; seed <= 200; seed++) {
      const met = new Set<string>();
      const steps = hearRound(seeded(seed));
      for (const step of steps) {
        if (step.kind === 'meet') { met.add(step.thing.id); continue; }
        expect(met).toContain(step.thing.id);
        expect(met).toContain(step.other.id);
        expect(toldApart(step.thing, step.other), `${step.thing.id} beside ${step.other.id}`).toBe(true);
      }
      expect(steps.filter(step => step.kind === 'find').map(step => step.thing.id).sort()).toEqual(THINGS.map(thing => thing.id).sort());
    }
  });
});

describe('«ازرع النخلة»', () => {
  it('gives the rain and the growth to no touch of the child (owner, 2026-12-26)', () => {
    for (const id of ['rain', 'sprout', 'palm'] as const) expect(afterHand(stageAt(id), id)).toBe(stageAt(id));
  });

  it('waits for the child in the stages that are his, and ends by itself', () => {
    let at = 0;
    for (const { id, by } of STAGES) {
      expect(STAGES[at].id).toBe(id);
      if (by === 'hand') expect(afterWait(at, id)).toBe(at);
      at = by === 'hand' ? afterHand(at, id) : afterWait(at, id);
    }
    expect(at).toBe(LAST_STAGE);
  });
});

describe('«حرف وكلمة»', () => {
  it('asks only about a letter already followed, and never beside one that looks like it', () => {
    for (let seed = 1; seed <= 200; seed++) {
      const met = new Set<string>();
      for (const step of letterRound(seeded(seed))) {
        if (step.kind === 'trace') { met.add(step.letter.id); continue; }
        expect(met).toContain(step.letter.id);
        expect(met).toContain(step.other.id);
        expect([step.letter.likes, step.letter.id], `${step.letter.id} beside ${step.other.id}`).not.toContain(step.other.id);
      }
    }
  });

  it('gives each letter a word that starts with it', () => {
    for (const { id, word } of LETTERS) expect(word[0]).toBe(id);
  });

  it('fills a letter only as the finger goes along it: it waits, forgives a shaky finger, and jumps nowhere', () => {
    for (const { id } of LETTERS) {
      const { points } = shapeOf(id);
      const last = points.length - 1;
      const [x, y] = points[last];
      expect(traced(points, 0, x, y), `${id} from its end`).toBeLessThan(last);
      expect(traced(points, 3, -500, -500)).toBe(3);
      const followed = points.reduce((at, [px, py], i) => traced(points, at, px + (i % 2 ? 25 : -25), py), 0);
      expect(followed, `${id} followed`).toBe(last);
    }
  });
});
