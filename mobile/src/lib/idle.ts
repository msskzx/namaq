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
let turning = false;

function nextTurn() {
  const run = turns.shift();
  if (!run) {
    turning = false;
    return;
  }
  try { run(); } catch (error) { reportError('a turn in the idle queue', error); }
  idle(nextTurn);
}

export function inTurn(run: () => void): () => void {
  turns.push(run);
  if (!turning) {
    turning = true;
    idle(nextTurn);
  }
  return () => {
    const at = turns.indexOf(run);
    if (at >= 0) turns.splice(at, 1);
  };
}
