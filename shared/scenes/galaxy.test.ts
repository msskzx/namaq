import { describe, expect, it } from 'vitest';
import { GALAXY, PATTERN, TIME_SCALE, armAngle, armOffset, omega, speed, starAngle } from './galaxy';

const radii = (from: number, to: number) => Array.from({ length: 40 }, (_, i) => from + ((to - from) * i) / 39);

describe('the galaxy on the mercy page', () => {
  it('has a flat rotation curve outside the core, within 5% of its top speed', () => {
    for (const r of radii(4 * GALAXY.core, 1)) expect(speed(r)).toBeGreaterThan(0.95);
  });

  it('turns its arms trailing: farther out, an arm sits further back against the turn', () => {
    expect(omega(0.5)).toBeGreaterThan(0);
    for (const r of radii(GALAXY.armFrom, GALAXY.armTo).slice(1)) expect(armAngle(r, 0)).toBeLessThan(armAngle(r - 0.02, 0));
  });

  it('turns the arm pattern rigidly: the pattern at time t is the pattern at 0 turned by its own speed', () => {
    for (const t of [0.5, 3, 40]) for (const r of radii(GALAXY.armFrom, GALAXY.armTo)) for (const theta of [-2, 0, 1.3]) {
      expect(armOffset(r, theta + PATTERN * t, t)).toBeCloseTo(armOffset(r, theta, 0), 9);
    }
  });

  it('lets stars inside corotation overtake the arms and the arms overtake stars outside it', () => {
    const drift = (r: number) => armOffset(r, starAngle(r, 0.4, 0.01), 0.01) - armOffset(r, 0.4, 0);
    for (const r of radii(GALAXY.armFrom, GALAXY.corotation - 0.02)) expect(drift(r)).toBeGreaterThan(0);
    for (const r of radii(GALAXY.corotation + 0.02, 1)) expect(drift(r)).toBeLessThan(0);
  });

  it('makes one corotation turn in the set number of seconds', () => {
    expect(PATTERN * TIME_SCALE * GALAXY.turnSeconds).toBeCloseTo(2 * Math.PI, 9);
  });
});
