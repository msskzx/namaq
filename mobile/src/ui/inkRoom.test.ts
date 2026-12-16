import { describe, expect, it } from 'vitest';
import { INK_FONTS_FINGERPRINT, INK_REACH } from '../lib/inkReach';
import { FONT_ROLE } from '../lib/fonts';
import { fontsFingerprint, INK_FONTS } from '../../scripts/inkFonts.mjs';
import { inkFor, inkHitSlop, inkRoom, measuresWithoutRoom, reachOf, textBox, type Reach } from './inkRoom';

const families = Object.keys(FONT_ROLE);
const QURAN = families.find(family => FONT_ROLE[family] === 'quran')!;
const SIZES = Array.from({ length: 60 }, (_, i) => 8 + i);
const LINE_SHARES = Array.from({ length: 17 }, (_, i) => 0.9 + i * 0.1);

function baselines(reach: Reach, size: number, line: number) {
  const natural = (reach.ascent + reach.descent) * size;
  const centred = line / 2 + ((reach.ascent - reach.descent) * size) / 2;
  return line < natural ? [centred, line - reach.descent * size] : [centred];
}

describe('room for the marks above and below Arabic letters (owner 2026-12-16: tashkeel cut off at the top)', () => {
  it('was measured from the fonts the app ships (else run `node scripts/ink-reach.mjs` in mobile/)', () => {
    expect(INK_FONTS_FINGERPRINT).toBe(fontsFingerprint());
    expect(Object.keys(INK_REACH).sort()).toEqual(INK_FONTS.map(font => font.role).sort());
    expect(Object.values(FONT_ROLE).sort()).toEqual(Object.keys(INK_REACH).sort());
    expect(families.length).toBeGreaterThan(0);
  });

  it('keeps the highest and lowest mark inside the box iOS draws, at every size and line height', () => {
    for (const family of families) {
      const reach = reachOf(family)!;
      for (const size of SIZES) {
        for (const line of [undefined, ...LINE_SHARES.map(share => share * size)]) {
          const height = line ?? (reach.ascent + reach.descent) * size;
          const room = inkRoom(reach, size, line);
          for (const baseline of baselines(reach, size, height)) {
            expect(baseline + room.top).toBeGreaterThanOrEqual(reach.above * size);
            expect(height - baseline + room.bottom).toBeGreaterThanOrEqual(reach.below * size);
          }
          expect(room.left).toBeGreaterThanOrEqual(reach.left * size);
          expect(room.right).toBeGreaterThanOrEqual(reach.right * size);
        }
      }
    }
  });

  it('leaves the layout as it was: what it adds inside the box it takes back outside', () => {
    const style = { fontFamily: QURAN, fontSize: 40, lineHeight: 56, paddingVertical: 3, marginTop: 5, paddingHorizontal: 2, height: 90 };
    const { style: patch, room } = inkFor(style, 1)!;
    expect(room.top * room.bottom * room.left * room.right).toBeGreaterThan(0);
    expect([patch.paddingTop, patch.marginTop, patch.paddingBottom, patch.marginBottom]).toEqual([3 + room.top, 5 - room.top, 3 + room.bottom, -room.bottom]);
    expect([patch.paddingLeft, patch.marginLeft, patch.paddingRight, patch.marginRight]).toEqual([2 + room.left, -room.left, 2 + room.right, -room.right]);
    expect(patch.height).toBe(90 + room.top + room.bottom);
  });

  it('takes no taps and reports no size for the room it adds, so the next word keeps its taps and a measured line its width', () => {
    const { room } = inkFor({ fontFamily: QURAN, fontSize: 40 }, 1)!;
    expect(inkHitSlop(room)).toEqual({ top: -room.top, bottom: -room.bottom, left: -room.left, right: -room.right });
    const seen = textBox({ nativeEvent: { layout: { x: 10, y: 20, width: 100 + room.left + room.right, height: 50 + room.top + room.bottom } } } as never, room);
    expect(seen.nativeEvent.layout).toEqual({ x: 10 + room.left, y: 20 + room.top, width: 100, height: 50 });
  });

  it('measures a text by its own box, so a long press finds the word under the finger, not its neighbour (review of #1632)', () => {
    const { room } = inkFor({ fontFamily: QURAN, fontSize: 40 }, 1)!;
    const box = [10, 20, 100 + room.left + room.right, 50 + room.top + room.bottom] as const;
    const host = {
      measure: (done: (...values: number[]) => void) => done(...box, 300, 400),
      measureInWindow: (done: (...values: number[]) => void) => done(...box),
      measureLayout: (_to: unknown, done: (...values: number[]) => void) => done(...box),
    };
    measuresWithoutRoom(host, null);
    measuresWithoutRoom(host, room);
    measuresWithoutRoom(host, room);
    const own = [10 + room.left, 20 + room.top, 100, 50];
    const seen: number[][] = [];
    host.measure((...values) => seen.push(values));
    host.measureInWindow((...values) => seen.push(values));
    host.measureLayout(null, (...values) => seen.push(values));
    expect(seen).toEqual([[...own, 300 + room.left, 400 + room.top], own, own]);
    measuresWithoutRoom(host, null);
    const plain: number[][] = [];
    host.measureLayout(null, (...values) => plain.push(values));
    expect(plain).toEqual([[...box]]);
  });

  it('leaves alone a text that paints its own box, so a band or a frame does not grow', () => {
    expect(inkFor({ fontFamily: families[0], fontSize: 40, backgroundColor: 'transparent' }, 1)).toBeNull();
    expect(inkFor({ fontFamily: families[0], fontSize: 40, borderWidth: 1 }, 1)).toBeNull();
  });
});
