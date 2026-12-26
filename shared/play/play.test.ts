import { describe, expect, it } from 'vitest';
import { hearRound, THINGS, toldApart } from './hear';
import { LETTERS, lettersToFill, lettersToFind, moved, shapeOf, touched, UNTRACED } from './letters';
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
  it('asks only about letters he filled, and never beside one that looks like it', () => {
    for (let seed = 1; seed <= 200; seed++) {
      const random = seeded(seed);
      const filled = lettersToFill(random).slice(seed % 4);
      for (const step of lettersToFind(filled, random)) {
        if (step.kind !== 'find') continue;
        expect(filled).toContain(step.letter);
        expect(filled).toContain(step.other);
        expect([step.letter.likes, step.letter.id], `${step.letter.id} beside ${step.other.id}`).not.toContain(step.other.id);
      }
    }
  });

  it('gives each letter a word that starts with it', () => {
    for (const { id, word } of LETTERS) expect(word[0]).toBe(id);
  });

  it('fills to the end under a finger that runs beside the line', () => {
    for (const { id } of LETTERS) for (const [dx, dy] of [[0, 0], [40, 0], [-40, 0], [0, 40], [0, -40]]) {
      const { points } = shapeOf(id);
      const trace = points.reduce((now, [x, y]) => moved(points, now, x + dx, y + dy), touched(UNTRACED, points[0][0] + dx, points[0][1] + dy));
      expect(trace.at, `${id} with the finger ${dx},${dy} off`).toBe(points.length - 1);
    }
  });

  it('fills nothing for taps, however many, and nothing away from the letter', () => {
    for (const { id } of LETTERS) {
      const { points } = shapeOf(id);
      const tapped = points.reduce((now, [x, y]) => moved(points, touched(now, x, y), x, y), UNTRACED);
      expect(tapped.at, `${id} tapped all along`).toBe(0);
      expect(moved(points, touched(UNTRACED, -500, -500), -400, -500).at).toBe(0);
    }
  });
});
