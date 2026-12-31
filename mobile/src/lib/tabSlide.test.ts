import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { FLICK, START, SWIPE_ORDER, besideSlot, nearness, pull, settleOn, shownWhile, slideX, slotOf, swipesFrom, withinTap } from './tabSlide';
import { TAB_HOME } from './tabGroups';

const WIDTH = 440;
const FAR = WIDTH / 2;

describe('swiping between the main tabs (owner 2026-12-12)', () => {
  it('accepts drift up to the start of a swipe but rejects a swipe or vertical scroll', () => {
    for (const direction of [-1, 1]) {
      expect(withinTap(direction * START, 0)).toBe(true);
      expect(withinTap(direction * (START + 1), 0)).toBe(false);
      expect(withinTap(0, direction * 11)).toBe(false);
    }
  });

  it('goes along the bar in its own order, every tab once', () => {
    const bar = readFileSync(join(__dirname, '../ui/TabBar.tsx'), 'utf8');
    const keys = [...bar.slice(bar.indexOf('const BUTTONS'), bar.indexOf('];', bar.indexOf('const BUTTONS'))).matchAll(/key: '([^']+)'/g)].map(match => match[1]);
    expect(keys.length).toBeGreaterThan(0);
    expect(SWIPE_ORDER).toEqual(keys);
    expect([...SWIPE_ORDER].sort()).toEqual(Object.keys(TAB_HOME).sort());
  });

  it('brings the tab on the left in with a finger moving right, as the mushaf turns', () => {
    SWIPE_ORDER.forEach((tab, at) => {
      const next = SWIPE_ORDER[at + 1];
      if (!next) return;
      expect(slideX(slotOf(tab), slotOf(next), 0, WIDTH)).toBe(-WIDTH);
      expect(settleOn(slotOf(tab), FAR, 0, WIDTH)).toBe(slotOf(next));
      expect(settleOn(slotOf(next), -FAR, 0, WIDTH)).toBe(slotOf(tab));
    });
  });

  it('moves the open page with the finger and no further', () => {
    const home = slotOf('(home)');
    expect(slideX(home, home, 120, WIDTH)).toBe(120);
    expect(slideX(home, slotOf('(tarajim)'), 120, WIDTH)).toBe(120 - WIDTH);
  });

  it('springs back from a short slow drag, and takes a short quick flick', () => {
    const home = slotOf('(home)');
    expect(settleOn(home, WIDTH / 5, 0, WIDTH)).toBe(home);
    expect(settleOn(home, WIDTH / 5, FLICK * 1.5, WIDTH)).toBe(slotOf('(tarajim)'));
    expect(settleOn(home, WIDTH / 5, -FLICK * 1.5, WIDTH)).toBe(home);
  });

  it('does not wrap round at either end of the bar', () => {
    const first = slotOf(SWIPE_ORDER[0]);
    const last = slotOf(SWIPE_ORDER[SWIPE_ORDER.length - 1]);
    expect(settleOn(first, -WIDTH, -FLICK * 1.5, WIDTH)).toBe(first);
    expect(settleOn(last, WIDTH, FLICK * 1.5, WIDTH)).toBe(last);
    expect(Math.abs(pull(first, -FAR))).toBeLessThan(FAR);
    expect(pull(first, FAR)).toBe(FAR);
  });

  it('starts only from the first page of a bar tab', () => {
    expect(swipesFrom('(home)', 'index')).toBe(true);
    expect(swipesFrom('(tarajim)', 'tarajim')).toBe(true);
    expect(swipesFrom('(tarajim)', 'nasab')).toBe(false);
    expect(swipesFrom('(home)', 'ayah')).toBe(false);
    expect(swipesFrom('(read)', 'read')).toBe(false);
    expect(swipesFrom('(library)', 'books')).toBe(false);
    expect(swipesFrom('(quizzes)', 'quizzes')).toBe(false);
  });

  it('draws only the open tab, and its two neighbours while a finger drags', () => {
    const home = slotOf('(home)');
    const all = ['(read)', '(library)', '(quizzes)', ...SWIPE_ORDER].map(slotOf);
    expect(all.filter(slot => shownWhile(home, slot, 0))).toEqual([home]);
    expect(all.filter(slot => shownWhile(home, slot, FAR)).sort()).toEqual([slotOf('(hadith)'), home, slotOf('(tarajim)')].sort());
  });

  it('gets ready before a drag exactly the tabs a swipe can bring in, so none slides in empty', () => {
    for (const tab of ['(read)', '(library)', '(quizzes)', ...SWIPE_ORDER]) {
      const from = slotOf(tab);
      const reachable = [WIDTH, -WIDTH].map(dx => settleOn(from, dx, 0, WIDTH)).filter(to => to !== from).map(to => SWIPE_ORDER[to]);
      expect(besideSlot(from).sort()).toEqual(reachable.sort());
    }
    expect(besideSlot(slotOf('(home)')).length).toBe(2);
  });

  it('lights the bar between two tabs as the finger crosses', () => {
    const home = slotOf('(home)');
    const tarajim = slotOf('(tarajim)');
    expect(nearness(home, home, 0, WIDTH)).toBe(1);
    expect(nearness(tarajim, home, WIDTH / 2, WIDTH)).toBeCloseTo(0.5);
    expect(nearness(slotOf('(quran)'), home, WIDTH / 2, WIDTH)).toBe(0);
  });
});
