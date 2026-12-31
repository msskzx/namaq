import { quietFor } from './touches';
import { reportError } from '@shared/errors';

const idle = (next: () => void) => (typeof requestIdleCallback === 'function' ? requestIdleCallback(next, { timeout: 500 }) : setTimeout(next, 16));

export type Gate = { open: boolean; waiting: (() => void)[] };

export const gate = (): Gate => ({ open: true, waiting: [] });

export function setOpen(at: Gate, open: boolean) {
  at.open = open;
  if (open) at.waiting.splice(0).forEach(go => go());
}

export function runWhenIdle(steps: (() => unknown)[], after: number, where: string, behind?: Gate, quietMs = 0) {
  const step = () => {
    if (behind && !behind.open) { behind.waiting.push(() => idle(step)); return; }
    const wait = quietMs && quietMs - quietFor();
    if (wait > 0) { setTimeout(() => idle(step), wait); return; }
    const work = steps.shift();
    if (!work) return;
    try { work(); } catch (error) { reportError(where, error); }
    idle(step);
  };
  setTimeout(() => idle(step), after);
}

export type TurnGroup = { waiting: number; then: (() => void) | null; behind?: Gate };

export const turnGroup = (behind?: Gate): TurnGroup => ({ waiting: 0, then: null, behind });

export function whenAllCome(group: TurnGroup, run: () => void) {
  if (group.waiting) group.then = run;
  else run();
}

type Turn = { run: () => void; behind?: Gate };
const turns: Turn[] = [];
let busy = false;

function nextTurn() {
  const at = turns.findIndex(turn => turn.behind?.open !== false);
  if (at >= 0) turns.splice(at, 1)[0].run();
  else {
    busy = false;
    new Set(turns.flatMap(turn => turn.behind ?? [])).forEach(behind => { if (!behind.waiting.includes(startTurns)) behind.waiting.push(startTurns); });
  }
}

function startTurns() {
  if (busy) return;
  busy = true;
  idle(nextTurn);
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
  const turn: Turn = {
    behind: group?.behind,
    run: () => {
      state = 'on';
      try { start(finish); } catch (error) {
        reportError('a turn in the idle queue', error);
        finish();
      }
    },
  };
  if (group) group.waiting++;
  turns.push(turn);
  startTurns();
  return () => {
    const at = turns.indexOf(turn);
    if (at >= 0) turns.splice(at, 1);
    finish();
  };
}
