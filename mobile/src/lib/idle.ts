import { reportError } from '@shared/errors';

const idle = (next: () => void) => (typeof requestIdleCallback === 'function' ? requestIdleCallback(next, { timeout: 500 }) : setTimeout(next, 16));

export function runWhenIdle(steps: (() => unknown)[], after: number, where: string) {
  const step = () => {
    const work = steps.shift();
    if (!work) return;
    try { work(); } catch (error) { reportError(where, error); }
    idle(step);
  };
  setTimeout(() => idle(step), after);
}

const turns: (() => void)[] = [];
let busy = false;

function nextTurn() {
  const turn = turns.shift();
  if (turn) turn();
  else busy = false;
}

export function inTurn(start: (finish: () => void) => void): () => void {
  let state: 'waiting' | 'on' | 'done' = 'waiting';
  const finish = () => {
    if (state === 'on') setTimeout(nextTurn, 0);
    state = 'done';
  };
  const turn = () => {
    state = 'on';
    try { start(finish); } catch (error) {
      reportError('a turn in the idle queue', error);
      finish();
    }
  };
  turns.push(turn);
  if (!busy) {
    busy = true;
    idle(nextTurn);
  }
  return () => {
    const at = turns.indexOf(turn);
    if (at >= 0) turns.splice(at, 1);
    finish();
  };
}
