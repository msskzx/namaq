import { describe, expect, it } from 'vitest';
import { joinAll, FAMILY_KINDS, type JoinOptions } from '@shared/tarajimGraph';
import { TIES_SIZES, TIES_SLIM, TIES_WHOLE } from '@shared/video/tiesVideo';
import { dark } from './palette';
import { PROPHET, tiesGraph } from './tarajim';
import { draw, layout, NODE_H, WORD_SIZE } from './tiesDrawing';
import { behind } from './tiesLayout';
import { wordWidth } from './tieWords';
import { filmOrder, pillOf, tiesFilm } from './tiesFilm';

const AISHA = 'aisha-bint-abi-bakr';
const ABU_BAKR = 'abu-bakr-as-siddiq';
const UMAR = 'umar-ibn-al-khattab';
const HAFSA = 'hafsa-bint-umar';
const ZUBAYR = 'az-zubayr-ibn-al-awwam';
const options: JoinOptions = { kinds: [...FAMILY_KINDS, 'inlaw'], hop: true };
const filmed = (order: string[], given = options) => tiesFilm(order, given, dark);
const pairs = (lines: { pair: string }[]) => lines.map(line => line.pair).sort();

describe('the order people come into a relations video (owner, 2026-12-23)', () => {
  it('is the order they were added, the Prophet ﷺ first', () => {
    expect(filmOrder([ABU_BAKR, AISHA, PROPHET])).toEqual([PROPHET, ABU_BAKR, AISHA]);
    expect(filmOrder([UMAR, HAFSA])).toEqual([UMAR, HAFSA]);
  });

  it('brings in one added person a step, whichever order is asked', () => {
    for (const order of [[PROPHET, AISHA, ABU_BAKR, UMAR, HAFSA], [PROPHET, HAFSA, UMAR, AISHA, ABU_BAKR]]) {
      expect(filmed(order).film!.steps.map(step => step.enters)).toEqual(order.map(slug => [slug]));
    }
  });
});

describe('what a relations video draws', () => {
  it('ends on the ties the page draws', () => {
    const order = [PROPHET, AISHA, ABU_BAKR, UMAR, HAFSA];
    const last = filmed(order).film!.steps.at(-1)!;
    const page = joinAll(tiesGraph(), order, options);
    expect(Object.keys(last.place).sort()).toEqual([...page.nodes].sort());
    expect(pairs(last.lines)).toEqual([...new Set(page.steps.map(step => [step.from, step.to].sort().join('|')))].sort());
  });

  it('ends on the page\'s ties too when someone added was already drawn to join two others', () => {
    const order = [ABU_BAKR, ZUBAYR, 'abdullah-ibn-az-zubayr', 'asma-bint-abi-bakr'];
    const page = joinAll(tiesGraph(), order, options);
    expect(pairs(filmed(order).film!.steps.at(-1)!.lines)).toEqual([...new Set(page.steps.map(step => [step.from, step.to].sort().join('|')))].sort());
  });

  it('lets a wife take the place of the tie she makes between her father and her husband', () => {
    const steps = filmed([PROPHET, UMAR, HAFSA]).film!.steps;
    const direct = [PROPHET, UMAR].sort().join('|');
    expect(pairs(steps[1].lines)).toEqual([direct]);
    expect(pairs(steps[2].lines)).not.toContain(direct);
  });

  it('keeps apart the person the drawing adds by itself', () => {
    const { film, brought } = filmed([PROPHET, AISHA, ZUBAYR]);
    expect(brought.length).toBeGreaterThan(0);
    expect(film!.steps.at(-1)!.brings).toEqual(brought);
  });

  it('holds back someone added before anyone they are tied to, until a tie reaches them', () => {
    const { film } = filmed([PROPHET, 'abdullah-ibn-umar', HAFSA], { ...options, hop: false, kinds: ['parent', 'child', 'spouse', 'sibling'] });
    for (const step of film!.steps.slice(1)) {
      const tied = new Set(step.lines.flatMap(line => [line.who, line.of]));
      expect(Object.keys(step.place).filter(slug => slug !== PROPHET && !tied.has(slug))).toEqual([]);
    }
  });

  it('keeps the owner\'s eight people under a slim picture, clear of the platforms\' buttons, and gives only a larger drawing the whole 9:16 frame (owner, 2026-12-24)', () => {
    expect(filmed([PROPHET, AISHA, ABU_BAKR, UMAR, HAFSA, 'uthman-ibn-affan', 'ruqayyah-bint-muhammad', 'umm-kulthum-bint-muhammad']).film!.band).toEqual(TIES_SLIM);
    expect(filmed([PROPHET, AISHA, ABU_BAKR, UMAR, HAFSA, 'fatimah-bint-muhammad', 'ali-ibn-abi-talib', 'uthman-ibn-affan']).film!.band).toEqual(TIES_WHOLE);
  });

  it('shows no one beside or above the Prophet ﷺ at any step', () => {
    for (const { place } of filmed([PROPHET, AISHA, ABU_BAKR, UMAR, HAFSA, 'uthman-ibn-affan', 'ruqayyah-bint-muhammad', 'umm-kulthum-bint-muhammad']).film!.steps) {
      expect(Object.keys(place).filter(slug => slug !== PROPHET && place[slug].y <= place[PROPHET].y)).toEqual([]);
    }
  });

  it('keeps every name and word off the buttons beside the lower half, on whichever side the phone\'s language puts them (owner, 2026-12-24)', () => {
    const { band, steps } = filmed([PROPHET, AISHA, ABU_BAKR, UMAR, HAFSA, 'uthman-ibn-affan', 'ruqayyah-bint-muhammad', 'umm-kulthum-bint-muhammad']).film!;
    const least = 2 * TIES_SIZES.pillSide;
    for (const { view, place } of steps) {
      for (const { x, y } of Object.values(place)) {
        const row = view.y + (y + TIES_SIZES.pill / 2) * view.k > band.beside!.top ? band.beside! : band;
        expect(view.x + (x - least) * view.k).toBeGreaterThanOrEqual(row.left);
        expect(view.x + (x + least) * view.k).toBeLessThanOrEqual(row.right);
      }
    }
  });

  it('refuses a drawing too tall to read in the whole frame, and films it once the people it added are hidden', () => {
    const family = [PROPHET, AISHA, 'fatimah-bint-muhammad', 'ali-ibn-abi-talib', 'uthman-ibn-affan', ABU_BAKR, UMAR, 'al-hasan-ibn-ali', 'al-husayn-ibn-ali'];
    expect(filmed(family).film).toBeNull();
    expect(filmed(family, { ...options, hop: false }).film).not.toBeNull();
  });
});

