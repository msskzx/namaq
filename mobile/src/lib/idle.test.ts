import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { noteActivity, noteTouch } from './touches';
import { gate, inTurn, runWhenIdle, setOpen, turnGroup, whenAllCome } from './idle';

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

  it('tells a group when every piece it was waiting for has drawn or left, and not before', () => {
    const group = turnGroup();
    const finishes: (() => void)[] = [];
    inTurn(finish => { finishes.push(finish); }, group);
    const leave = inTurn(() => {}, group);
    let done = 0;
    whenAllCome(group, () => { done++; });
    vi.runAllTimers();
    expect(done).toBe(0);
    finishes[0]();
    vi.runAllTimers();
    expect(done).toBe(0);
    leave();
    expect(done).toBe(1);
    whenAllCome(group, () => { done++; });
    expect(done).toBe(2);
  });
});

describe('a page the reader left', () => {
  beforeEach(() => { vi.useFakeTimers(); });
  afterEach(() => { vi.runAllTimers(); vi.useRealTimers(); });

  it('pauses optional warmup during taps and scrolling without delaying requested cards', () => {
    const page = gate();
    const ran: string[] = [];
    runWhenIdle([() => ran.push('warm')], 0, 'test', page, 500);
    runWhenIdle([() => ran.push('card')], 0, 'test', page);
    noteTouch();
    vi.advanceTimersByTime(400);
    noteActivity();
    vi.advanceTimersByTime(400);
    expect(ran).toEqual(['card']);
    setOpen(page, false);
    vi.runAllTimers();
    expect(ran).toEqual(['card']);
    setOpen(page, true);
    vi.runAllTimers();
    expect(ran).toEqual(['card', 'warm']);
  });

  it('stops its steps, and goes on from the same step on the way back', () => {
    const page = gate();
    const ran: string[] = [];
    runWhenIdle([() => { ran.push('a'); setOpen(page, false); }, () => ran.push('b'), () => ran.push('c')], 0, 'test', page);
    vi.runAllTimers();
    expect(ran).toEqual(['a']);
    setOpen(page, true);
    vi.runAllTimers();
    expect(ran).toEqual(['a', 'b', 'c']);
  });

  it('holds its drawings while another page draws its own', () => {
    const page = gate();
    const group = turnGroup(page);
    const drew: string[] = [];
    const draw = (name: string, of?: typeof group) => inTurn(finish => { drew.push(name); finish(); }, of);
    setOpen(page, false);
    draw('home 1', group);
    draw('home 2', group);
    draw('other');
    vi.runAllTimers();
    expect(drew).toEqual(['other']);
    draw('other again');
    vi.runAllTimers();
    setOpen(page, true);
    vi.runAllTimers();
    expect(drew).toEqual(['other', 'other again', 'home 1', 'home 2']);
  });
});
