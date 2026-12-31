import { tapOnOpen, type BarTab } from './tabGroups';

export const SWIPE_ORDER: readonly BarTab[] = ['(quran)', '(hadith)', '(home)', '(tarajim)', '(scenes)'];

const AWAY = ['(read)', '(library)', '(quizzes)'];
const AWAY_FROM = 100;

export const START = 16;
export const LEAVE = 12;
const VERTICAL_SLOP = 10;

export function withinTap(dx: number, dy: number) {
  return Math.abs(dx) <= START && Math.abs(dy) <= VERTICAL_SLOP;
}

export const PULL_AT_END = 0.25;
export const FLICK = 600;

export function slotOf(tab: string): number {
  const at = SWIPE_ORDER.indexOf(tab as BarTab);
  if (at >= 0) return at;
  const away = AWAY.indexOf(tab);
  return AWAY_FROM + 2 * (away >= 0 ? away : AWAY.length);
}

export const besideSlot = (slot: number): BarTab[] =>
  [slot - 1, slot + 1].flatMap(at => (slot < AWAY_FROM && SWIPE_ORDER[at] ? [SWIPE_ORDER[at]] : []));

export const swipesFrom = (tab: string, page: string) => slotOf(tab) < AWAY_FROM && tapOnOpen(tab, page) === 'top';

export function slideX(base: number, slot: number, drag: number, width: number) {
  'worklet';
  return (base - slot) * width + drag;
}

const hasNext = (base: number, toward: number) => {
  'worklet';
  const next = base + toward;
  return base < AWAY_FROM && next >= 0 && next < SWIPE_ORDER.length;
};

export function shownWhile(base: number, slot: number, drag: number) {
  'worklet';
  return slot === base || (drag !== 0 && Math.abs(slot - base) === 1);
}

export function pull(base: number, dx: number) {
  'worklet';
  return hasNext(base, Math.sign(dx)) ? dx : dx * PULL_AT_END;
}

export function settleOn(base: number, dx: number, vx: number, width: number) {
  'worklet';
  const toward = Math.sign(dx);
  if (!toward || !hasNext(base, toward)) return base;
  const far = Math.abs(dx) > width / 3;
  const flung = Math.abs(vx) > FLICK && Math.sign(vx) === toward;
  return far || flung ? base + toward : base;
}

export function nearness(slot: number, base: number, drag: number, width: number) {
  'worklet';
  const at = width ? base + drag / width : base;
  return Math.max(0, 1 - Math.abs(slot - at));
}

export const AWAY_SLOT = AWAY_FROM;
