import { describe, expect, it } from 'vitest';
import { INK_FONTS_FINGERPRINT, INK_REACH } from '../lib/inkReach';
import { fontsFingerprint, INK_FONTS } from '../../scripts/inkFonts.mjs';
import { inkFor, inkHitSlop, inkRoom, reachOf, textBox, type Reach } from './inkRoom';

const families = Object.keys(INK_REACH);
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
    expect(families.sort()).toEqual(INK_FONTS.map(font => font.family).sort());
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
    const style = { fontFamily: 'KFGQPC Hafs', fontSize: 40, lineHeight: 56, paddingVertical: 3, marginTop: 5, paddingHorizontal: 2, height: 90 };
    const { style: patch, room } = inkFor(style, 1)!;
    expect(room.top * room.bottom * room.left * room.right).toBeGreaterThan(0);
    expect([patch.paddingTop, patch.marginTop, patch.paddingBottom, patch.marginBottom]).toEqual([3 + room.top, 5 - room.top, 3 + room.bottom, -room.bottom]);
    expect([patch.paddingLeft, patch.marginLeft, patch.paddingRight, patch.marginRight]).toEqual([2 + room.left, -room.left, 2 + room.right, -room.right]);
    expect(patch.height).toBe(90 + room.top + room.bottom);
  });

  it('takes no taps and reports no size for the room it adds, so the next word keeps its taps and a measured line its width', () => {
    const { room } = inkFor({ fontFamily: 'KFGQPC Hafs', fontSize: 40 }, 1)!;
    expect(inkHitSlop(room)).toEqual({ top: -room.top, bottom: -room.bottom, left: -room.left, right: -room.right });
    const seen = textBox({ nativeEvent: { layout: { x: 10, y: 20, width: 100 + room.left + room.right, height: 50 + room.top + room.bottom } } } as never, room);
    expect(seen.nativeEvent.layout).toEqual({ x: 10 + room.left, y: 20 + room.top, width: 100, height: 50 });
  });

  it('leaves alone a text that paints its own box, so a band or a frame does not grow', () => {
    expect(inkFor({ fontFamily: families[0], fontSize: 40, backgroundColor: 'transparent' }, 1)).toBeNull();
    expect(inkFor({ fontFamily: families[0], fontSize: 40, borderWidth: 1 }, 1)).toBeNull();
  });
});
