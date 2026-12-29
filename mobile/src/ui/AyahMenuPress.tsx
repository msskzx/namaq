import { useContext, useMemo, useState, type ReactElement } from 'react';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import { AyahMenuContext } from './ayahMenuContext';
import type { WordAddress, WordBox } from '@/lib/hooks/useWordViews';
import { wordAtPoint, type HeldLines } from '@shared/quran/selection';
import { buzz } from '@/lib/haptics';
import type { Palette } from '@/lib/theme';
import { holdTabSwipe } from '@/lib/tabSwipe';
import { useHoldPager } from '@/ui/Pager';

export type AyahMenuKeys = string | readonly string[] | false;

const menuKeys = (menu: AyahMenuKeys): string[] => (menu === false ? [] : typeof menu === 'string' ? [menu] : [...menu]);

export const HOLD_MS = 500;
const PAN_REACH = 40;

type Dragging = { key: string; anchor: number; now: number; boxes: (WordBox | null)[]; measured: boolean };
type Pressing = { down: boolean; panning: boolean; session: Dragging | null };

function pressState() {
  let state: Pressing = { down: false, panning: false, session: null };
  return { get: () => state, set: (next: Partial<Pressing>) => { state = { ...state, ...next }; } };
}

export function AyahMenuPress({ menu, from, wordAt, boxesOf, linesOf, palette, children }: { menu: AyahMenuKeys; from?: string; palette: Palette;
  wordAt?: (x: number, y: number, keys: readonly string[]) => Promise<WordAddress | undefined>;
  boxesOf?: (key: string, into: (WordBox | null)[]) => void; linesOf?: (key: string) => Promise<HeldLines | undefined>; children: ReactElement }) {
  const menuOf = useContext(AyahMenuContext);
  const keys = useMemo(() => menuKeys(menu), [menu]);
  const [pressing] = useState(pressState);
  const holdPager = useHoldPager();
  const press = useMemo(() => {
    if (!keys.length || !menuOf) return null;
    const { open, drag, release } = menuOf;
    const lift = (event: { absoluteX: number; absoluteY: number }) => {
      const { down, session } = pressing.get();
      if (!down) return;
      pressing.set({ down: false, panning: false, session: null });
      if (session && session.now !== session.anchor) drag(from, session.now, { x: event.absoluteX, y: event.absoluteY }, true);
      else release(from);
    };
    const hold = Gesture.LongPress().minDuration(HOLD_MS).maxDistance(PAN_REACH).runOnJS(true)
      .onStart(event => {
        holdTabSwipe(true);
        holdPager(true);
        buzz();
        pressing.set({ down: true, session: null });
        const at = { x: event.absoluteX, y: event.absoluteY };
        if (!wordAt) { open(keys, at, undefined, from, pressing.get().down, undefined, palette); return; }
        void wordAt(at.x, at.y, keys).then(async word => {
          const lines = linesOf && Object.fromEntries(await Promise.all(keys.map(async key => [key, await linesOf(key)] as const)));
          const { down } = pressing.get();
          open(keys, at, word, from, down, lines, palette);
          if (word && boxesOf && down) pressing.set({ session: { key: word.key, anchor: word.word, now: word.word, boxes: [], measured: false } });
        });
      })
      .onFinalize(event => { holdTabSwipe(false); holdPager(false); if (!pressing.get().panning) lift(event); });
    const across = Gesture.Pan().activateAfterLongPress(HOLD_MS).runOnJS(true)
      .onStart(() => pressing.set({ panning: true }))
      .onUpdate(event => {
        const { session } = pressing.get();
        if (!session) return;
        if (!session.measured && boxesOf) { session.measured = true; boxesOf(session.key, session.boxes); }
        const now = wordAtPoint(session.boxes, event.absoluteX, event.absoluteY);
        if (now === null || now === session.now) return;
        session.now = now;
        drag(from, now, { x: event.absoluteX, y: event.absoluteY }, false);
      })
      .onFinalize(lift);
    return Gesture.Simultaneous(hold, across);
  }, [keys, menuOf, wordAt, boxesOf, linesOf, from, pressing, holdPager, palette]);
  return press ? <GestureDetector gesture={press}>{children}</GestureDetector> : children;
}