describe('the word on a tie', () => {
  it('never covers the word of a tie that crosses it, so no line is read with another\'s word', () => {
    for (const family of [
      ['yazid-ibn-abi-sufyan', 'muawiyah-ibn-abi-sufyan', 'umm-habibah', 'abu-sufyan-ibn-harb'],
      ['umar-ibn-abi-salamah', 'zaynab-bint-abi-salamah', 'umm-salamah', 'abu-salamah'],
    ]) {
      const { steps, nodes } = joinAll(tiesGraph(), family, options);
      const { lines } = draw(layout(nodes, steps, family[0], 408, () => NODE_H), steps, 408);
      const labels = lines.map(line => line.label);
      const covered = labels.flatMap((a, i) => labels.slice(i + 1).filter(b => a.left < b.left + b.width && b.left < a.left + a.width && a.top < b.top + b.height && b.top < a.top + a.height));
      expect(labels.length).toBeGreaterThan(3);
      expect(covered).toEqual([]);
      for (const { word, label } of lines) expect(label.width).toBeGreaterThanOrEqual(wordWidth(word, WORD_SIZE));
    }
  });

  it('comes out from behind a third person its line runs under', () => {
    const family = ['umm-al-fadl-bint-al-harith', 'al-fadl-ibn-al-abbas', 'al-abbas-ibn-abd-al-muttalib', 'qutham-ibn-al-abbas', 'ubaydullah-ibn-al-abbas'];
    const { steps, nodes } = joinAll(tiesGraph(), family, options);
    const { lines, place } = draw(layout(nodes, steps, family[0], 408, () => NODE_H), steps, 408);
    const hidden = lines.flatMap(({ who, of, label }) => [...place].filter(([slug, spot]) => slug !== who && slug !== of
      && Math.abs(label.left + label.width / 2 - spot.x) < spot.w / 2 && Math.abs(label.top + label.height / 2 - spot.y) < spot.h / 2));
    expect(hidden).toEqual([]);
  });
});

describe('the line of a tie', () => {
  it('never runs behind a third person, where it would read as their tie (review of #1864)', () => {
    for (const family of [
      ['abu-sufyan-ibn-al-harith', 'rabiah-ibn-al-harith', PROPHET, 'nawfal-ibn-al-harith', 'utbah-ibn-abd-as-sulami', 'saeed-ibn-al-harith'],
      ['qais-ibn-aidh-abu-kahil', PROPHET, 'umar-ibn-abi-salamah', 'salamah-ibn-abi-salamah', 'umm-salamah', 'abu-salamah'],
    ]) {
      const { steps, nodes } = joinAll(tiesGraph(), family, options);
      const { place } = draw(layout(nodes, steps, family[0], 408, () => NODE_H), steps, 408);
      expect(behind(steps.map(step => ({ a: step.from, b: step.to })), place)).toBe(0);
      for (const { place: spots, lines } of filmed(filmOrder(family)).film!.steps) {
        const pills = new Map(Object.entries(spots).map(([slug, spot]) => [slug, { ...spot, ...pillOf(slug) }]));
        expect(behind(lines.map(line => ({ a: line.who, b: line.of })), pills)).toBe(0);
      }
    }
  });
});
