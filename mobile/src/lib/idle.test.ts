import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { inTurn } from './idle';

describe('inTurn', () => {
  beforeEach(() => { vi.useFakeTimers(); });
  afterEach(() => { vi.runAllTimers(); vi.useRealTimers(); });

  it('starts the next piece only after the one before it says it has drawn, so drawings never pile up', () => {
    const started: string[] = [];
    const finishes: (() => void)[] = [];
    for (const name of ['a', 'b', 'c']) inTurn(finish => { started.push(name); finishes.push(finish); });
    vi.runAllTimers();
    expect(started).toEqual(['a']);
    finishes[0]();
    vi.runAllTimers();
    expect(started).toEqual(['a', 'b']);
    finishes[1]();
    vi.runAllTimers();
    expect(started).toEqual(['a', 'b', 'c']);
    finishes[2]();
  });

  it('lets the queue go on when a piece leaves before it has drawn, whether it was waiting or on its turn', () => {
    const started: string[] = [];
    const leaveA = inTurn(() => { started.push('a'); });
    const leaveB = inTurn(() => { started.push('b'); });
    inTurn(finish => { started.push('c'); finish(); });
    vi.runAllTimers();
    leaveB();
    leaveA();
    vi.runAllTimers();
    expect(started).toEqual(['a', 'c']);
  });
});
