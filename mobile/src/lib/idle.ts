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

export type TurnGroup = { waiting: number; then: (() => void) | null };

export const turnGroup = (): TurnGroup => ({ waiting: 0, then: null });

export function whenAllCome(group: TurnGroup, run: () => void) {
  if (group.waiting) group.then = run;
  else run();
}

const turns: (() => void)[] = [];
let busy = false;

function nextTurn() {
  const turn = turns.shift();
  if (turn) turn();
  else busy = false;
}

export function inTurn(start: (finish: () => void) => void, group?: TurnGroup): () => void {
  let state: 'waiting' | 'on' | 'done' = 'waiting';
  const finish = () => {
    if (state === 'done') return;
    if (state === 'on') setTimeout(nextTurn, 0);
    state = 'done';
    if (group && --group.waiting === 0 && group.then) {
      const then = group.then;
      group.then = null;
      then();
    }
  };
  const turn = () => {
    state = 'on';
    try { start(finish); } catch (error) {
      reportError('a turn in the idle queue', error);
      finish();
    }
  };
  if (group) group.waiting++;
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
